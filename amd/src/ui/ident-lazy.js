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
 * First-order process identification (K, tau, dead time Tm) from a simulated step response using the 63.2% method.
 *
 * @module     filter_controllab/ui/ident-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {ONE} from '../engine/fixed-lazy';
import {t} from './strings-lazy';

/**
 * Identify first-order + dead-time parameters (K, tauMs, deadMs) from precomputed Q16 simulation samples.
 *
 * @param {Array<{tMs: number, sp: number, y: number, u: number}>} samples simulation trace
 * @param {object} [stepBlock] optional step block {from, to, atMs}
 * @returns {({gain: number, tauMs: number, deadMs: number}|null)}
 */
export function identifyFirstOrder(samples, stepBlock = null) {
    if (!Array.isArray(samples) || samples.length < 4) {
        return null;
    }
    const atMs = stepBlock && Number.isFinite(stepBlock.atMs) ? stepBlock.atMs : 0;
    const pre = samples.find((s) => s.tMs <= atMs) || samples[0];
    const last = samples[samples.length - 1];
    const y0 = pre.y / ONE;
    const yInf = last.y / ONE;
    const dy = yInf - y0;

    let du = 0;
    if (stepBlock && stepBlock.to !== undefined && stepBlock.from !== undefined) {
        du = Number(stepBlock.to) - Number(stepBlock.from);
    } else {
        du = (last.sp - pre.sp) / ONE;
    }
    if (!Number.isFinite(du) || Math.abs(du) < 1e-6 || Math.abs(dy) < 1e-4) {
        return null;
    }

    const post = samples.filter((s) => s.tMs >= atMs);
    const thresh2 = 0.02 * Math.abs(dy);
    const thresh63 = 0.632 * Math.abs(dy);

    const hit2 = post.find((s) => Math.abs((s.y / ONE) - y0) >= thresh2);
    const hit63 = post.find((s) => Math.abs((s.y / ONE) - y0) >= thresh63);
    if (!hit2 || !hit63) {
        return null;
    }
    // Between 2% and 63.2% a first-order process needs 0.98 tau; it reaches 2% only 0.0202 tau after the dead time.
    const tauMs = Math.round((hit63.tMs - hit2.tMs) / 0.98);
    const dead = hit2.tMs - atMs - 0.0202 * tauMs;
    const sampleMs = samples[1].tMs - samples[0].tMs;
    const deadMs = dead > sampleMs ? Math.round(dead) : 0;
    const gain = dy / du;
    return {gain, tauMs, deadMs};
}

/**
 * Render the first-order identification summary panel.
 *
 * @param {Element} container mount element
 * @param {object} model controllab-v1 model
 * @param {{samples: object[]}} simResult precomputed simulation result
 */
export function renderIdentPanel(container, model, simResult) {
    if (!container) {
        return;
    }
    const stepBlock = model?.blocks?.find((b) => b.type === 'step') || null;
    const res = identifyFirstOrder(simResult?.samples || [], stepBlock);

    const head = document.createElement('strong');
    head.className = 'd-block mb-1';
    head.textContent = t('ident_title');

    if (!res) {
        const msg = document.createElement('div');
        msg.className = 'text-muted small';
        msg.textContent = t('ident_none');
        container.replaceChildren(head, msg);
        return;
    }

    const kStr = res.gain.toFixed(2);
    const tauStr = (res.tauMs / 1000).toFixed(2);
    const deadStr = (res.deadMs / 1000).toFixed(2);

    const row = document.createElement('div');
    row.className = 'controllab-scope-metrics';
    [
        `${t('ident_gain')}: ${kStr}`,
        `${t('ident_tau')}: ${tauStr} s`,
        `${t('ident_dead')}: ${deadStr} s`,
        `G(s) = ${kStr}${res.deadMs > 0 ? `·e^(-${deadStr}s)` : ''} / (${tauStr}s + 1)`,
    ].forEach((txt) => {
        const badge = document.createElement('span');
        badge.className = 'controllab-metric';
        badge.textContent = txt;
        row.appendChild(badge);
    });

    container.replaceChildren(head, row);
}
