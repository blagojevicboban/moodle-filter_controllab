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
 * Live PID parameter tuner (Kp, Ti, Td sliders + numeric inputs, ISA/Parallel switch and P/PI/PD/PID quick modes).
 *
 * @module     filter_controllab/ui/tuner-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {isLocked} from './modelops-lazy';
import {t} from './strings-lazy';

const ISA_SLIDERS = [
    {key: 'kp', label: 'Kp', min: 0, max: 20, step: 0.1, digits: 2},
    {key: 'ti', label: 'Ti (s)', min: 0, max: 30, step: 0.2, digits: 2},
    {key: 'td', label: 'Td (s)', min: 0, max: 10, step: 0.05, digits: 2},
];

const PARALLEL_SLIDERS = [
    {key: 'kp', label: 'Kp', min: 0, max: 20, step: 0.1, digits: 2},
    {key: 'ki', label: 'Ki (1/s)', min: 0, max: 10, step: 0.05, digits: 2},
    {key: 'kd', label: 'Kd (s)', min: 0, max: 20, step: 0.1, digits: 2},
];

/** Decimal places kept in the model (the sliders show fewer). */
const MODEL_DIGITS = 4;

/**
 * Format a numeric value into a clean Q16-compatible decimal string.
 *
 * @param {number} num value
 * @param {number} digits decimal places
 * @returns {string}
 */
function fmtVal(num, digits) {
    const safe = Number.isFinite(num) && num >= 0 ? num : 0;
    const fixed = Number(safe).toFixed(digits);
    return fixed.replace(/\.?0+$/, '') || '0';
}

/**
 * Read the displayed value for a parameter in ISA or Parallel form.
 *
 * @param {string} key parameter key ('kp'|'ti'|'td'|'ki'|'kd')
 * @param {object} pid PID block (stored in ISA form: kp, ti, td)
 * @returns {number}
 */
function readParam(key, pid) {
    const kp = Number(pid.kp) || 0;
    const ti = Number(pid.ti) || 0;
    const td = Number(pid.td) || 0;
    if (key === 'kp') {
        return kp;
    }
    if (key === 'ti') {
        return ti;
    }
    if (key === 'td') {
        return td;
    }
    if (key === 'ki') {
        return ti > 0 ? kp / ti : 0;
    }
    if (key === 'kd') {
        return kp * td;
    }
    return 0;
}

/**
 * Convert a changed value in ISA or Parallel form back into an ISA patch ({kp|ti|td}).
 *
 * In the parallel form the gains are independent, so a new Kp keeps Ki and Kd.
 *
 * @param {string} key parameter key
 * @param {number} val new non-negative value
 * @param {object} pid current PID block
 * @param {boolean} parallel is the parallel form shown?
 * @returns {object}
 */
export function toIsaPatch(key, val, pid, parallel) {
    const safe = Number.isFinite(val) && val >= 0 ? val : 0;
    const kp = Number(pid.kp) || 0;
    if (key === 'kp' && parallel && safe > 0 && kp > 0) {
        return {
            kp: fmtVal(safe, MODEL_DIGITS),
            ti: fmtVal((Number(pid.ti) || 0) * safe / kp, MODEL_DIGITS),
            td: fmtVal((Number(pid.td) || 0) * kp / safe, MODEL_DIGITS),
        };
    }
    if (key === 'kp' || key === 'ti' || key === 'td') {
        return {[key]: fmtVal(safe, MODEL_DIGITS)};
    }
    if (key === 'ki') {
        if (safe <= 0 || kp <= 0) {
            return {ti: '0'};
        }
        return {ti: fmtVal(kp / safe, MODEL_DIGITS)};
    }
    if (key === 'kd') {
        if (safe <= 0 || kp <= 0) {
            return {td: '0'};
        }
        return {td: fmtVal(safe / kp, MODEL_DIGITS)};
    }
    return {};
}

/**
 * Build one slider + numeric input row.
 *
 * @param {object} spec slider spec
 * @param {object} pid PID block
 * @param {object} actions {onLive, onCommit}
 * @param {boolean} parallel is the parallel form shown?
 * @returns {HTMLDivElement}
 */
function sliderRow(spec, pid, actions, parallel) {
    const row = document.createElement('div');
    row.className = 'controllab-tuner-row';
    const name = document.createElement('span');
    name.className = 'controllab-tuner-name';
    name.textContent = spec.label;

    const current = readParam(spec.key, pid);
    const maxVal = Math.max(spec.max, Number.isFinite(current) ? Math.ceil(current * 1.5) : spec.max);
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'form-range controllab-tuner-slider';
    slider.min = String(spec.min);
    slider.max = String(maxVal);
    slider.step = String(spec.step);
    slider.value = String(Number.isFinite(current) ? current : 0);
    slider.dataset.tuneParam = spec.key;
    slider.setAttribute('aria-label', spec.label);

    const num = document.createElement('input');
    num.type = 'number';
    num.className = 'form-control form-control-sm controllab-tuner-num';
    num.min = '0';
    num.step = 'any';
    num.value = fmtVal(current, spec.digits + 1);
    num.dataset.tuneNum = spec.key;
    num.setAttribute('aria-label', spec.label);

    slider.addEventListener('input', () => {
        const val = Number(slider.value);
        num.value = fmtVal(val, spec.digits);
        actions.onLive(pid.id, toIsaPatch(spec.key, val, pid, parallel));
    });
    slider.addEventListener('change', () => {
        const val = Number(slider.value);
        num.value = fmtVal(val, spec.digits);
        actions.onCommit(pid.id, toIsaPatch(spec.key, val, pid, parallel));
    });
    num.addEventListener('change', () => {
        const parsed = parseFloat(String(num.value).replace(',', '.'));
        const val = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
        if (val > Number(slider.max)) {
            slider.max = String(Math.ceil(val * 1.5));
        }
        slider.value = String(val);
        actions.onCommit(pid.id, toIsaPatch(spec.key, val, pid, parallel));
    });

    row.append(name, slider, num);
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
    const form = container.dataset.pidForm === 'parallel' ? 'parallel' : 'isa';

    const header = document.createElement('div');
    header.className = 'controllab-tuner-head';
    const title = document.createElement('strong');
    title.textContent = t('tuner_title', pid.id);
    header.appendChild(title);

    const formGroup = document.createElement('div');
    formGroup.className = 'btn-group btn-group-sm controllab-tuner-form';
    [['isa', 'tuner_form_isa'], ['parallel', 'tuner_form_parallel']].forEach(([key, strKey]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn ' + (form === key ? 'btn-secondary' : 'btn-outline-secondary');
        btn.dataset.pidForm = key;
        btn.textContent = t(strKey);
        btn.addEventListener('click', () => {
            container.dataset.pidForm = key;
            renderTuner(container, model, editable, actions);
        });
        formGroup.appendChild(btn);
    });
    header.appendChild(formGroup);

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
    const specs = form === 'parallel' ? PARALLEL_SLIDERS : ISA_SLIDERS;
    specs.forEach((spec) => sliders.appendChild(sliderRow(spec, pid, actions, form === 'parallel')));

    container.replaceChildren(header, sliders);
    container.classList.remove('d-none');
}
