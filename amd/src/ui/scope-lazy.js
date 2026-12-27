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
 * Pure SVG oscilloscope for ControlLab: plots setpoint w(t), process output y(t) and control u(t) with step-response
 * markers (peak overshoot, 2% settling band and settling time). Geometry is pure and testable in Node.
 *
 * @module     filter_controllab/ui/scope-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {formatQ, ONE} from '../engine/fixed-lazy';
import {downsample} from '../engine/sim-lazy';

export const SCOPE_W = 640;
export const SCOPE_H = 250;
const PAD_L = 52;
const PAD_R = 16;
const PAD_T = 18;
const PAD_B = 34;
const PLOT_W = SCOPE_W - PAD_L - PAD_R;
const PLOT_H = SCOPE_H - PAD_T - PAD_B;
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
 * Compute pure SVG plot geometry for a simulation trace.
 *
 * @param {object[]} samples full simulation samples [{tMs, sp, y, u}]
 * @param {object} metrics result of simulate().metrics
 * @param {boolean} [showControl=true] whether to include u(t) in Y bounds
 * @returns {object} plot geometry
 */
export function buildScopeGeometry(samples, metrics, showControl = true) {
    const pts = downsample(samples, 300);
    const maxT = Math.max(1, pts[pts.length - 1].tMs);
    let minVal = Infinity;
    let maxVal = -Infinity;
    for (const s of pts) {
        minVal = Math.min(minVal, s.sp, s.y);
        maxVal = Math.max(maxVal, s.sp, s.y);
        if (showControl) {
            minVal = Math.min(minVal, s.u);
            maxVal = Math.max(maxVal, s.u);
        }
    }
    if (minVal === maxVal) {
        minVal -= ONE;
        maxVal += ONE;
    }
    const span = maxVal - minVal;
    const yMin = minVal - Math.round(span * 0.08);
    const yMax = maxVal + Math.round(span * 0.08);
    const ySpan = Math.max(1, yMax - yMin);

    const mapX = (tMs) => Number((PAD_L + (tMs / maxT) * PLOT_W).toFixed(1));
    const mapY = (q) => Number((PAD_T + PLOT_H - ((q - yMin) / ySpan) * PLOT_H).toFixed(1));

    const toPoly = (key) => pts.map((s) => mapX(s.tMs) + ',' + mapY(s[key])).join(' ');
    const xTicks = [];
    for (let i = 0; i <= 4; i++) {
        const tMs = Math.round((maxT * i) / 4);
        xTicks.push({x: mapX(tMs), label: (tMs / 1000).toFixed(maxT < 5000 ? 1 : 0) + ' s'});
    }
    const yTicks = [];
    for (let i = 0; i <= 4; i++) {
        const q = Math.round(yMin + (ySpan * i) / 4);
        yTicks.push({y: mapY(q), label: formatQ(q, 1)});
    }
    const delta = Math.abs(metrics.finalY - metrics.y0);
    let bandRect = null;
    if (delta > 0) {
        const half = Math.round(delta * 0.02);
        const top = mapY(metrics.finalY + half);
        const bot = mapY(metrics.finalY - half);
        bandRect = {x: mapX(metrics.t0Ms), y: top, w: Math.max(0, PAD_L + PLOT_W - mapX(metrics.t0Ms)), h: Math.max(1, bot - top)};
    }
    const peak = metrics.overshootPct > 0 ? {x: mapX(metrics.peakTimeMs), y: mapY(metrics.peakY)} : null;
    const settleX = metrics.settling2Ms !== null ? mapX(metrics.t0Ms + metrics.settling2Ms) : null;

    return {
        width: SCOPE_W,
        height: SCOPE_H,
        plot: {x: PAD_L, y: PAD_T, w: PLOT_W, h: PLOT_H},
        spLine: toPoly('sp'),
        yLine: toPoly('y'),
        uLine: showControl ? toPoly('u') : '',
        xTicks,
        yTicks,
        bandRect,
        peak,
        settleX,
    };
}

/**
 * Format milliseconds as seconds string (or '-' when null).
 *
 * @param {(number|null)} ms milliseconds
 * @returns {string}
 */
function fmtSec(ms) {
    return ms === null ? '-' : (ms / 1000).toFixed(2) + ' s';
}

/**
 * Render the SVG oscilloscope and metrics strip into containers.
 *
 * @param {Element} chartEl container for the SVG
 * @param {Element} metricsEl container for the metric badges
 * @param {{samples: object[], metrics: object}} result simulation output
 * @param {object} labels translated UI strings
 * @param {boolean} [showControl=true] whether to draw u(t)
 */
export function drawScope(chartEl, metricsEl, result, labels, showControl = true) {
    if (!chartEl) {
        return;
    }
    const g = buildScopeGeometry(result.samples, result.metrics, showControl);
    const svg = svgEl('svg', {
        viewBox: '0 0 ' + g.width + ' ' + g.height,
        width: g.width,
        height: g.height,
        'class': 'controllab-scope-svg',
        role: 'img',
        'aria-label': labels.ariaLabel,
    });
    svg.appendChild(svgEl('rect', {
        x: g.plot.x, y: g.plot.y, width: g.plot.w, height: g.plot.h, 'class': 'controllab-scope-bg',
    }));
    g.yTicks.forEach((tk) => {
        svg.appendChild(svgEl('line', {
            x1: g.plot.x, y1: tk.y, x2: g.plot.x + g.plot.w, y2: tk.y, 'class': 'controllab-scope-grid',
        }));
        const lbl = svgEl('text', {x: g.plot.x - 6, y: tk.y + 4, 'text-anchor': 'end', 'class': 'controllab-scope-axis'});
        lbl.textContent = tk.label;
        svg.appendChild(lbl);
    });
    g.xTicks.forEach((tk) => {
        svg.appendChild(svgEl('line', {
            x1: tk.x, y1: g.plot.y, x2: tk.x, y2: g.plot.y + g.plot.h, 'class': 'controllab-scope-grid',
        }));
        const lbl = svgEl('text', {
            x: tk.x, y: g.plot.y + g.plot.h + 16, 'text-anchor': 'middle', 'class': 'controllab-scope-axis',
        });
        lbl.textContent = tk.label;
        svg.appendChild(lbl);
    });
    if (g.bandRect) {
        svg.appendChild(svgEl('rect', {
            x: g.bandRect.x, y: g.bandRect.y, width: g.bandRect.w, height: g.bandRect.h, 'class': 'controllab-scope-band',
        }));
    }
    if (g.settleX !== null) {
        svg.appendChild(svgEl('line', {
            x1: g.settleX, y1: g.plot.y, x2: g.settleX, y2: g.plot.y + g.plot.h, 'class': 'controllab-scope-marker',
        }));
    }
    if (g.uLine) {
        svg.appendChild(svgEl('polyline', {points: g.uLine, 'class': 'controllab-trace-u'}));
    }
    svg.appendChild(svgEl('polyline', {points: g.spLine, 'class': 'controllab-trace-sp'}));
    svg.appendChild(svgEl('polyline', {points: g.yLine, 'class': 'controllab-trace-y'}));
    if (g.peak) {
        svg.appendChild(svgEl('circle', {cx: g.peak.x, cy: g.peak.y, r: 4, 'class': 'controllab-scope-peak'}));
    }
    chartEl.replaceChildren(svg);

    if (!metricsEl) {
        return;
    }
    const m = result.metrics;
    const items = [
        [labels.overshoot, formatQ(m.overshootPct, 1) + ' %'],
        [labels.riseTime, fmtSec(m.riseTimeMs)],
        [labels.settling2, fmtSec(m.settling2Ms)],
        [labels.steadyError, formatQ(m.steadyStateError, 2)],
        [labels.iae, formatQ(m.iae, 1)],
    ];
    metricsEl.replaceChildren(...items.map(([name, val]) => {
        const chip = document.createElement('span');
        chip.className = 'controllab-metric';
        const strong = document.createElement('strong');
        strong.textContent = name + ': ';
        chip.append(strong, document.createTextNode(val));
        return chip;
    }));
}
