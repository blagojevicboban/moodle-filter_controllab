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
 * Interactive Fuzzy Logic panel (3x3 / 5x5 editable rule table + SVG control surface heatmap) and Digital Control
 * panel (ZOH sampling period Ts and A/D converter resolution sliders).
 *
 * @module     filter_controllab/ui/fuzzyui-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {parseQ} from '../engine/fixed-lazy';
import {evalFuzzyPoint} from '../engine/sim-lazy';
import {isLocked} from './modelops-lazy';
import {t} from './strings-lazy';

const SVG_NS = 'http://www.w3.org/2000/svg';
const LABELS_3 = ['N', 'Z', 'P'];
const LABELS_5 = ['NB', 'NS', 'Z', 'PS', 'PB'];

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
 * Map normalized control output [-1, 1] to a clean blue-white-orange hex color.
 *
 * @param {number} norm value in [-1, 1]
 * @returns {string} rgb color
 */
function surfaceColor(norm) {
    const c = Math.max(-1, Math.min(1, norm));
    if (c >= 0) {
        const g = Math.round(255 - c * 130);
        const b = Math.round(255 - c * 220);
        return `rgb(255,${g},${b})`;
    }
    const a = -c;
    const r = Math.round(255 - a * 210);
    const g = Math.round(255 - a * 120);
    return `rgb(${r},${g},255)`;
}

/**
 * Build a 9x9 SVG control surface heatmap for a fuzzy block.
 *
 * @param {object} block fuzzy block
 * @returns {SVGElement}
 */
function buildSurfaceSvg(block) {
    const grid = 9;
    const cell = 18;
    const pad = 26;
    const w = pad + grid * cell + 8;
    const h = pad + grid * cell + 20;
    const svg = svgEl('svg', {
        viewBox: `0 0 ${w} ${h}`, width: w, height: h,
        'class': 'controllab-fuzzy-svg', role: 'img', 'aria-label': t('fuzzy_surface_aria'),
    });
    const eMaxQ = parseQ(block.eMax);
    const deMaxQ = parseQ(block.deMax);
    const uMaxQ = parseQ(block.uMax);
    for (let r = 0; r < grid; r++) {
        const eFrac = -1 + (2 * r) / (grid - 1);
        const eQ = Math.round(eFrac * eMaxQ);
        for (let c = 0; c < grid; c++) {
            const deFrac = -1 + (2 * c) / (grid - 1);
            const deQ = Math.round(deFrac * deMaxQ);
            const uQ = evalFuzzyPoint(eMaxQ, deMaxQ, uMaxQ, block.size, block.rules, eQ, deQ);
            const norm = uMaxQ > 0 ? uQ / uMaxQ : 0;
            svg.appendChild(svgEl('rect', {
                x: pad + c * cell,
                y: 8 + (grid - 1 - r) * cell,
                width: cell - 1,
                height: cell - 1,
                fill: surfaceColor(norm),
            }));
        }
    }
    const xl = svgEl('text', {x: pad + (grid * cell) / 2, y: h - 4, 'text-anchor': 'middle', 'class': 'controllab-scope-axis'});
    xl.textContent = 'de/dt →';
    const yl = svgEl('text', {x: 4, y: 8 + (grid * cell) / 2, 'class': 'controllab-scope-axis'});
    yl.textContent = 'e';
    svg.append(xl, yl);
    return svg;
}

/**
 * Render the Fuzzy rule table and control surface panel for the first fuzzy block in the model.
 *
 * @param {Element} container mount element
 * @param {object} model controllab-v1 model
 * @param {boolean} editable whether rules can be clicked to edit
 * @param {Function} onRuleChange callback(blockId, newRules)
 */
export function renderFuzzyPanel(container, model, editable, onRuleChange) {
    if (!container) {
        return;
    }
    const block = model ? model.blocks.find((b) => b.type === 'fuzzy') : null;
    if (!block) {
        container.replaceChildren();
        container.classList.add('d-none');
        return;
    }
    const locked = !editable || isLocked(model, block.id);
    const labels = block.size === 5 ? LABELS_5 : LABELS_3;
    const maxL = (block.size - 1) / 2;

    const head = document.createElement('div');
    head.className = 'controllab-fuzzy-head';
    const title = document.createElement('strong');
    title.textContent = t('fuzzy_title', block.id);
    const hint = document.createElement('span');
    hint.className = 'text-muted small';
    hint.textContent = t('fuzzy_hint');
    head.append(title, hint);

    const body = document.createElement('div');
    body.className = 'controllab-fuzzy-body';

    const table = document.createElement('table');
    table.className = 'table table-sm table-bordered controllab-fuzzy-table';
    const thead = document.createElement('thead');
    const hrow = document.createElement('tr');
    const corner = document.createElement('th');
    corner.textContent = 'e \\ de';
    hrow.appendChild(corner);
    labels.forEach((lbl) => {
        const th = document.createElement('th');
        th.textContent = lbl;
        hrow.appendChild(th);
    });
    thead.appendChild(hrow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    for (let r = 0; r < block.size; r++) {
        const tr = document.createElement('tr');
        const rh = document.createElement('th');
        rh.textContent = labels[r];
        tr.appendChild(rh);
        for (let c = 0; c < block.size; c++) {
            const idx = r * block.size + c;
            const val = block.rules[idx];
            const td = document.createElement('td');
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-sm controllab-fuzzy-cell';
            btn.textContent = labels[val + maxL];
            btn.disabled = locked;
            btn.dataset.fuzzyCell = String(idx);
            btn.style.backgroundColor = surfaceColor(val / maxL);
            btn.addEventListener('click', () => {
                const nextRules = block.rules.slice();
                nextRules[idx] = val >= maxL ? -maxL : val + 1;
                onRuleChange(block.id, nextRules);
            });
            td.appendChild(btn);
            tr.appendChild(td);
        }
        tbody.appendChild(tr);
    }
    table.appendChild(tbody);

    body.append(table, buildSurfaceSvg(block));
    container.replaceChildren(head, body);
    container.classList.remove('d-none');
}

/**
 * Render the Digital control panel (sampling period Ts and A/D bits sliders) when meta.digital is present.
 *
 * @param {Element} container mount element
 * @param {object} model controllab-v1 model
 * @param {boolean} editable whether controls are enabled
 * @param {Function} onChange callback({sampleMs, adcBits})
 */
export function renderDigitalPanel(container, model, editable, onChange) {
    if (!container) {
        return;
    }
    const dig = model && model.meta ? model.meta.digital : null;
    if (!dig) {
        container.replaceChildren();
        container.classList.add('d-none');
        return;
    }
    const dtMs = model.meta.dtMs;
    const title = document.createElement('strong');
    title.textContent = t('digital_title');

    const tsWrap = document.createElement('label');
    tsWrap.className = 'controllab-tuner-row';
    const tsLbl = document.createElement('span');
    tsLbl.className = 'controllab-tuner-name';
    tsLbl.textContent = t('digital_ts');
    const tsSlider = document.createElement('input');
    tsSlider.type = 'range';
    tsSlider.className = 'form-range controllab-tuner-slider';
    tsSlider.min = String(dtMs);
    tsSlider.max = String(Math.max(2000, dig.sampleMs));
    tsSlider.step = String(dtMs);
    tsSlider.value = String(dig.sampleMs);
    tsSlider.disabled = !editable;
    tsSlider.dataset.digitalTs = '1';
    const tsVal = document.createElement('span');
    tsVal.className = 'controllab-tuner-val';
    tsVal.textContent = dig.sampleMs + ' ms';
    tsSlider.addEventListener('change', () => onChange({sampleMs: Number(tsSlider.value)}));
    tsWrap.append(tsLbl, tsSlider, tsVal);

    const bits = dig.adcBits || 0;
    const adcWrap = document.createElement('label');
    adcWrap.className = 'controllab-tuner-row';
    const adcLbl = document.createElement('span');
    adcLbl.className = 'controllab-tuner-name';
    adcLbl.textContent = t('digital_adc');
    const adcSel = document.createElement('select');
    adcSel.className = 'custom-select form-select form-select-sm';
    adcSel.disabled = !editable;
    adcSel.dataset.digitalAdc = '1';
    [0, 3, 4, 6, 8, 10, 12].forEach((b) => {
        const opt = document.createElement('option');
        opt.value = String(b);
        opt.textContent = b === 0 ? t('digital_adc_off') : b + ' bit';
        opt.selected = b === bits;
        adcSel.appendChild(opt);
    });
    adcSel.addEventListener('change', () => onChange({adcBits: Number(adcSel.value)}));
    adcWrap.append(adcLbl, adcSel);

    const grid = document.createElement('div');
    grid.className = 'controllab-tuner-sliders';
    grid.append(tsWrap, adcWrap);

    container.replaceChildren(title, grid);
    container.classList.remove('d-none');
}
