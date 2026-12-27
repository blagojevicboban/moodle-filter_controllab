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
 * Interactive SVG measuring-chain wiring workbench (phase F: power supply, transducer, amplifier, controller AI).
 *
 * @module     filter_controllab/ui/wiring-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {WIRING_STANDARDS} from '../engine/model-lazy';
import {checkWiring} from '../engine/wiringcheck-lazy';
import {t} from './strings-lazy';

const SVG_NS = 'http://www.w3.org/2000/svg';

const MODULES = [
    {id: 'psu', x: 16, y: 24, w: 120, h: 120, labelKey: 'wiring_psu'},
    {id: 'tx', x: 176, y: 24, w: 130, h: 120, labelKey: 'wiring_tx'},
    {id: 'amp', x: 346, y: 24, w: 130, h: 120, labelKey: 'wiring_amp'},
    {id: 'ctrl', x: 516, y: 24, w: 130, h: 120, labelKey: 'wiring_ctrl'},
];

const TERMINALS = {
    'psu.+': {x: 136, y: 60, label: '+24V', cls: 'is-pos'},
    'psu.-': {x: 136, y: 112, label: '0V (-)', cls: 'is-neg'},
    'tx.+': {x: 176, y: 54, label: '+', cls: 'is-pos'},
    'tx.-': {x: 176, y: 88, label: '-', cls: 'is-neg'},
    'tx.out': {x: 306, y: 118, label: 'out', cls: 'is-sig'},
    'amp.in+': {x: 346, y: 60, label: 'in+', cls: 'is-pos'},
    'amp.in-': {x: 346, y: 112, label: 'in-', cls: 'is-neg'},
    'amp.out+': {x: 476, y: 60, label: 'out+', cls: 'is-pos'},
    'amp.out-': {x: 476, y: 112, label: 'out-', cls: 'is-neg'},
    'ctrl.in+': {x: 516, y: 60, label: 'AI+', cls: 'is-pos'},
    'ctrl.in-': {x: 516, y: 112, label: 'AI-', cls: 'is-neg'},
};

/**
 * Create an SVG element.
 *
 * @param {string} name tag
 * @param {object} [attrs] attributes
 * @returns {Element}
 */
function svgEl(name, attrs = {}) {
    const el = document.createElementNS(SVG_NS, name);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, String(value)));
    return el;
}

/**
 * Render the interactive measuring-chain wiring panel.
 *
 * @param {Element} container mount element
 * @param {object} state {model, readOnly, activeTerm}
 * @param {object} actions {onTermClick, onRangeChange, onClear}
 */
export function renderWiringPanel(container, state, actions) {
    if (!container) {
        return;
    }
    const wiring = state.model ? state.model.wiring : null;
    if (!wiring) {
        container.replaceChildren();
        container.classList.add('d-none');
        return;
    }
    const readOnly = Boolean(state.readOnly);
    const result = checkWiring(wiring);

    const head = document.createElement('div');
    head.className = 'controllab-wiring-head';
    const title = document.createElement('strong');
    title.textContent = t('wiring_title', wiring.standard);

    const rangeLbl = document.createElement('label');
    rangeLbl.className = 'controllab-wiring-range';
    const rangeSpan = document.createElement('span');
    rangeSpan.textContent = t('wiring_range');
    const rangeSel = document.createElement('select');
    rangeSel.className = 'custom-select form-select form-select-sm';
    rangeSel.disabled = readOnly;
    rangeSel.dataset.wiringRange = '1';
    const emptyOpt = document.createElement('option');
    emptyOpt.value = '';
    emptyOpt.textContent = t('classify_choose');
    rangeSel.appendChild(emptyOpt);
    WIRING_STANDARDS.forEach((std) => {
        const opt = document.createElement('option');
        opt.value = std;
        opt.textContent = std;
        opt.selected = wiring.selectedRange === std;
        rangeSel.appendChild(opt);
    });
    rangeSel.addEventListener('change', () => actions.onRangeChange(rangeSel.value));
    rangeLbl.append(rangeSpan, rangeSel);

    const clrBtn = document.createElement('button');
    clrBtn.type = 'button';
    clrBtn.className = 'btn btn-sm btn-outline-secondary';
    clrBtn.textContent = t('wiring_clear');
    clrBtn.disabled = readOnly || wiring.connections.length === 0;
    clrBtn.dataset.action = 'wiring-clear';
    clrBtn.addEventListener('click', () => actions.onClear());
    head.append(title, rangeLbl, clrBtn);

    const svg = svgEl('svg', {
        viewBox: '0 0 662 188', width: 662, height: 188,
        'class': 'controllab-wiring-svg', role: 'img', 'aria-label': t('wiring_aria'),
    });
    MODULES.forEach((m) => {
        svg.appendChild(svgEl('rect', {x: m.x, y: m.y, width: m.w, height: m.h, rx: 6, 'class': 'controllab-wiring-mod'}));
        const txt = svgEl('text', {x: m.x + m.w / 2, y: m.y + 18, 'text-anchor': 'middle', 'class': 'controllab-node-id'});
        txt.textContent = t(m.labelKey);
        svg.appendChild(txt);
    });
    wiring.connections.forEach(([a, b], idx) => {
        const p1 = TERMINALS[a];
        const p2 = TERMINALS[b];
        if (!p1 || !p2) {
            return;
        }
        const midY = 156 + (idx % 3) * 9;
        const pts = `${p1.x},${p1.y} ${p1.x},${midY} ${p2.x},${midY} ${p2.x},${p2.y}`;
        svg.appendChild(svgEl('polyline', {points: pts, 'class': 'controllab-wiring-wire'}));
    });
    Object.entries(TERMINALS).forEach(([id, pos]) => {
        const active = state.activeTerm === id;
        const attrs = {
            cx: pos.x, cy: pos.y, r: 7,
            'class': 'controllab-wiring-term ' + pos.cls + (active ? ' is-active' : ''),
            'data-wiring-term': id,
        };
        if (!readOnly) {
            attrs.tabindex = '0';
            attrs.role = 'button';
            attrs['aria-label'] = id;
        }
        const circle = svgEl('circle', attrs);
        if (!readOnly) {
            circle.addEventListener('click', () => actions.onTermClick(id));
            circle.addEventListener('keydown', (ev) => {
                if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    actions.onTermClick(id);
                }
            });
        }
        svg.appendChild(circle);
        const lbl = svgEl('text', {x: pos.x, y: pos.y - 10, 'text-anchor': 'middle', 'class': 'controllab-scope-axis'});
        lbl.textContent = pos.label;
        svg.appendChild(lbl);
    });

    const diag = document.createElement('div');
    diag.className = 'controllab-wiring-diag ' + (result.ok ? 'alert alert-success' : 'alert alert-warning');
    diag.dataset.region = 'wiring-diag';
    diag.textContent = result.ok
        ? t('wiring_ok')
        : result.issues.map((code) => t('wiring_issue_' + code)).join(' ');

    container.replaceChildren(head, svg, diag);
    container.classList.remove('d-none');
}
