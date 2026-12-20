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
 * Live PID parameter tuner (Kp, Ti, Td sliders and P / PI / PD / PID quick action selectors).
 *
 * @module     filter_controllab/ui/tuner-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {isLocked} from './modelops-lazy';
import {t} from './strings-lazy';

const SLIDERS = [
    {key: 'kp', label: 'Kp', min: 0, max: 20, step: 0.1, digits: 2},
    {key: 'ti', label: 'Ti (s)', min: 0, max: 30, step: 0.2, digits: 2},
    {key: 'td', label: 'Td (s)', min: 0, max: 10, step: 0.05, digits: 2},
];

/**
 * Format a slider numeric value into a clean Q16-compatible decimal string.
 *
 * @param {number} num value
 * @param {number} digits decimal places
 * @returns {string}
 */
function fmtVal(num, digits) {
    const fixed = Number(num).toFixed(digits);
    return fixed.replace(/\.?0+$/, '') || '0';
}

/**
 * Build one slider row for Kp, Ti or Td.
 *
 * @param {object} spec slider spec
 * @param {object} pid PID block
 * @param {object} actions {onLive, onCommit}
 * @returns {HTMLDivElement}
 */
function sliderRow(spec, pid, actions) {
    const row = document.createElement('label');
    row.className = 'controllab-tuner-row';
    const name = document.createElement('span');
    name.className = 'controllab-tuner-name';
    name.textContent = spec.label;

    const current = Number(pid[spec.key]);
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'form-range controllab-tuner-slider';
    slider.min = String(spec.min);
    slider.max = String(Math.max(spec.max, Number.isFinite(current) ? Math.ceil(current * 1.5) : spec.max));
    slider.step = String(spec.step);
    slider.value = String(Number.isFinite(current) ? current : 0);
    slider.dataset.tuneParam = spec.key;

    const readout = document.createElement('span');
    readout.className = 'controllab-tuner-val';
    readout.textContent = pid[spec.key];

    slider.addEventListener('input', () => {
        const text = fmtVal(Number(slider.value), spec.digits);
        readout.textContent = text;
        actions.onLive(pid.id, {[spec.key]: text});
    });
    slider.addEventListener('change', () => {
        const text = fmtVal(Number(slider.value), spec.digits);
        readout.textContent = text;
        actions.onCommit(pid.id, {[spec.key]: text});
    });

    row.append(name, slider, readout);
    return row;
}

/**
 * Determine active PID action mode ('P', 'PI', 'PD', 'PID').
 *
 * @param {object} pid PID block
 * @returns {string}
 */
function activeAction(pid) {
    const hasI = Number(pid.ti) > 0;
    const hasD = Number(pid.td) > 0;
    if (hasI && hasD) {
        return 'PID';
    }
    if (hasI) {
        return 'PI';
    }
    if (hasD) {
        return 'PD';
    }
    return 'P';
}

/**
 * Render the live PID tuner for the first unlocked PID block in the model.
 *
 * @param {Element} container tuner container
 * @param {object} model controllab-v1 model
 * @param {boolean} editable whether tuning is allowed
 * @param {object} actions {onLive, onCommit}
 */
export function renderTuner(container, model, editable, actions) {
    if (!container) {
        return;
    }
    const pid = editable && model ? model.blocks.find((b) => b.type === 'pid' && !isLocked(model, b.id)) : null;
    if (!pid) {
        container.replaceChildren();
        container.classList.add('d-none');
        return;
    }
    const header = document.createElement('div');
    header.className = 'controllab-tuner-head';
    const title = document.createElement('strong');
    title.textContent = t('tuner_title', pid.id);
    header.appendChild(title);

    const modeGroup = document.createElement('div');
    modeGroup.className = 'btn-group btn-group-sm controllab-tuner-modes';
    const curMode = activeAction(pid);
    const presets = {
        P: {ti: '0', td: '0'},
        PI: {ti: Number(pid.ti) > 0 ? pid.ti : '6', td: '0'},
        PD: {ti: '0', td: Number(pid.td) > 0 ? pid.td : '0.5'},
        PID: {ti: Number(pid.ti) > 0 ? pid.ti : '6', td: Number(pid.td) > 0 ? pid.td : '0.5'},
    };
    Object.entries(presets).forEach(([mode, patch]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn ' + (mode === curMode ? 'btn-primary' : 'btn-outline-secondary');
        btn.dataset.pidMode = mode;
        btn.textContent = mode;
        btn.addEventListener('click', () => actions.onCommit(pid.id, patch));
        modeGroup.appendChild(btn);
    });
    header.appendChild(modeGroup);

    const sliders = document.createElement('div');
    sliders.className = 'controllab-tuner-sliders';
    SLIDERS.forEach((spec) => sliders.appendChild(sliderRow(spec, pid, actions)));

    container.replaceChildren(header, sliders);
    container.classList.remove('d-none');
}
