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
 * Interactive Sensorbench UI for ControlLab: stimulus slider with rising/falling direction tracking, digital meter,
 * point recording, SVG static characteristic plot, sensitivity/hysteresis inputs, fault diagnosis & sensor replacement,
 * and transducer catalog selection.
 *
 * @module     filter_controllab/ui/sensorbench-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {formatQ, parseQ} from '../engine/fixed-lazy';
import {evalSensor, FAULT_TYPES, SENSOR_CATALOG} from '../engine/sensors-lazy';
import {t} from './strings-lazy';

const CHART_W = 460;
const CHART_H = 220;
const PAD_L = 52;
const PAD_R = 16;
const PAD_T = 16;
const PAD_B = 34;
const PLOT_W = CHART_W - PAD_L - PAD_R;
const PLOT_H = CHART_H - PAD_T - PAD_B;
const SVG_NS = 'http://www.w3.org/2000/svg';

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
 * Format a numeric value cleanly for Q16 decimal strings.
 *
 * @param {number} num number
 * @returns {string}
 */
function numStr(num) {
    return Number(num).toFixed(2).replace(/\.?0+$/, '') || '0';
}

/**
 * Draw the SVG static characteristic plot (rising and falling recorded points).
 *
 * @param {object[]} samples [{x, y, dir}]
 * @param {object} spec catalog entry {min, max, inUnit, outUnit}
 * @returns {SVGElement}
 */
function buildCharacteristicSvg(samples, spec) {
    const svg = svgEl('svg', {
        viewBox: '0 0 ' + CHART_W + ' ' + CHART_H,
        width: CHART_W,
        height: CHART_H,
        'class': 'controllab-bench-svg',
        role: 'img',
        'aria-label': t('bench_chart_aria'),
    });
    svg.appendChild(svgEl('rect', {
        x: PAD_L, y: PAD_T, width: PLOT_W, height: PLOT_H, 'class': 'controllab-scope-bg',
    }));

    const xMin = Number(spec.min);
    const xMax = Number(spec.max);
    const xSpan = Math.max(1e-6, xMax - xMin);
    const ys = samples.map((s) => Number(s.y));
    let yMin = ys.length ? Math.min(...ys) : 0;
    let yMax = ys.length ? Math.max(...ys) : 10;
    if (yMin === yMax) {
        yMin -= 1;
        yMax += 1;
    }
    const yPad = (yMax - yMin) * 0.1;
    yMin -= yPad;
    yMax += yPad;
    const ySpan = Math.max(1e-6, yMax - yMin);

    const mapX = (x) => Number((PAD_L + ((x - xMin) / xSpan) * PLOT_W).toFixed(1));
    const mapY = (y) => Number((PAD_T + PLOT_H - ((y - yMin) / ySpan) * PLOT_H).toFixed(1));

    for (let i = 0; i <= 4; i++) {
        const xv = xMin + (xSpan * i) / 4;
        const px = mapX(xv);
        svg.appendChild(svgEl('line', {x1: px, y1: PAD_T, x2: px, y2: PAD_T + PLOT_H, 'class': 'controllab-scope-grid'}));
        const xl = svgEl('text', {x: px, y: PAD_T + PLOT_H + 16, 'text-anchor': 'middle', 'class': 'controllab-scope-axis'});
        xl.textContent = numStr(xv);
        svg.appendChild(xl);

        const yv = yMin + (ySpan * i) / 4;
        const py = mapY(yv);
        svg.appendChild(svgEl('line', {x1: PAD_L, y1: py, x2: PAD_L + PLOT_W, y2: py, 'class': 'controllab-scope-grid'}));
        const yl = svgEl('text', {x: PAD_L - 6, y: py + 4, 'text-anchor': 'end', 'class': 'controllab-scope-axis'});
        yl.textContent = numStr(yv);
        svg.appendChild(yl);
    }

    const drawSeries = (dir, cls) => {
        const pts = samples.filter((s) => (s.dir || 'up') === dir)
            .map((s) => ({x: mapX(Number(s.x)), y: mapY(Number(s.y))}))
            .sort((a, b) => a.x - b.x);
        if (pts.length >= 2) {
            svg.appendChild(svgEl('polyline', {
                points: pts.map((p) => p.x + ',' + p.y).join(' '),
                'class': cls,
            }));
        }
        pts.forEach((p) => {
            svg.appendChild(svgEl('circle', {cx: p.x, cy: p.y, r: 3.5, 'class': cls + '-pt'}));
        });
    };
    drawSeries('up', 'controllab-bench-up');
    drawSeries('down', 'controllab-bench-down');
    return svg;
}

/**
 * Create a labeled text input for sensitivity / hysteresis.
 *
 * @param {string} labelText label
 * @param {string} value initial value
 * @param {boolean} disabled disabled flag
 * @param {string} dataKey data-bench-field attribute
 * @param {Function} onChange change callback
 * @returns {HTMLLabelElement}
 */
function calcField(labelText, value, disabled, dataKey, onChange) {
    const wrap = document.createElement('label');
    wrap.className = 'controllab-field';
    const sp = document.createElement('span');
    sp.textContent = labelText;
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'form-control form-control-sm';
    inp.value = value || '';
    inp.disabled = disabled;
    inp.dataset.benchField = dataKey;
    inp.addEventListener('change', () => onChange(inp.value.trim()));
    wrap.append(sp, inp);
    return wrap;
}

/**
 * Build the transducer catalog table with optional selection buttons.
 *
 * @param {string} selectedKind currently selected kind
 * @param {boolean} readOnly disable selection
 * @param {Function} onSelect callback(kind)
 * @returns {HTMLDetailsElement}
 */
function buildCatalog(selectedKind, readOnly, onSelect) {
    const details = document.createElement('details');
    details.className = 'controllab-catalog';
    const summary = document.createElement('summary');
    summary.textContent = t('bench_catalog');
    details.appendChild(summary);

    const table = document.createElement('table');
    table.className = 'table table-sm controllab-catalog-table';
    const thead = document.createElement('thead');
    const hrow = document.createElement('tr');
    [t('bench_transducer'), t('bench_range'), t('bench_output'), t('bench_linearity'), ''].forEach((h) => {
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = h;
        hrow.appendChild(th);
    });
    thead.appendChild(hrow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    Object.entries(SENSOR_CATALOG).forEach(([kind, spec]) => {
        const tr = document.createElement('tr');
        if (kind === selectedKind) {
            tr.className = 'table-primary';
        }
        const cells = [
            t('sensor_' + kind),
            spec.min + ' .. ' + spec.max + ' ' + spec.inUnit,
            spec.outUnit,
            t(spec.linear ? 'bench_linear' : 'bench_nonlinear'),
        ];
        cells.forEach((txt) => {
            const td = document.createElement('td');
            td.textContent = txt;
            tr.appendChild(td);
        });
        const act = document.createElement('td');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-sm ' + (kind === selectedKind ? 'btn-primary' : 'btn-outline-secondary');
        btn.textContent = kind === selectedKind ? t('bench_selected') : t('bench_select');
        btn.disabled = readOnly;
        btn.dataset.selectSensor = kind;
        btn.addEventListener('click', () => onSelect(kind));
        act.appendChild(btn);
        tr.appendChild(act);
        tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    details.appendChild(table);
    return details;
}

/**
 * Render the interactive Sensorbench panel for a sensor block.
 *
 * @param {Element} container mount element
 * @param {object} state {model, sensor, readOnly, inputVal, dir}
 * @param {object} actions {onInputChange, onRecord, onClear, onFieldChange, onFaultGuess, onReplace, onSelectKind}
 */
export function renderSensorbench(container, state, actions) {
    if (!container) {
        return;
    }
    const {model, sensor, readOnly} = state;
    if (!sensor) {
        container.replaceChildren();
        container.classList.add('d-none');
        return;
    }
    const kind = sensor.kind || 'linear';
    const spec = SENSOR_CATALOG[kind] || SENSOR_CATALOG.linear;
    const sb = model.sensorbench || {};
    const samples = sb.samples || [];
    const minN = Number(spec.min);
    const maxN = Number(spec.max);
    const curX = state.inputVal !== null ? state.inputVal : minN;
    const dir = state.dir || 'up';
    const xStr = numStr(curX);
    const yQ = evalSensor(sensor, parseQ(xStr), dir, samples.length);
    const yStr = formatQ(yQ, 3);

    const head = document.createElement('div');
    head.className = 'controllab-bench-head';
    const title = document.createElement('strong');
    title.textContent = t('bench_title', t('sensor_' + kind));
    const meter = document.createElement('span');
    meter.className = 'controllab-bench-meter';
    meter.dataset.region = 'bench-meter';
    meter.textContent = xStr + ' ' + spec.inUnit + ' (' + (dir === 'down' ? '↓' : '↑') + ') -> ' + yStr + ' ' + spec.outUnit;
    head.append(title, meter);

    const controls = document.createElement('div');
    controls.className = 'controllab-bench-controls';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'form-range controllab-bench-slider';
    slider.min = String(minN);
    slider.max = String(maxN);
    slider.step = numStr((maxN - minN) / 100);
    slider.value = String(curX);
    slider.disabled = readOnly;
    slider.dataset.benchInput = '1';
    slider.addEventListener('input', () => actions.onInputChange(Number(slider.value)));

    const recBtn = document.createElement('button');
    recBtn.type = 'button';
    recBtn.className = 'btn btn-sm btn-primary';
    recBtn.textContent = t('bench_record');
    recBtn.disabled = readOnly;
    recBtn.dataset.action = 'bench-record';
    recBtn.addEventListener('click', () => actions.onRecord({x: xStr, y: yStr, dir}));

    const clrBtn = document.createElement('button');
    clrBtn.type = 'button';
    clrBtn.className = 'btn btn-sm btn-outline-secondary';
    clrBtn.textContent = t('bench_clear');
    clrBtn.disabled = readOnly || samples.length === 0;
    clrBtn.dataset.action = 'bench-clear';
    clrBtn.addEventListener('click', () => actions.onClear());
    controls.append(slider, recBtn, clrBtn);

    const body = document.createElement('div');
    body.className = 'controllab-bench-body';
    body.appendChild(buildCharacteristicSvg(samples, spec));

    const side = document.createElement('div');
    side.className = 'controllab-bench-side';
    side.appendChild(calcField(t('bench_sensitivity'), sb.sensitivity, readOnly, 'sensitivity',
        (val) => actions.onFieldChange('sensitivity', val)));
    side.appendChild(calcField(t('bench_hysteresis'), sb.hysteresis, readOnly, 'hysteresis',
        (val) => actions.onFieldChange('hysteresis', val)));

    const faultWrap = document.createElement('label');
    faultWrap.className = 'controllab-field';
    const faultLbl = document.createElement('span');
    faultLbl.textContent = t('bench_fault_guess');
    const faultSel = document.createElement('select');
    faultSel.className = 'custom-select form-select form-select-sm';
    faultSel.disabled = readOnly;
    faultSel.dataset.benchFault = '1';
    const emptyOpt = document.createElement('option');
    emptyOpt.value = '';
    emptyOpt.textContent = t('classify_choose');
    faultSel.appendChild(emptyOpt);
    FAULT_TYPES.forEach((ft) => {
        const opt = document.createElement('option');
        opt.value = ft;
        opt.textContent = t('fault_' + ft);
        opt.selected = sb.faultGuess === ft;
        faultSel.appendChild(opt);
    });
    faultSel.addEventListener('change', () => actions.onFaultGuess(faultSel.value));
    faultWrap.append(faultLbl, faultSel);
    side.appendChild(faultWrap);

    const repBtn = document.createElement('button');
    repBtn.type = 'button';
    repBtn.className = 'btn btn-sm ' + (sb.replaced ? 'btn-success' : 'btn-outline-warning');
    repBtn.textContent = sb.replaced ? t('bench_replaced') : t('bench_replace');
    repBtn.disabled = readOnly || Boolean(sb.replaced);
    repBtn.dataset.action = 'bench-replace';
    repBtn.addEventListener('click', () => actions.onReplace(sensor.id));
    side.appendChild(repBtn);

    body.appendChild(side);
    const catalog = buildCatalog(sb.selectedKind || '', readOnly, (k) => actions.onSelectKind(k));

    container.replaceChildren(head, controls, body, catalog);
    container.classList.remove('d-none');
}
