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
 * Deterministic Q16 time-domain simulation engine for ControlLab (controllab-v1).
 *
 * Explicit Euler integration with fixed step meta.dtMs. Every arithmetic operation goes through fixed.js so the
 * JavaScript engine and the PHP twin (qtype_controllab\local\simulator) produce bit-identical results.
 *
 * @module     filter_controllab/engine/sim-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {addq, clampq, divq, mulq, ONE, parseQ, ratioQ, SAT, subq} from './fixed-lazy';
import {BLOCKS, endpoint, PLANT_ID} from './model-lazy';
import {evalSensor} from './sensors-lazy';

/**
 * Deterministic topological order of model.blocks (breaking loops at PLANT_ID; ties follow model.blocks order).
 *
 * @param {object} model valid controllab-v1 model
 * @returns {string[]} ordered block ids
 */
function topoOrder(model) {
    const ids = model.blocks.map((b) => b.id);
    const indeg = new Map(ids.map((id) => [id, 0]));
    const next = new Map(ids.map((id) => [id, []]));
    for (const link of model.links) {
        const a = endpoint(link[0]).id;
        const b = endpoint(link[1]).id;
        if (a !== PLANT_ID && b !== PLANT_ID) {
            next.get(a).push(b);
            indeg.set(b, indeg.get(b) + 1);
        }
    }
    const order = [];
    const remaining = new Set(ids);
    while (remaining.size > 0) {
        let picked = null;
        for (const id of ids) {
            if (remaining.has(id) && indeg.get(id) === 0) {
                picked = id;
                break;
            }
        }
        if (picked === null) {
            break;
        }
        remaining.delete(picked);
        order.push(picked);
        for (const to of next.get(picked)) {
            indeg.set(to, indeg.get(to) - 1);
        }
    }
    return order;
}

/**
 * Pre-parse block parameters into Q16 and initialize per-block runtime state.
 *
 * @param {object} block model block
 * @param {number} dtSecQ step size in seconds (Q16)
 * @returns {object} compiled block
 */
function compileBlock(block, dtSecQ) {
    const c = {id: block.id, type: block.type};
    if (block.type === 'const') {
        c.value = parseQ(block.value);
    } else if (block.type === 'step') {
        c.from = parseQ(block.from);
        c.to = parseQ(block.to);
        c.atMs = block.atMs;
    } else if (block.type === 'ramp') {
        c.from = parseQ(block.from);
        c.to = parseQ(block.to);
        c.atMs = block.atMs;
        c.durMs = block.durMs;
    } else if (block.type === 'sum') {
        c.signs = block.signs;
    } else if (block.type === 'gain') {
        c.k = parseQ(block.k);
    } else if (block.type === 'saturation') {
        c.lo = parseQ(block.lo);
        c.hi = parseQ(block.hi);
    } else if (block.type === 'relay') {
        c.low = parseQ(block.low);
        c.high = parseQ(block.high);
        c.on = parseQ(block.on);
        c.off = parseQ(block.off);
        c.state = c.low;
    } else if (block.type === 'pid') {
        c.kp = parseQ(block.kp);
        c.ti = parseQ(block.ti);
        c.td = parseQ(block.td);
        c.hasLimits = Array.isArray(block.limits);
        c.lo = c.hasLimits ? parseQ(block.limits[0]) : -SAT;
        c.hi = c.hasLimits ? parseQ(block.limits[1]) : SAT;
        c.antiWindup = block.antiWindup !== false;
        c.alphaD = c.td > 0 ? divq(dtSecQ, addq(divq(c.td, 10 * ONE), dtSecQ)) : 0;
        c.integral = 0;
        c.prevE = 0;
        c.filtD = 0;
    } else if (block.type === 'sensor') {
        c.raw = block;
        c.prevX = 0;
    } else if (block.type === 'fuzzy') {
        c.eMax = parseQ(block.eMax);
        c.deMax = parseQ(block.deMax);
        c.uMax = parseQ(block.uMax);
        c.size = block.size;
        c.rules = block.rules;
        c.prevE = 0;
    }
    return c;
}

/**
 * Evaluate a fuzzy controller at Q16 (eQ, deQ) using triangular memberships and weighted-average defuzzification.
 *
 * @param {number} eMaxQ positive Q16 error scale
 * @param {number} deMaxQ positive Q16 error-rate scale
 * @param {number} uMaxQ positive Q16 output scale
 * @param {number} size 3 or 5
 * @param {number[]} rules size*size output levels
 * @param {number} eQ error (Q16)
 * @param {number} deQ error rate (Q16)
 * @returns {number} control output (Q16)
 */
export function evalFuzzyPoint(eMaxQ, deMaxQ, uMaxQ, size, rules, eQ, deQ) {
    const eNorm = clampq(divq(eQ, eMaxQ), -ONE, ONE);
    const deNorm = clampq(divq(deQ, deMaxQ), -ONE, ONE);
    const maxL = (size - 1) / 2;
    const width = Math.trunc(ONE / maxL);
    const muE = [];
    const muDE = [];
    for (let i = 0; i < size; i++) {
        const c = -ONE + i * width;
        const mE = ONE - divq(Math.abs(subq(eNorm, c)), width);
        const mD = ONE - divq(Math.abs(subq(deNorm, c)), width);
        muE.push(mE > 0 ? mE : 0);
        muDE.push(mD > 0 ? mD : 0);
    }
    let num = 0;
    let den = 0;
    for (let i = 0; i < size; i++) {
        if (muE[i] === 0) {
            continue;
        }
        for (let j = 0; j < size; j++) {
            const w = muE[i] < muDE[j] ? muE[i] : muDE[j];
            if (w <= 0) {
                continue;
            }
            const outQ = divq(mulq(rules[i * size + j] * ONE, uMaxQ), maxL * ONE);
            num = addq(num, mulq(w, outQ));
            den = addq(den, w);
        }
    }
    return den > 0 ? divq(num, den) : 0;
}

/**
 * Evaluate a PID block for one step (ISA form with filtered derivative and clamping anti-windup).
 *
 * @param {object} b compiled PID block
 * @param {number} e error input (Q16)
 * @param {number} step step index k
 * @param {number} dtSecQ dt in seconds (Q16)
 * @returns {number} control output (Q16)
 */
function evalPid(b, e, step, dtSecQ) {
    if (step > 0 && b.td > 0) {
        const de = divq(subq(e, b.prevE), dtSecQ);
        const rawD = mulq(b.td, de);
        b.filtD = addq(b.filtD, mulq(b.alphaD, subq(rawD, b.filtD)));
    } else {
        b.filtD = 0;
    }
    const dI = b.ti > 0 ? divq(mulq(e, dtSecQ), b.ti) : 0;
    const nextI = addq(b.integral, dI);
    const uRaw = mulq(b.kp, addq(addq(e, nextI), b.filtD));
    let uOut = uRaw;
    if (b.hasLimits) {
        uOut = clampq(uRaw, b.lo, b.hi);
        const satWindup = b.antiWindup && uRaw !== uOut && ((uRaw > b.hi && e > 0) || (uRaw < b.lo && e < 0));
        if (satWindup) {
            uOut = clampq(mulq(b.kp, addq(addq(e, b.integral), b.filtD)), b.lo, b.hi);
        } else {
            b.integral = nextI;
        }
    } else {
        b.integral = nextI;
    }
    b.prevE = e;
    return uOut;
}

/**
 * Evaluate a source block (const, step or ramp) at time tMs.
 *
 * @param {object} b compiled source block
 * @param {number} tMs current time in ms
 * @returns {number} Q16 output
 */
function evalSource(b, tMs) {
    if (b.type === 'const') {
        return b.value;
    }
    if (b.type === 'step') {
        return tMs >= b.atMs ? b.to : b.from;
    }
    if (tMs <= b.atMs) {
        return b.from;
    }
    if (b.durMs === 0 || tMs >= b.atMs + b.durMs) {
        return b.to;
    }
    return addq(b.from, mulq(subq(b.to, b.from), ratioQ(tMs - b.atMs, b.durMs)));
}

/**
 * Evaluate one compiled block at step k.
 *
 * @param {object} b compiled block
 * @param {number} tMs current time in ms
 * @param {number} step step index k
 * @param {number} dtSecQ dt in seconds (Q16)
 * @param {Map<string, number>} vals node output map
 * @param {Map<string, string>} inputs map "id.port" -> source node id
 * @returns {number} Q16 output
 */
function evalBlock(b, tMs, step, dtSecQ, vals, inputs) {
    if (b.type === 'const' || b.type === 'step' || b.type === 'ramp') {
        return evalSource(b, tMs);
    }
    const readIn = (port = 1) => {
        const src = inputs.get(b.id + '.' + port);
        return src !== undefined ? vals.get(src) : 0;
    };
    if (b.type === 'sum') {
        let acc = 0;
        for (let p = 1; p <= b.signs.length; p++) {
            const v = readIn(p);
            acc = b.signs[p - 1] === '+' ? addq(acc, v) : subq(acc, v);
        }
        return acc;
    }
    const x = readIn(1);
    if (b.type === 'gain') {
        return mulq(x, b.k);
    }
    if (b.type === 'saturation') {
        return clampq(x, b.lo, b.hi);
    }
    if (b.type === 'relay') {
        if (x >= b.on) {
            b.state = b.high;
        } else if (x <= b.off) {
            b.state = b.low;
        }
        return b.state;
    }
    if (b.type === 'pid') {
        return evalPid(b, x, step, dtSecQ);
    }
    if (b.type === 'fuzzy') {
        const de = step > 0 ? divq(subq(x, b.prevE), dtSecQ) : 0;
        b.prevE = x;
        return evalFuzzyPoint(b.eMax, b.deMax, b.uMax, b.size, b.rules, x, de);
    }
    if (b.type === 'sensor') {
        const dir = x >= b.prevX ? 'up' : 'down';
        b.prevX = x;
        return evalSensor(b.raw, x, dir, Math.trunc(tMs / 10000));
    }
    return x;
}

/**
 * Compile plant state for Q16 Euler stepping.
 *
 * @param {object} plant model.plant
 * @param {number} dtMs step ms
 * @param {number} dtSecQ dt in seconds (Q16)
 * @returns {object}
 */
function compilePlant(plant, dtMs, dtSecQ) {
    const p = {
        type: plant.type,
        gain: parseQ(plant.gain),
        dtSecQ,
        x1: 0,
        x2: 0,
        alpha1: 0,
        alpha2: 0,
        delayLen: 0,
        delayBuf: [],
        delayHead: 0,
        loadAtMs: plant.load ? plant.load.atMs : null,
        loadVal: plant.load ? parseQ(plant.load.value) : 0,
        kv: plant.kv !== undefined ? parseQ(plant.kv) : 0,
        uMax: plant.uMax !== undefined ? parseQ(plant.uMax) : 0,
    };
    if (plant.type === 'first_order' || plant.type === 'first_order_dead'
        || plant.type === 'dc_speed' || plant.type === 'dc_position') {
        p.alpha1 = ratioQ(dtMs, plant.tauMs);
    }
    if (plant.type === 'first_order_dead') {
        p.delayLen = Math.trunc(plant.deadMs / dtMs);
        p.delayBuf = new Array(p.delayLen).fill(0);
    }
    if (plant.type === 'second_order') {
        p.alpha1 = ratioQ(dtMs, plant.tau1Ms);
        p.alpha2 = ratioQ(dtMs, plant.tau2Ms);
    }
    return p;
}

/**
 * Advance the plant by one explicit Euler step.
 *
 * @param {object} p compiled plant
 * @param {number} u input (Q16)
 * @param {number} tMs current time in ms
 */
function stepPlant(p, u, tMs) {
    let uEff = p.uMax > 0 ? clampq(u, -p.uMax, p.uMax) : u;
    const loadQ = p.loadAtMs !== null && tMs >= p.loadAtMs ? p.loadVal : 0;
    if (p.type === 'integrator') {
        p.x1 = addq(p.x1, mulq(subq(mulq(p.gain, uEff), loadQ), p.dtSecQ));
        return;
    }
    if (p.type === 'first_order' || p.type === 'dc_speed') {
        const dx = mulq(subq(subq(mulq(p.gain, uEff), loadQ), p.x1), p.alpha1);
        p.x1 = addq(p.x1, dx);
        return;
    }
    if (p.type === 'dc_position') {
        if (p.kv > 0) {
            uEff = subq(uEff, mulq(p.kv, p.x1));
            if (p.uMax > 0) {
                uEff = clampq(uEff, -p.uMax, p.uMax);
            }
        }
        const dx1 = mulq(subq(subq(mulq(p.gain, uEff), loadQ), p.x1), p.alpha1);
        const dx2 = mulq(p.x1, p.dtSecQ);
        p.x1 = addq(p.x1, dx1);
        p.x2 = addq(p.x2, dx2);
        return;
    }
    if (p.type === 'first_order_dead') {
        let uDel = uEff;
        if (p.delayLen > 0) {
            uDel = p.delayBuf[p.delayHead];
            p.delayBuf[p.delayHead] = uEff;
            p.delayHead = (p.delayHead + 1) % p.delayLen;
        }
        const dx = mulq(subq(subq(mulq(p.gain, uDel), loadQ), p.x1), p.alpha1);
        p.x1 = addq(p.x1, dx);
        return;
    }
    if (p.type === 'second_order') {
        const dx1 = mulq(subq(subq(mulq(p.gain, uEff), loadQ), p.x1), p.alpha1);
        const dx2 = mulq(subq(p.x1, p.x2), p.alpha2);
        p.x1 = addq(p.x1, dx1);
        p.x2 = addq(p.x2, dx2);
    }
}

/**
 * Compute settling time for a given relative percentage band (2% or 5%).
 *
 * @param {object[]} samples trace samples
 * @param {number} startIdx index of t0
 * @param {number} finalY final output (Q16)
 * @param {number} absDelta |finalY - y0| (Q16)
 * @param {number} pct band percent (2 or 5)
 * @param {number} dtMs step ms
 * @returns {(number|null)} settling time in ms from t0, or null
 */
function settlingTime(samples, startIdx, finalY, absDelta, pct, dtMs) {
    if (absDelta === 0) {
        return null;
    }
    const band = divq(mulq(absDelta, pct * ONE), 100 * ONE);
    let lastOut = -1;
    for (let i = startIdx; i < samples.length; i++) {
        if (Math.abs(subq(samples[i].y, finalY)) > band) {
            lastOut = i;
        }
    }
    if (lastOut === -1) {
        return 0;
    }
    if (lastOut === samples.length - 1) {
        return null;
    }
    return samples[lastOut].tMs - samples[startIdx].tMs + dtMs;
}

/**
 * Compute step-response metrics in Q16 / integer ms.
 *
 * @param {object} model valid model
 * @param {object[]} samples trace [{tMs, sp, y, u}]
 * @param {number} dtSecQ dt in seconds (Q16)
 * @returns {object} metrics
 */
function computeMetrics(model, samples, dtSecQ) {
    const dtMs = model.meta.dtMs;
    const stepBlock = model.blocks.find((b) => b.type === 'step');
    const t0 = stepBlock ? stepBlock.atMs : 0;
    const startIdx = Math.min(samples.length - 1, Math.trunc(t0 / dtMs));
    const y0 = samples[startIdx].y;
    const last = samples[samples.length - 1];
    const finalY = last.y;
    const spFinal = last.sp;
    const delta = subq(finalY, y0);
    const dir = delta !== 0 ? delta : subq(spFinal, y0);

    let peakY = y0;
    let peakTimeMs = samples[startIdx].tMs;
    let iae = 0;
    let maxAbsY = 0;
    let maxAbsU = 0;
    for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        maxAbsY = Math.max(maxAbsY, Math.abs(s.y));
        maxAbsU = Math.max(maxAbsU, Math.abs(s.u));
        if (i >= startIdx) {
            iae = addq(iae, mulq(Math.abs(subq(s.sp, s.y)), dtSecQ));
            const better = dir >= 0 ? s.y > peakY : s.y < peakY;
            if (better) {
                peakY = s.y;
                peakTimeMs = s.tMs;
            }
        }
    }

    const absDelta = Math.abs(delta);
    let overshootPct = 0;
    let riseTimeMs = null;
    if (absDelta > 0) {
        const excess = delta > 0 ? Math.max(0, subq(peakY, finalY)) : Math.max(0, subq(finalY, peakY));
        overshootPct = divq(mulq(excess, 100 * ONE), absDelta);
        const y10 = addq(y0, divq(mulq(delta, 10 * ONE), 100 * ONE));
        const y90 = addq(y0, divq(mulq(delta, 90 * ONE), 100 * ONE));
        let t10 = null;
        let t90 = null;
        for (let i = startIdx; i < samples.length; i++) {
            const y = samples[i].y;
            if (t10 === null && (delta > 0 ? y >= y10 : y <= y10)) {
                t10 = samples[i].tMs;
            }
            if (t10 !== null && t90 === null && (delta > 0 ? y >= y90 : y <= y90)) {
                t90 = samples[i].tMs;
                break;
            }
        }
        if (t10 !== null && t90 !== null) {
            riseTimeMs = t90 - t10;
        }
    }

    const tailStart = Math.trunc((samples.length - 1) * 4 / 5);
    let tailMin = samples[tailStart].y;
    let tailMax = tailMin;
    for (let i = tailStart + 1; i < samples.length; i++) {
        tailMin = Math.min(tailMin, samples[i].y);
        tailMax = Math.max(tailMax, samples[i].y);
    }

    return {
        t0Ms: samples[startIdx].tMs,
        y0,
        finalY,
        spFinal,
        peakY,
        peakTimeMs,
        overshootPct,
        riseTimeMs,
        settling2Ms: settlingTime(samples, startIdx, finalY, absDelta, 2, dtMs),
        settling5Ms: settlingTime(samples, startIdx, finalY, absDelta, 5, dtMs),
        steadyStateError: Math.abs(subq(spFinal, finalY)),
        iae,
        maxAbsY,
        maxAbsU,
        tailBand: subq(tailMax, tailMin),
        saturated: maxAbsY >= SAT,
    };
}

/**
 * Quantize a Q16 value through an N-bit uniform A/D converter on [loQ, hiQ].
 *
 * @param {number} val Q16 input
 * @param {number} bits ADC resolution (2..16, 0 = disabled)
 * @param {number} loQ range min (Q16)
 * @param {number} hiQ range max (Q16)
 * @returns {number} quantized Q16 value
 */
function quantizeAdc(val, bits, loQ, hiQ) {
    if (bits <= 0) {
        return val;
    }
    const levels = (2 ** bits) - 1;
    const clamped = clampq(val, loQ, hiQ);
    const stepQ = divq(subq(hiQ, loQ), levels * ONE);
    if (stepQ <= 0) {
        return clamped;
    }
    const offset = subq(clamped, loQ);
    const qIdx = Math.min(levels, Math.max(0, Math.trunc((offset + Math.trunc(stepQ / 2)) / stepQ)));
    return addq(loQ, mulq(qIdx * ONE, stepQ));
}

/**
 * Run a deterministic Q16 simulation of a valid controllab-v1 model.
 *
 * @param {object} model valid controllab-v1 model
 * @returns {{samples: Array<{tMs: number, sp: number, y: number, u: number}>, metrics: object}}
 */
export function simulate(model) {
    const dtMs = model.meta.dtMs;
    const steps = Math.trunc(model.meta.durationMs / dtMs);
    const dtSecQ = ratioQ(dtMs, 1000);
    const dig = model.meta.digital || null;
    const sampleMs = dig ? dig.sampleMs : dtMs;
    const dtCtrlQ = ratioQ(sampleMs, 1000);
    const adcBits = dig && dig.adcBits ? dig.adcBits : 0;
    const adcMin = dig && dig.adcMin !== undefined ? parseQ(dig.adcMin) : parseQ('0');
    const adcMax = dig && dig.adcMax !== undefined ? parseQ(dig.adcMax) : parseQ('100');

    const order = topoOrder(model);
    const compiled = new Map(model.blocks.map((b) => [b.id, compileBlock(b, dtCtrlQ)]));
    const inputs = new Map();
    for (const link of model.links) {
        const fromId = endpoint(link[0]).id;
        const toEp = endpoint(link[1]);
        inputs.set(toEp.id + '.' + Math.max(toEp.port, 1), fromId);
    }
    const plant = compilePlant(model.plant, dtMs, dtSecQ);
    const plantInSrc = inputs.get(PLANT_ID + '.1');
    const spBlock = model.blocks.find((b) => BLOCKS[b.type].source);
    const spId = spBlock ? spBlock.id : null;

    const samples = [];
    const vals = new Map();
    let heldU = 0;
    let heldSp = 0;
    let ctrlStep = 0;
    for (let k = 0; k <= steps; k++) {
        const tMs = k * dtMs;
        const y = plant.type === 'second_order' || plant.type === 'dc_position' ? plant.x2 : plant.x1;
        if (tMs % sampleMs === 0) {
            vals.set(PLANT_ID, quantizeAdc(y, adcBits, adcMin, adcMax));
            for (const id of order) {
                vals.set(id, evalBlock(compiled.get(id), tMs, ctrlStep, dtCtrlQ, vals, inputs));
            }
            heldU = plantInSrc !== undefined ? vals.get(plantInSrc) : 0;
            heldSp = spId !== null ? vals.get(spId) : 0;
            ctrlStep++;
        }
        samples.push({tMs, sp: heldSp, y, u: heldU});
        if (k < steps) {
            stepPlant(plant, heldU, tMs);
        }
    }
    return {samples, metrics: computeMetrics(model, samples, dtSecQ)};
}

/**
 * Downsample a trace for SVG plotting while always preserving the first and last points.
 *
 * @param {object[]} samples full trace
 * @param {number} [maxPoints=300] maximum points to return
 * @returns {object[]}
 */
export function downsample(samples, maxPoints = 300) {
    if (samples.length <= maxPoints) {
        return samples;
    }
    const out = [];
    const stride = (samples.length - 1) / (maxPoints - 1);
    for (let i = 0; i < maxPoints - 1; i++) {
        out.push(samples[Math.round(i * stride)]);
    }
    out.push(samples[samples.length - 1]);
    return out;
}
