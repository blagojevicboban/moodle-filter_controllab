// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * The ControlLab workspace: exercise menu, block diagram editor (palette, ports, routed wires, undo/redo, keyboard
 * and touch support), technical documentation, system classification panel and block table.
 *
 * @module     filter_controllab/ui/workspace-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import Templates from 'core/templates';
import {analyzeTopology, describe, validate} from '../engine/model-lazy';
import {simulate} from '../engine/sim-lazy';
import {draw, layout} from './diagram-lazy';
import {History} from './history-lazy';
import {renderInspector} from './inspector-lazy';
import {
    addBlock, clearLayout, cloneModel, connectPorts, moveBlock,
    removeBlock, removeLink, setClassification, setLinkLabel, updateBlockParam,
} from './modelops-lazy';
import {drawScope} from './scope-lazy';
import {t} from './strings-lazy';
import {renderTuner} from './tuner-lazy';

const PALETTE_TYPES = ['step', 'ramp', 'const', 'sum', 'gain', 'saturation', 'sensor', 'pid', 'relay', 'fuzzy'];
const MOVE_STEP = 20;
let counter = 0;

/**
 * Context of the workspace template: the exercise menu grouped by topic.
 *
 * @param {object[]} presets list of presets
 * @param {string} selected id of the selected preset
 * @returns {object[]} presetGroups
 */
function presetGroups(presets, selected) {
    const groups = [];
    presets.forEach((preset) => {
        let group = groups.find((g) => g.key === preset.group);
        if (!group) {
            group = {key: preset.group, label: t('presetgroup_' + preset.group), presets: []};
            groups.push(group);
        }
        group.presets.push({id: preset.id, label: t('preset_' + preset.id), selected: preset.id === selected});
    });
    return groups;
}

/**
 * True when an event comes from a form control that should keep its own keys.
 *
 * @param {EventTarget} target event target
 * @returns {boolean}
 */
function isFormControl(target) {
    const tag = target && target.tagName ? target.tagName.toUpperCase() : '';
    return tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
}

export class Workspace {
    /**
     * @param {Element} root container to fill
     * @param {object} [options] {program, preset, showPresets, mode}
     */
    constructor(root, options = {}) {
        this.root = root;
        this.options = options;
        this.uniq = 'u' + (++counter);
        this.program = null;
        this.originalProgram = options.originalProgram ? cloneModel(options.originalProgram) : null;
        this.lastLayout = null;
        this.effectiveMode = 'sandbox';
        this.theme = 'light';
        this.selectedNode = null;
        this.selectedEdge = null;
        this.wireStart = null;
        this.drag = null;
        this.showControl = true;
        this.benchInput = null;
        this.benchDir = 'up';
        this.wiringTerm = null;
        this.stopScene = null;
        this.allowReport = options.showReport !== false;
        this.allowClassLive = options.showClassLive !== false;
        this.showReport = false;
        this.showClassLive = false;
        this.showIdent = false;
        this.classLive = null;
        this.presetsMod = null;
        this.history = new History();
        this.changeCallback = null;
        this.ready = this.render();
    }

    /**
     * Render the frame and show the first model.
     *
     * @returns {Promise<void>}
     */
    async render() {
        const showPresets = this.options.showPresets !== false;
        let preset = '';
        let initial = this.options.program || null;
        let groups = [];
        if (showPresets || !initial) {
            this.presetsMod = await import('filter_controllab/ui/presets-lazy');
            const {findPreset, PRESETS} = this.presetsMod;
            preset = this.options.preset && findPreset(this.options.preset) ? this.options.preset : PRESETS[0].id;
            initial = initial || findPreset(preset).program;
            if (showPresets) {
                groups = presetGroups(PRESETS, preset);
            }
        }
        const mode = this.resolveMode(initial);
        const html = await Templates.renderForPromise('filter_controllab/workspace', {
            showPresets,
            showAnalyzer: this.options.showAnalyzer !== false,
            allowReport: this.allowReport,
            allowClassLive: this.allowClassLive,
            allowImport: this.allowReport,
            editable: mode === 'sandbox',
            canClassify: mode === 'sandbox' || mode === 'classify',
            canRestore: mode !== 'readonly',
            uniq: this.uniq,
            presetGroups: groups,
            palette: PALETTE_TYPES.map((type) => ({type, label: t('block_' + type)})),
        });
        Templates.replaceNodeContents(this.root, html.html, html.js);
        this.initTheme();
        this.bindEvents();
        this.load(initial, !this.originalProgram);
    }

    /**
     * Load persisted theme preference ('light' or 'dark') from localStorage, falling back to Moodle/OS dark mode.
     */
    initTheme() {
        let saved = null;
        try {
            saved = window.localStorage.getItem('controllab-theme');
        } catch (e) {
            // Storage unavailable; fall back to page/system theme.
        }
        if (saved === 'dark' || saved === 'light') {
            this.theme = saved;
        } else {
            const system = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            this.theme = (document.documentElement?.dataset?.bsTheme || system) === 'dark' ? 'dark' : 'light';
        }
        this.applyTheme();
    }

    /**
     * Apply the current theme to the workspace element and update the toggle button text.
     */
    applyTheme() {
        const ws = this.root.querySelector('.controllab-workspace');
        if (ws) {
            ws.dataset.theme = this.theme;
        }
        const btn = this.root.querySelector('[data-action="toggle-theme"]');
        if (btn) {
            btn.textContent = t(this.theme === 'dark' ? 'theme_light' : 'theme_dark');
        }
    }

    /**
     * Switch between dark and light themes and persist the choice.
     */
    toggleTheme() {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        try {
            window.localStorage.setItem('controllab-theme', this.theme);
        } catch (e) {
            // Ignore storage errors.
        }
        this.applyTheme();
    }

    /**
     * Toggle fullscreen mode on the workspace container (with CSS fallback if Fullscreen API is unavailable).
     */
    toggleFullscreen() {
        const ws = this.root.querySelector('.controllab-workspace');
        if (!ws) {
            return;
        }
        if (document.fullscreenElement === ws) {
            document.exitFullscreen?.();
            ws.classList.remove('is-fullscreen');
        } else if (ws.classList.contains('is-fullscreen')) {
            ws.classList.remove('is-fullscreen');
        } else if (ws.requestFullscreen) {
            ws.requestFullscreen().catch(() => {
                ws.classList.add('is-fullscreen');
                this.syncFullscreenButton();
            });
        } else {
            ws.classList.add('is-fullscreen');
        }
        this.syncFullscreenButton();
    }

    /**
     * Update the fullscreen button label.
     */
    syncFullscreenButton() {
        const ws = this.root.querySelector('.controllab-workspace');
        const btn = this.root.querySelector('[data-action="toggle-fullscreen"]');
        if (!ws || !btn) {
            return;
        }
        const active = document.fullscreenElement === ws || ws.classList.contains('is-fullscreen');
        btn.textContent = t(active ? 'fullscreen_exit' : 'fullscreen_enter');
    }

    /**
     * Restore the original model (starting preset or quiz startProgram) as an undoable step.
     */
    restoreOriginal() {
        if (!this.originalProgram || this.effectiveMode === 'readonly') {
            return;
        }
        this.selectedNode = null;
        this.selectedEdge = null;
        this.wireStart = null;
        this.wiringTerm = null;
        this.benchInput = null;
        this.benchDir = 'up';
        this.commit(cloneModel(this.originalProgram), t('restored'));
    }

    /**
     * Effective editor mode for a model.
     *
     * @param {(object|null)} model controllab-v1 model
     * @returns {string} 'sandbox', 'readonly' or 'classify'
     */
    resolveMode(model) {
        const direct = ['readonly', 'classify', 'sensorbench', 'wiring'];
        if (direct.includes(this.options.mode)) {
            return this.options.mode;
        }
        if (model && model.constraints && model.constraints.mode) {
            return model.constraints.mode;
        }
        return 'sandbox';
    }

    /**
     * Attach DOM event listeners to the workspace frame.
     */
    bindEvents() {
        const menu = this.root.querySelector('[data-action="preset"]');
        if (menu) {
            menu.addEventListener('change', () => {
                const found = this.presetsMod?.findPreset(menu.value);
                if (found) {
                    this.load(found.program);
                }
            });
        }
        this.root.querySelector('[data-action="undo"]')?.addEventListener('click', () => this.undo());
        this.root.querySelector('[data-action="redo"]')?.addEventListener('click', () => this.redo());
        this.root.querySelector('[data-action="autolayout"]')?.addEventListener('click', () => this.autoLayout());
        this.root.querySelector('[data-action="restore"]')?.addEventListener('click', () => this.restoreOriginal());
        this.bindIoEvents();
        this.root.querySelector('[data-action="toggle-ident"]')?.addEventListener('click', () => {
            this.showIdent = !this.showIdent;
            this.refreshScope();
        });
        this.root.querySelector('[data-action="toggle-report"]')?.addEventListener('click', () => {
            this.showReport = !this.showReport;
            this.refreshPedagogy();
        });
        this.root.querySelector('[data-action="toggle-classlive"]')?.addEventListener('click', () => {
            this.showClassLive = !this.showClassLive;
            this.refreshPedagogy();
        });
        this.root.querySelector('[data-action="toggle-theme"]')?.addEventListener('click', () => this.toggleTheme());
        this.root.querySelector('[data-action="toggle-fullscreen"]')?.addEventListener('click', () => this.toggleFullscreen());
        document.addEventListener('fullscreenchange', () => this.syncFullscreenButton());
        this.root.querySelector('[data-action="show-control"]')?.addEventListener('change', (ev) => {
            this.showControl = Boolean(ev.target.checked);
            this.refreshScope();
        });

        this.root.querySelectorAll('[data-add-block]').forEach((btn) => {
            btn.addEventListener('click', () => this.handleAddBlock(btn.dataset.addBlock));
        });
        this.root.querySelectorAll('[data-classify]').forEach((sel) => {
            sel.addEventListener('change', () => this.handleClassify(sel.dataset.classify, sel.value));
        });

        const diagram = this.root.querySelector('[data-region="diagram"]');
        diagram.addEventListener('click', (ev) => this.handleDiagramClick(ev));
        diagram.addEventListener('keydown', (ev) => this.handleDiagramKeydown(ev));
        diagram.addEventListener('pointerdown', (ev) => this.handlePointerDown(ev));
        diagram.addEventListener('pointermove', (ev) => this.handlePointerMove(ev));
        diagram.addEventListener('pointerup', () => this.handlePointerUp());
        diagram.addEventListener('pointercancel', () => this.handlePointerUp());

        this.root.addEventListener('keydown', (ev) => this.handleGlobalKeydown(ev));
    }

    /**
     * Load a model as the new baseline (resets undo history).
     *
     * @param {object} program controllab-v1 model
     * @param {boolean} [setOriginal=true] also store as the restore-original baseline
     */
    load(program, setOriginal = true) {
        const problem = validate(program);
        this.selectedNode = null;
        this.selectedEdge = null;
        this.wireStart = null;
        this.benchInput = null;
        this.benchDir = 'up';
        this.wiringTerm = null;
        this.setStatus('');
        if (problem !== null) {
            this.program = null;
            this.lastLayout = null;
            this.renderInvalid(problem);
            return;
        }
        this.program = cloneModel(program);
        if (setOriginal) {
            this.originalProgram = cloneModel(program);
        }
        this.effectiveMode = this.resolveMode(this.program);
        this.history.reset(this.program);
        this.syncModePanels();
        this.refresh();
        this.notifyChange();
    }

    /**
     * Commit an edited model onto the history stack and refresh the UI.
     *
     * @param {object} next validated model
     * @param {string} [statusText=''] optional status line
     */
    commit(next, statusText = '') {
        this.program = next;
        this.history.push(next);
        this.setStatus(statusText);
        this.refresh();
        this.notifyChange();
    }

    /**
     * Lazily bind Export / Import (JSON and SVG) toolbar menu actions via io-lazy.js.
     */
    async bindIoEvents() {
        const {bindIoMenu} = await import('filter_controllab/ui/io-lazy');
        bindIoMenu(this.root, {
            getProgram: () => this.program,
            isEditable: () => this.effectiveMode === 'sandbox',
            loadProgram: (prog) => this.load(prog),
            setStatus: (msg, err) => this.setStatus(msg, err),
        });
    }

    /**
     * Show/hide edit toolbar, palette and classification controls for the current mode.
     */
    syncModePanels() {
        const editable = this.effectiveMode === 'sandbox';
        const canClassify = editable || this.effectiveMode === 'classify';
        this.root.querySelector('[data-region="edit-actions"]')?.classList.toggle('d-none', !editable);
        this.root.querySelector('[data-region="io-import"]')?.classList.toggle('d-none', !editable);
        this.root.querySelector('[data-action="restore"]')?.classList.toggle('d-none', this.effectiveMode === 'readonly');
        this.root.querySelector('[data-region="palette"]')?.classList.toggle('d-none', !editable);
        this.root.querySelector('[data-region="classification"]')?.classList.toggle('d-none', !canClassify);
        this.root.querySelectorAll('[data-classify]').forEach((sel) => {
            sel.disabled = !canClassify;
        });
    }

    /**
     * Show an invalid-model alert.
     *
     * @param {string} problem validation error text
     */
    renderInvalid(problem) {
        const diagram = this.root.querySelector('[data-region="diagram"]');
        const rows = this.root.querySelector('[data-region="blocks"]');
        const message = document.createElement('p');
        message.className = 'alert alert-danger';
        message.textContent = t('invalid', problem);
        diagram.replaceChildren(message);
        rows.replaceChildren();
        this.root.querySelector('[data-region="description"]')?.classList.add('d-none');
        this.root.querySelector('[data-region="topology"]')?.classList.add('d-none');
        this.root.querySelector('[data-region="inspector"]')?.classList.add('d-none');
        this.root.querySelector('[data-region="tuner"]')?.classList.add('d-none');
        this.root.querySelector('[data-region="fuzzy"]')?.classList.add('d-none');
        this.root.querySelector('[data-region="digital"]')?.classList.add('d-none');
        if (this.stopScene) {
            this.stopScene();
            this.stopScene = null;
        }
        this.root.querySelector('[data-region="scene"]')?.classList.add('d-none');
        this.root.querySelector('[data-region="wiring"]')?.classList.add('d-none');
        this.root.querySelector('[data-region="sensorbench"]')?.classList.add('d-none');
        this.root.querySelector('[data-region="scope-chart"]')?.replaceChildren();
        this.root.querySelector('[data-region="scope-metrics"]')?.replaceChildren();
    }

    /**
     * Redraw diagram, description, topology badge, inspector, classification and block table.
     */
    refresh() {
        if (!this.program) {
            return;
        }
        const editable = this.effectiveMode === 'sandbox';
        const diagram = this.root.querySelector('[data-region="diagram"]');
        this.lastLayout = layout(this.program);
        draw(diagram, this.lastLayout, (kind) => t('block_' + kind), t('diagramlabel'), {
            interactive: editable,
            selectedNode: this.selectedNode,
            selectedEdge: this.selectedEdge,
            wireStart: this.wireStart,
            lockedIds: this.program.constraints ? this.program.constraints.locked : [],
            arrowId: 'controllab-arrow-' + this.uniq,
            portLabel: (dir, id, idx) => t(dir === 'out' ? 'port_out' : 'port_in', idx ? id + '.' + idx : id),
        });
        this.refreshMetaAndTable(editable);
        this.refreshButtons();
        this.refreshClassification();
        renderInspector(this.root.querySelector('[data-region="inspector"]'), {
            model: this.program,
            editable,
            selectedNode: this.selectedNode,
            selectedEdge: this.selectedEdge,
        }, {
            onUpdateParam: (id, key, val) => this.handleUpdateParam(id, key, val),
            onRemoveBlock: (id) => this.handleRemoveBlock(id),
            onSetLinkLabel: (idx, val) => this.handleSetLinkLabel(idx, val),
            onRemoveLink: (idx) => this.handleRemoveLink(idx),
        });
        renderTuner(this.root.querySelector('[data-region="tuner"]'), this.program, editable, {
            onLive: (id, patch) => this.handleTune(id, patch, false),
            onCommit: (id, patch) => this.handleTune(id, patch, true),
        });
        this.refreshFuzzyDigital(editable);
        this.refreshSensorbench();
        this.refreshWiring();
        this.refreshScope();
        this.refreshPedagogy();
    }

    /**
     * Lazily render the fuzzy rule table and digital sampling panels only when the model uses them.
     *
     * @param {boolean} editable whether editing is allowed
     */
    async refreshFuzzyDigital(editable) {
        const fuzzyEl = this.root.querySelector('[data-region="fuzzy"]');
        const digitalEl = this.root.querySelector('[data-region="digital"]');
        const hasFuzzy = Boolean(this.program?.blocks?.some((b) => b.type === 'fuzzy'));
        const hasDigital = Boolean(this.program?.meta?.digital);
        if (!hasFuzzy && fuzzyEl) {
            fuzzyEl.replaceChildren();
            fuzzyEl.classList.add('d-none');
        }
        if (!hasDigital && digitalEl) {
            digitalEl.replaceChildren();
            digitalEl.classList.add('d-none');
        }
        if (!hasFuzzy && !hasDigital) {
            return;
        }
        const snap = this.program;
        const {renderDigitalPanel, renderFuzzyPanel} = await import('filter_controllab/ui/fuzzyui-lazy');
        if (this.program !== snap) {
            return;
        }
        if (hasFuzzy) {
            renderFuzzyPanel(fuzzyEl, this.program, editable, (id, rules) => {
                this.handleUpdateParam(id, 'rules', rules);
            });
        }
        if (hasDigital) {
            renderDigitalPanel(digitalEl, this.program, editable, (patch) => {
                const next = cloneModel(this.program);
                next.meta.digital = Object.assign({}, next.meta.digital || {}, patch);
                if (validate(next) === null) {
                    this.commit(next);
                }
            });
        }
    }

    /**
     * Render optional Lab Report and Class Live drawers when toggled open.
     */
    async refreshPedagogy() {
        const repEl = this.root.querySelector('[data-region="report"]');
        if (repEl) {
            const showRep = this.allowReport && this.showReport && Boolean(this.program);
            repEl.classList.toggle('d-none', !showRep);
            if (showRep) {
                const snap = this.program;
                const {renderReportPanel} = await import('filter_controllab/ui/report-lazy');
                if (this.program === snap && this.showReport) {
                    renderReportPanel(repEl, this.program, this.effectiveMode === 'readonly', {
                        onConclusionChange: (text) => {
                            const next = cloneModel(this.program);
                            if (text.trim() === '') {
                                delete next.report;
                            } else {
                                next.report = {conclusion: text};
                            }
                            if (validate(next) === null) {
                                this.commit(next);
                            }
                        },
                        getDiagramSvg: () => this.root.querySelector('[data-region="diagram"] svg')?.outerHTML || '',
                        getScopeSvg: () => this.root.querySelector('[data-region="scope-chart"] svg')?.outerHTML || '',
                        onStatus: (msg) => this.setStatus(msg),
                    });
                }
            }
        }
        const liveEl = this.root.querySelector('[data-region="classlive"]');
        if (liveEl) {
            const visible = this.allowClassLive && this.showClassLive;
            liveEl.classList.toggle('d-none', !visible);
            if (visible) {
                if (!this.classLive) {
                    const {ClassLive} = await import('filter_controllab/ui/classlive-lazy');
                    if (!this.allowClassLive || !this.showClassLive) {
                        return;
                    }
                    if (!this.classLive) {
                        this.classLive = new ClassLive({
                            getProgram: () => this.program,
                            loadProgram: (prog) => this.load(prog),
                            onStatus: (msg, isError) => this.setStatus(msg, isError),
                            work: this.options.work || null,
                            workKey: this.options.workKey || 'default',
                        });
                    }
                }
                this.classLive.render(liveEl);
            }
        }
    }

    /**
     * Render the measuring-chain wiring panel when model.wiring is present.
     */
    async refreshWiring() {
        const el = this.root.querySelector('[data-region="wiring"]');
        if (!el || !this.program) {
            return;
        }
        if (!this.program.wiring) {
            el.replaceChildren();
            el.classList.add('d-none');
            return;
        }
        const snap = this.program;
        const {renderWiringPanel} = await import('filter_controllab/ui/wiring-lazy');
        if (this.program !== snap) {
            return;
        }
        renderWiringPanel(el, {
            model: this.program,
            readOnly: this.effectiveMode === 'readonly',
            activeTerm: this.wiringTerm,
        }, {
            onTermClick: (term) => {
                if (!this.wiringTerm) {
                    this.wiringTerm = term;
                    this.refreshWiring();
                    return;
                }
                if (this.wiringTerm === term) {
                    this.wiringTerm = null;
                    this.refreshWiring();
                    return;
                }
                const from = this.wiringTerm;
                this.wiringTerm = null;
                const next = cloneModel(this.program);
                const exists = next.wiring.connections.findIndex(([a, b]) =>
                    (a === from && b === term) || (a === term && b === from));
                if (exists >= 0) {
                    next.wiring.connections.splice(exists, 1);
                } else {
                    next.wiring.connections.push([from, term]);
                }
                if (validate(next) === null) {
                    this.commit(next);
                }
            },
            onRangeChange: (val) => {
                const next = cloneModel(this.program);
                if (val === '') {
                    delete next.wiring.selectedRange;
                } else {
                    next.wiring.selectedRange = val;
                }
                if (validate(next) === null) {
                    this.commit(next);
                }
            },
            onClear: () => {
                const next = cloneModel(this.program);
                next.wiring.connections = [];
                this.wiringTerm = null;
                if (validate(next) === null) {
                    this.commit(next);
                }
            },
        });
    }

    /**
     * Render the Sensorbench panel when in sensorbench mode or when a non-linear/configured transducer is present.
     */
    async refreshSensorbench() {
        const el = this.root.querySelector('[data-region="sensorbench"]');
        if (!el || !this.program) {
            return;
        }
        const sensor = this.program.blocks.find((b) => b.type === 'sensor') || null;
        const show = Boolean(sensor) && (
            this.effectiveMode === 'sensorbench'
            || (sensor.kind && sensor.kind !== 'linear')
            || sensor.hysteresis !== undefined
            || (sensor.fault && sensor.fault.type !== 'none')
        );
        if (!show) {
            el.replaceChildren();
            el.classList.add('d-none');
            return;
        }
        const snap = this.program;
        const {renderSensorbench} = await import('filter_controllab/ui/sensorbench-lazy');
        if (this.program !== snap) {
            return;
        }
        renderSensorbench(el, {
            model: this.program,
            sensor,
            readOnly: this.effectiveMode === 'readonly',
            inputVal: this.benchInput,
            dir: this.benchDir,
        }, {
            onInputChange: (val) => {
                if (this.benchInput !== null && val !== this.benchInput) {
                    this.benchDir = val < this.benchInput ? 'down' : 'up';
                }
                this.benchInput = val;
                this.refreshSensorbench();
            },
            onRecord: (pt) => this.updateBench((sb) => {
                sb.samples = (sb.samples || []).concat([pt]);
            }),
            onClear: () => this.updateBench((sb) => {
                delete sb.samples;
            }),
            onFieldChange: (key, val) => this.updateBench((sb) => {
                if (val === '') {
                    delete sb[key];
                } else {
                    sb[key] = val;
                }
            }),
            onFaultGuess: (val) => this.updateBench((sb) => {
                if (val === '') {
                    delete sb.faultGuess;
                } else {
                    sb.faultGuess = val;
                }
            }),
            onReplace: (sensorId) => {
                const next = cloneModel(this.program);
                const s = next.blocks.find((b) => b.id === sensorId);
                if (s) {
                    delete s.fault;
                }
                next.sensorbench = Object.assign({}, next.sensorbench || {}, {replaced: true});
                if (validate(next) === null) {
                    this.commit(next, t('bench_replaced'));
                }
            },
            onSelectKind: (kind) => this.updateBench((sb) => {
                sb.selectedKind = kind;
            }),
        });
    }

    /**
     * Mutate model.sensorbench safely, validate and commit.
     *
     * @param {Function} mutator callback(sensorbenchObject)
     */
    updateBench(mutator) {
        if (!this.program || this.effectiveMode === 'readonly') {
            return;
        }
        const next = cloneModel(this.program);
        next.sensorbench = Object.assign({}, next.sensorbench || {});
        mutator(next.sensorbench);
        if (Object.keys(next.sensorbench).length === 0) {
            delete next.sensorbench;
        }
        const err = validate(next);
        if (err !== null) {
            this.setStatus(t('invalid', err), true);
            this.refreshSensorbench();
            return;
        }
        this.commit(next);
    }

    /**
     * Run the simulation and redraw the SVG oscilloscope and metrics strip.
     */
    refreshScope() {
        if (!this.program || this.options.showAnalyzer === false) {
            return;
        }
        const chartEl = this.root.querySelector('[data-region="scope-chart"]');
        const metricsEl = this.root.querySelector('[data-region="scope-metrics"]');
        if (!chartEl) {
            return;
        }
        const result = simulate(this.program);
        drawScope(chartEl, metricsEl, result, {
            ariaLabel: t('scope_aria'),
            overshoot: t('metric_overshoot'),
            riseTime: t('metric_risetime'),
            settling2: t('metric_settling2'),
            steadyError: t('metric_sse'),
            iae: t('metric_iae'),
        }, this.showControl);
        if (this.stopScene) {
            this.stopScene();
            this.stopScene = null;
        }
        this.refreshIdent(result);
        this.refreshScene(result);
    }

    /**
     * Lazily render the first-order process identification panel when toggled open.
     *
     * @param {{samples: object[], metrics: object}} result simulation output
     */
    async refreshIdent(result) {
        const el = this.root.querySelector('[data-region="ident"]');
        if (!el) {
            return;
        }
        el.classList.toggle('d-none', !this.showIdent || !this.program);
        if (!this.showIdent || !this.program) {
            return;
        }
        const snap = this.program;
        const {renderIdentPanel} = await import('filter_controllab/ui/ident-lazy');
        if (this.program === snap && this.showIdent) {
            renderIdentPanel(el, this.program, result);
        }
    }

    /**
     * Lazily render the animated SVG scene only when the model has a servo or named process scene.
     *
     * @param {{samples: object[], metrics: object}} result simulation output
     */
    async refreshScene(result) {
        const sceneEl = this.root.querySelector('[data-region="scene"]');
        if (!sceneEl || !this.program) {
            return;
        }
        const ptype = this.program.plant?.type;
        const hasScene = Boolean(this.program.meta?.scene || ptype === 'dc_position' || ptype === 'dc_speed');
        if (!hasScene) {
            sceneEl.replaceChildren();
            sceneEl.classList.add('d-none');
            return;
        }
        const snap = this.program;
        const {renderScene} = await import('filter_controllab/ui/scene-lazy');
        if (this.program !== snap) {
            return;
        }
        if (this.stopScene) {
            this.stopScene();
        }
        this.stopScene = renderScene(sceneEl, this.program, result);
    }

    /**
     * Apply a live or committed parameter patch from the PID tuner.
     *
     * @param {string} id PID block id
     * @param {object} patch key -> string value
     * @param {boolean} commitState true to push onto undo stack and refresh full UI
     */
    handleTune(id, patch, commitState) {
        let cur = this.program;
        for (const [key, val] of Object.entries(patch)) {
            const res = updateBlockParam(cur, id, key, val);
            if (!res.ok) {
                return;
            }
            cur = res.model;
        }
        if (commitState) {
            this.commit(cur);
            return;
        }
        this.program = cur;
        this.refreshScope();
        this.refreshMetaAndTable(this.effectiveMode === 'sandbox');
        this.notifyChange();
    }

    /**
     * Refresh description, topology badge and the block table.
     *
     * @param {boolean} editable whether editing is enabled
     */
    refreshMetaAndTable(editable) {
        const desc = this.root.querySelector('[data-region="description"]');
        const text = this.program.meta && this.program.meta.description ? this.program.meta.description : '';
        if (desc) {
            desc.textContent = text;
            desc.classList.toggle('d-none', text === '');
        }
        const badge = this.root.querySelector('[data-region="topology"]');
        const hideAnalysis = Boolean(this.program.constraints && this.program.constraints.hideAnalysis);
        if (badge) {
            if (hideAnalysis) {
                badge.classList.add('d-none');
            } else {
                const topo = analyzeTopology(this.program);
                badge.textContent = t(topo.closedLoop ? 'topology_closed' : 'topology_open');
                badge.classList.remove('d-none');
            }
        }
        const hideFault = Boolean(this.program.constraints && this.program.constraints.hideFault);
        const rows = this.root.querySelector('[data-region="blocks"]');
        rows.replaceChildren();
        describe(this.program).forEach((row) => {
            const tr = document.createElement('tr');
            if (editable && row.id === this.selectedNode) {
                tr.className = 'table-active';
            }
            const params = hideFault ? row.params.replace(/,?\s*fault=[^,]+/g, '') : row.params;
            [row.id, t('block_' + row.type), params].forEach((value) => {
                const cell = document.createElement('td');
                cell.textContent = value;
                tr.appendChild(cell);
            });
            rows.appendChild(tr);
        });
    }

    /**
     * Refresh undo/redo disabled states.
     */
    refreshButtons() {
        const undoBtn = this.root.querySelector('[data-action="undo"]');
        const redoBtn = this.root.querySelector('[data-action="redo"]');
        if (undoBtn) {
            undoBtn.disabled = !this.history.canUndo();
        }
        if (redoBtn) {
            redoBtn.disabled = !this.history.canRedo();
        }
    }

    /**
     * Sync classification dropdowns with model.classification.
     */
    refreshClassification() {
        const cls = this.program.classification || {};
        this.root.querySelectorAll('[data-classify]').forEach((sel) => {
            sel.value = cls[sel.dataset.classify] || '';
        });
    }

    /**
     * Set the status/hint message above the diagram.
     *
     * @param {string} text status text
     * @param {boolean} [isError=false] error styling
     */
    setStatus(text, isError = false) {
        const el = this.root.querySelector('[data-region="status"]');
        if (!el) {
            return;
        }
        el.textContent = text;
        el.classList.toggle('is-error', isError);
    }

    /**
     * Notify external listeners (e.g. qtype_controllab/attempt.js).
     */
    notifyChange() {
        if (this.changeCallback) {
            this.changeCallback();
        }
    }

    /**
     * Add a block from the palette.
     *
     * @param {string} type block type
     */
    handleAddBlock(type) {
        if (this.effectiveMode !== 'sandbox' || !this.program) {
            return;
        }
        const res = addBlock(this.program, type);
        if (!res.ok) {
            this.setStatus(t('invalid', res.error), true);
            return;
        }
        this.selectedNode = res.id;
        this.selectedEdge = null;
        this.wireStart = null;
        this.commit(res.model, t('block_added', res.id));
    }

    /**
     * Handle classification dropdown changes.
     *
     * @param {string} field loop | domain | signal
     * @param {string} value selected value
     */
    handleClassify(field, value) {
        if (!this.program || this.effectiveMode === 'readonly') {
            return;
        }
        const res = setClassification(this.program, field, value);
        if (res.ok) {
            this.commit(res.model);
        }
    }

    /**
     * Handle click inside the SVG diagram.
     *
     * @param {MouseEvent} ev click event
     */
    handleDiagramClick(ev) {
        if (this.effectiveMode !== 'sandbox' || !this.program) {
            return;
        }
        const port = ev.target.closest('[data-port-dir]');
        if (port) {
            this.handlePortActivate(port.dataset.portDir, port.dataset.nodeId, Number(port.dataset.portIndex));
            return;
        }
        const edgeEl = ev.target.closest('[data-edge-index]');
        if (edgeEl) {
            this.wireStart = null;
            this.selectedNode = null;
            this.selectedEdge = Number(edgeEl.dataset.edgeIndex);
            this.setStatus('');
            this.refresh();
            return;
        }
        const nodeEl = ev.target.closest('[data-node-id]');
        if (nodeEl) {
            this.wireStart = null;
            this.selectedEdge = null;
            this.selectedNode = nodeEl.dataset.nodeId;
            this.setStatus('');
            this.refresh();
            return;
        }
        this.wireStart = null;
        this.selectedNode = null;
        this.selectedEdge = null;
        this.setStatus('');
        this.refresh();
    }

    /**
     * Two-click / two-tap / keyboard wiring between ports.
     *
     * @param {string} dir 'out' or 'in'
     * @param {string} nodeId block id or 'plant'
     * @param {number} portIndex 1-based input port or 0 for output
     */
    handlePortActivate(dir, nodeId, portIndex) {
        if (!this.wireStart) {
            this.wireStart = {dir, nodeId, port: portIndex};
            this.selectedNode = null;
            this.selectedEdge = null;
            this.setStatus(t(dir === 'out' ? 'wire_pick_in' : 'wire_pick_out'));
            this.refresh();
            return;
        }
        const same = this.wireStart.dir === dir && this.wireStart.nodeId === nodeId && this.wireStart.port === portIndex;
        if (same) {
            this.wireStart = null;
            this.setStatus('');
            this.refresh();
            return;
        }
        if (this.wireStart.dir === dir) {
            this.wireStart = {dir, nodeId, port: portIndex};
            this.setStatus(t(dir === 'out' ? 'wire_pick_in' : 'wire_pick_out'));
            this.refresh();
            return;
        }
        const fromId = dir === 'out' ? nodeId : this.wireStart.nodeId;
        const toId = dir === 'in' ? nodeId : this.wireStart.nodeId;
        const toPort = dir === 'in' ? portIndex : this.wireStart.port;
        this.wireStart = null;
        const res = connectPorts(this.program, fromId, toId, toPort);
        if (!res.ok) {
            this.setStatus(t('wire_error', res.error), true);
            this.refresh();
            return;
        }
        this.selectedEdge = res.model.links.length - 1;
        this.commit(res.model, t('wire_connected'));
    }

    /**
     * Keyboard activation of SVG ports and blocks.
     *
     * @param {KeyboardEvent} ev keydown event
     */
    handleDiagramKeydown(ev) {
        if (this.effectiveMode !== 'sandbox' || !this.program) {
            return;
        }
        if (ev.key === 'Enter' || ev.key === ' ') {
            const port = ev.target.closest('[data-port-dir]');
            if (port) {
                ev.preventDefault();
                this.handlePortActivate(port.dataset.portDir, port.dataset.nodeId, Number(port.dataset.portIndex));
                return;
            }
            const body = ev.target.closest('[data-node-body]');
            if (body) {
                ev.preventDefault();
                this.selectedNode = body.dataset.nodeBody;
                this.selectedEdge = null;
                this.wireStart = null;
                this.refresh();
            }
        }
    }

    /**
     * Global keyboard shortcuts (Undo/Redo, Escape, Delete, Arrow-key block nudge).
     *
     * @param {KeyboardEvent} ev keydown event
     */
    handleGlobalKeydown(ev) {
        if (this.effectiveMode !== 'sandbox' || !this.program || isFormControl(ev.target)) {
            return;
        }
        if (ev.ctrlKey || ev.metaKey) {
            const k = ev.key.toLowerCase();
            if (k === 'z') {
                ev.preventDefault();
                if (ev.shiftKey) {
                    this.redo();
                } else {
                    this.undo();
                }
            } else if (k === 'y') {
                ev.preventDefault();
                this.redo();
            }
            return;
        }
        if (ev.key === 'Escape') {
            this.wireStart = null;
            this.selectedNode = null;
            this.selectedEdge = null;
            this.setStatus('');
            this.refresh();
            return;
        }
        if (ev.key === 'Delete' || ev.key === 'Backspace') {
            this.deleteSelected(ev);
            return;
        }
        this.nudgeSelected(ev);
    }

    /**
     * Delete the currently selected wire or block.
     *
     * @param {KeyboardEvent} ev keydown event
     */
    deleteSelected(ev) {
        if (this.selectedEdge !== null) {
            ev.preventDefault();
            this.handleRemoveLink(this.selectedEdge);
        } else if (this.selectedNode !== null) {
            ev.preventDefault();
            this.handleRemoveBlock(this.selectedNode);
        }
    }

    /**
     * Nudge the selected block by one grid step using arrow keys.
     *
     * @param {KeyboardEvent} ev keydown event
     */
    nudgeSelected(ev) {
        const arrows = {
            ArrowLeft: [-MOVE_STEP, 0],
            ArrowRight: [MOVE_STEP, 0],
            ArrowUp: [0, -MOVE_STEP],
            ArrowDown: [0, MOVE_STEP],
        };
        if (!this.selectedNode || !arrows[ev.key] || !this.lastLayout) {
            return;
        }
        const cur = this.lastLayout.nodes.find((n) => n.id === this.selectedNode);
        if (!cur) {
            return;
        }
        ev.preventDefault();
        const [dx, dy] = arrows[ev.key];
        const res = moveBlock(this.program, this.selectedNode, cur.x + dx, cur.y + dy);
        if (res.ok) {
            this.commit(res.model);
        }
    }

    /**
     * Begin pointer drag on a block body (works for mouse and touch).
     *
     * @param {PointerEvent} ev pointerdown event
     */
    handlePointerDown(ev) {
        if (this.effectiveMode !== 'sandbox' || !this.program || !this.lastLayout || ev.button !== 0) {
            return;
        }
        const body = ev.target.closest('[data-node-body]');
        if (!body) {
            return;
        }
        const svg = this.root.querySelector('svg.controllab-diagram');
        const node = this.lastLayout.nodes.find((n) => n.id === body.dataset.nodeBody);
        if (!svg || !node) {
            return;
        }
        const rect = svg.getBoundingClientRect();
        const scaleX = rect.width > 0 ? this.lastLayout.width / rect.width : 1;
        const scaleY = rect.height > 0 ? this.lastLayout.height / rect.height : 1;
        this.drag = {
            nodeId: node.id,
            startX: ev.clientX,
            startY: ev.clientY,
            origX: node.x,
            origY: node.y,
            scaleX,
            scaleY,
            moved: false,
        };
    }

    /**
     * Dragging a block updates its grid position live.
     *
     * @param {PointerEvent} ev pointermove event
     */
    handlePointerMove(ev) {
        if (!this.drag || !this.program) {
            return;
        }
        const dx = (ev.clientX - this.drag.startX) * this.drag.scaleX;
        const dy = (ev.clientY - this.drag.startY) * this.drag.scaleY;
        if (!this.drag.moved && Math.abs(dx) + Math.abs(dy) < 6) {
            return;
        }
        this.drag.moved = true;
        const res = moveBlock(this.program, this.drag.nodeId, this.drag.origX + dx, this.drag.origY + dy);
        if (res.ok) {
            this.program = res.model;
            this.selectedNode = this.drag.nodeId;
            this.selectedEdge = null;
            this.refresh();
        }
    }

    /**
     * Finish pointer drag and commit one undo snapshot.
     */
    handlePointerUp() {
        if (this.drag && this.drag.moved && this.program) {
            this.history.push(this.program);
            this.refreshButtons();
            this.notifyChange();
        }
        this.drag = null;
    }

    /**
     * Update a parameter from the inspector.
     *
     * @param {string} id node id
     * @param {string} key parameter key
     * @param {*} value new value
     */
    handleUpdateParam(id, key, value) {
        const res = updateBlockParam(this.program, id, key, value);
        if (!res.ok) {
            this.setStatus(t('invalid', res.error), true);
            this.refresh();
            return;
        }
        this.commit(res.model);
    }

    /**
     * Delete a block.
     *
     * @param {string} id block id
     */
    handleRemoveBlock(id) {
        const res = removeBlock(this.program, id);
        if (!res.ok) {
            this.setStatus(t('cannot_delete'), true);
            return;
        }
        this.selectedNode = null;
        this.commit(res.model);
    }

    /**
     * Update a wire's signal label.
     *
     * @param {number} idx link index
     * @param {string} val new label
     */
    handleSetLinkLabel(idx, val) {
        const res = setLinkLabel(this.program, idx, val);
        if (!res.ok) {
            this.setStatus(t('invalid', res.error), true);
            return;
        }
        this.commit(res.model);
    }

    /**
     * Delete a wire.
     *
     * @param {number} idx link index
     */
    handleRemoveLink(idx) {
        const res = removeLink(this.program, idx);
        if (!res.ok) {
            return;
        }
        this.selectedEdge = null;
        this.commit(res.model);
    }

    /**
     * Undo the last edit.
     */
    undo() {
        const prev = this.history.undo();
        if (!prev) {
            return;
        }
        this.program = prev;
        this.selectedNode = null;
        this.selectedEdge = null;
        this.wireStart = null;
        this.benchInput = null;
        this.benchDir = 'up';
        this.wiringTerm = null;
        this.setStatus('');
        this.refresh();
        this.notifyChange();
    }

    /**
     * Redo the previously undone edit.
     */
    redo() {
        const next = this.history.redo();
        if (!next) {
            return;
        }
        this.program = next;
        this.selectedNode = null;
        this.selectedEdge = null;
        this.wireStart = null;
        this.benchInput = null;
        this.benchDir = 'up';
        this.wiringTerm = null;
        this.setStatus('');
        this.refresh();
        this.notifyChange();
    }

    /**
     * Clear manual coordinates so the diagram lays out automatically.
     */
    autoLayout() {
        if (this.effectiveMode !== 'sandbox' || !this.program) {
            return;
        }
        this.commit(clearLayout(this.program));
    }

    /**
     * The model being shown, or null when the last one loaded was not valid.
     *
     * @returns {(object|null)}
     */
    getProgram() {
        return this.program;
    }
}
