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
 * Q16 measuring transducer models and fault injection for ControlLab.
 *
 * Covers the 10 transducers of the curriculum (linear, Pt100, NTC, type-K thermocouple, potentiometer, encoder,
 * tachogenerator, pressure, level, flow) plus offset, hysteresis, drift and faults (offset, drift, stuck, open).
 * The PHP twin is qtype_controllab\local\sensors; both produce bit-identical Q16 values.
 *
 * @module     filter_controllab/engine/sensors-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {addq, clampq, divq, mulq, ONE, parseQ, subq} from './fixed-lazy';

export const FAULT_TYPES = ['none', 'offset', 'drift', 'stuck', 'open'];

/**
 * Transducer catalog metadata (physical ranges and units, all numbers as Q16 decimal strings).
 */
export const SENSOR_CATALOG = {
    linear: {min: '0', max: '100', inUnit: '%', outUnit: '%', linear: true},
    pt100: {min: '-50', max: '300', inUnit: '°C', outUnit: 'Ω', linear: true},
    ntc: {min: '0', max: '100', inUnit: '°C', outUnit: 'kΩ', linear: false},
    thermocouple: {min: '0', max: '800', inUnit: '°C', outUnit: 'mV', linear: true},
    potentiometer: {min: '0', max: '270', inUnit: '°', outUnit: 'V', linear: true},
    encoder: {min: '0', max: '360', inUnit: '°', outUnit: 'imp', linear: true},
    tachogenerator: {min: '0', max: '3000', inUnit: 'rpm', outUnit: 'V', linear: true},
    pressure: {min: '0', max: '10', inUnit: 'bar', outUnit: 'mA', linear: true},
    level: {min: '0', max: '5', inUnit: 'm', outUnit: 'mA', linear: true},
    flow: {min: '0', max: '100', inUnit: 'L/min', outUnit: 'mA', linear: false},
};

const NTC_TABLE = [
    ['0', '32.65'], ['10', '19.90'], ['20', '12.49'], ['25', '10.00'],
    ['30', '8.057'], ['40', '5.327'], ['50', '3.603'], ['60', '2.488'],
    ['70', '1.752'], ['80', '1.255'], ['90', '0.916'], ['100', '0.680'],
].map(([x, y]) => [parseQ(x), parseQ(y)]);

const TC_TABLE = [
    ['0', '0'], ['100', '4.096'], ['200', '8.138'], ['300', '12.209'],
    ['400', '16.397'], ['500', '20.644'], ['600', '24.905'], ['700', '29.129'], ['800', '33.275'],
].map(([x, y]) => [parseQ(x), parseQ(y)]);

/**
 * Piecewise-linear interpolation over a sorted Q16 lookup table (clamped at ends).
 *
 * @param {Array<number[]>} table [[xQ, yQ], ...]
 * @param {number} xQ input Q16
 * @returns {number} output Q16
 */
function interpTable(table, xQ) {
    if (xQ <= table[0][0]) {
        return table[0][1];
    }
    const last = table[table.length - 1];
    if (xQ >= last[0]) {
        return last[1];
    }
    for (let i = 1; i < table.length; i++) {
        const [x0, y0] = table[i - 1];
        const [x1, y1] = table[i];
        if (xQ <= x1) {
            const frac = divq(subq(xQ, x0), subq(x1, x0));
            return addq(y0, mulq(subq(y1, y0), frac));
        }
    }
    return last[1];
}

/**
 * Ideal Q16 static characteristic of a transducer kind (before offset, hysteresis, drift and faults).
 *
 * @param {string} kind sensor kind
 * @param {number} xQ physical input value in Q16
 * @returns {number} ideal output value in Q16
 */
export function evalIdeal(kind, xQ) {
    const spec = SENSOR_CATALOG[kind] || SENSOR_CATALOG.linear;
    const minQ = parseQ(spec.min);
    const maxQ = parseQ(spec.max);
    if (kind === 'linear') {
        return xQ;
    }
    const cx = clampq(xQ, minQ, maxQ);
    if (kind === 'pt100') {
        return addq(parseQ('100'), mulq(cx, parseQ('0.385')));
    }
    if (kind === 'ntc') {
        return interpTable(NTC_TABLE, cx);
    }
    if (kind === 'thermocouple') {
        return interpTable(TC_TABLE, cx);
    }
    if (kind === 'potentiometer') {
        return divq(mulq(cx, parseQ('10')), parseQ('270'));
    }
    if (kind === 'encoder') {
        // 5-degree quantization step (72 pulses per revolution).
        const stepQ = parseQ('5');
        const pulses = Math.trunc(cx / stepQ);
        return pulses * ONE;
    }
    if (kind === 'tachogenerator') {
        return mulq(cx, parseQ('0.005'));
    }
    if (kind === 'pressure') {
        return addq(parseQ('4'), mulq(cx, parseQ('1.6')));
    }
    if (kind === 'level') {
        return addq(parseQ('4'), mulq(cx, parseQ('3.2')));
    }
    if (kind === 'flow') {
        // Quadratic differential-pressure characteristic: 4 + 16 * (q / 100)^2.
        const norm = divq(cx, parseQ('100'));
        return addq(parseQ('4'), mulq(parseQ('16'), mulq(norm, norm)));
    }
    return xQ;
}

/**
 * Evaluate a sensor block at physical input xQ with direction ('up' or 'down') and elapsed time/reading index.
 *
 * @param {object} sensor sensor block ({kind, offset, hysteresis, drift, fault})
 * @param {number} xQ input value in Q16
 * @param {string} [dir='up'] 'up' (rising) or 'down' (falling)
 * @param {number} [stepIndex=0] non-negative integer step/reading index for drift
 * @returns {number} output value in Q16
 */
export function evalSensor(sensor, xQ, dir = 'up', stepIndex = 0) {
    const kind = sensor.kind || 'linear';
    const fault = sensor.fault && typeof sensor.fault === 'object' ? sensor.fault : null;
    const ftype = fault && fault.type ? fault.type : 'none';
    if (ftype === 'open') {
        return 0;
    }
    if (ftype === 'stuck') {
        return fault.value !== undefined ? parseQ(fault.value) : 0;
    }
    let y = evalIdeal(kind, xQ);
    if (sensor.offset !== undefined) {
        y = addq(y, parseQ(sensor.offset));
    }
    if (sensor.hysteresis !== undefined) {
        const half = Math.trunc(parseQ(sensor.hysteresis) / 2);
        y = dir === 'down' ? addq(y, half) : subq(y, half);
    }
    if (sensor.drift !== undefined && stepIndex > 0) {
        y = addq(y, mulq(parseQ(sensor.drift), stepIndex * ONE));
    }
    if (ftype === 'offset') {
        const shift = fault.value !== undefined ? parseQ(fault.value) : parseQ('5');
        y = addq(y, shift);
    } else if (ftype === 'drift' && stepIndex > 0) {
        const rate = fault.value !== undefined ? parseQ(fault.value) : parseQ('0.5');
        y = addq(y, mulq(rate, stepIndex * ONE));
    }
    return y;
}
