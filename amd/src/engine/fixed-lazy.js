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

/**
 * Fixed-point arithmetic of ControlLab: Q16 integers (value * 65536) in the range of a signed 32-bit integer.
 *
 * Every number of a simulation goes through these helpers, so the JavaScript and the PHP engine give the same bits.
 * Products are computed with BigInt and truncated toward zero; results outside the range saturate. The PHP twin is
 * qtype_controllab\local\fixed and both run the cases of tests/golden/fixed-cases.json.
 *
 * @module     filter_controllab/engine/fixed-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

export const ONE = 65536;
export const SAT = 2147483647;

const BIG_ONE = 65536n;

/**
 * Saturate an integer to the Q16 range.
 *
 * @param {number} value integer
 * @returns {number}
 */
export function sat(value) {
    if (value > SAT) {
        return SAT;
    }
    return value < -SAT ? -SAT : value;
}

/**
 * Saturate a BigInt to the Q16 range and return a Number.
 *
 * @param {bigint} value integer
 * @returns {number}
 */
function satBig(value) {
    if (value > BigInt(SAT)) {
        return SAT;
    }
    return value < -BigInt(SAT) ? -SAT : Number(value);
}

/**
 * Parse a decimal string such as "-1.5" into Q16: at most 5 integer and 6 fraction digits, truncated toward zero.
 *
 * @param {*} text decimal text
 * @returns {(number|null)} the Q16 value or null when the text is not a number in range
 */
export function parseQ(text) {
    const match = typeof text === 'string' ? /^(-?)(\d{1,5})(?:\.(\d{1,6}))?$/.exec(text) : null;
    if (!match) {
        return null;
    }
    let value = BigInt(match[2]) * BIG_ONE;
    if (match[3] !== undefined) {
        value += (BigInt(match[3]) * BIG_ONE) / (10n ** BigInt(match[3].length));
    }
    if (value > BigInt(SAT)) {
        return null;
    }
    const number = Number(value);
    return match[1] === '-' && number !== 0 ? -number : number;
}

/**
 * Format a Q16 value as decimal text, rounded half away from zero to the given digits.
 *
 * @param {number} q Q16 value
 * @param {number} [digits] fraction digits, 0 to 6
 * @returns {string}
 */
export function formatQ(q, digits = 3) {
    const abs = BigInt(Math.abs(q));
    const scale = 10n ** BigInt(digits);
    const n = (abs * scale + BIG_ONE / 2n) / BIG_ONE;
    const whole = n / scale;
    const frac = (n % scale).toString().padStart(digits, '0');
    const sign = q < 0 && n !== 0n ? '-' : '';
    return sign + whole.toString() + (digits > 0 ? '.' + frac : '');
}

/**
 * Sum, saturated.
 *
 * @param {number} a Q16
 * @param {number} b Q16
 * @returns {number}
 */
export function addq(a, b) {
    return sat(a + b);
}

/**
 * Difference, saturated.
 *
 * @param {number} a Q16
 * @param {number} b Q16
 * @returns {number}
 */
export function subq(a, b) {
    return sat(a - b);
}

/**
 * Product a * b, truncated toward zero, saturated.
 *
 * @param {number} a Q16
 * @param {number} b Q16
 * @returns {number}
 */
export function mulq(a, b) {
    return satBig((BigInt(a) * BigInt(b)) / BIG_ONE);
}

/**
 * Quotient a / b, truncated toward zero, saturated. Throws RangeError when b is zero.
 *
 * @param {number} a Q16
 * @param {number} b Q16
 * @returns {number}
 */
export function divq(a, b) {
    if (b === 0) {
        throw new RangeError('division by zero');
    }
    return satBig((BigInt(a) * BIG_ONE) / BigInt(b));
}

/**
 * Exact ratio num / den as Q16, truncated toward zero, saturated.
 *
 * @param {number} num integer numerator
 * @param {number} den non-zero integer denominator
 * @returns {number}
 */
export function ratioQ(num, den) {
    if (den === 0) {
        throw new RangeError('division by zero');
    }
    return satBig((BigInt(num) * BIG_ONE) / BigInt(den));
}

/**
 * Limit a value to [lo, hi].
 *
 * @param {number} value Q16
 * @param {number} lo Q16
 * @param {number} hi Q16
 * @returns {number}
 */
export function clampq(value, lo, hi) {
    if (value < lo) {
        return lo;
    }
    return value > hi ? hi : value;
}
