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
 * Node unit tests for the Q16 arithmetic. The expected values are worked out by hand.
 *
 * @module     filter_controllab/tests/fixed.test
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {ONE, SAT, parseQ, formatQ, addq, subq, mulq, divq, clampq, sat} from '../../amd/src/engine/fixed-lazy.js';

test('parseQ reads decimal text and truncates toward zero', () => {
    assert.equal(parseQ('1'), ONE);
    assert.equal(parseQ('-1'), -ONE);
    assert.equal(parseQ('1.5'), 98304);
    assert.equal(parseQ('-1.5'), -98304);
    assert.equal(parseQ('0.5'), 32768);
    assert.equal(parseQ('0.000001'), 0);
    assert.equal(parseQ('0.000015'), 0);
    assert.equal(parseQ('0.00002'), 1);
    assert.equal(parseQ('-0'), 0);
    assert.equal(parseQ('32767.999999'), SAT);
});

test('parseQ rejects everything that is not a number in range', () => {
    ['32768', '99999', '1.2345678', '1e3', '', '+1', '.5', '5.', 'abc', ' 1', '1 '].forEach((text) => {
        assert.equal(parseQ(text), null, JSON.stringify(text));
    });
    assert.equal(parseQ(1.5), null);
    assert.equal(parseQ(null), null);
});

test('formatQ rounds half away from zero', () => {
    assert.equal(formatQ(98304, 1), '1.5');
    assert.equal(formatQ(-98304, 3), '-1.500');
    assert.equal(formatQ(ONE, 0), '1');
    assert.equal(formatQ(32768, 0), '1');
    assert.equal(formatQ(-32768, 0), '-1');
    assert.equal(formatQ(1, 3), '0.000');
    assert.equal(formatQ(-1, 3), '0.000');
    assert.equal(formatQ(21845, 4), '0.3333');
});

test('add, subtract and sat saturate at the Q16 range', () => {
    assert.equal(addq(SAT, 1), SAT);
    assert.equal(subq(-SAT, 1), -SAT);
    assert.equal(addq(ONE, ONE), 2 * ONE);
    assert.equal(sat(2 ** 40), SAT);
    assert.equal(sat(-(2 ** 40)), -SAT);
});

test('mulq truncates toward zero and saturates', () => {
    assert.equal(mulq(98304, 2 * ONE), 3 * ONE);
    assert.equal(mulq(-98304, 2 * ONE), -3 * ONE);
    assert.equal(mulq(1, 32768), 0);
    assert.equal(mulq(-1, 32768), 0);
    assert.equal(mulq(3, 32768), 1);
    assert.equal(mulq(-3, 32768), -1);
    assert.equal(mulq(30000 * ONE, 30000 * ONE), SAT);
    assert.equal(mulq(-30000 * ONE, 30000 * ONE), -SAT);
    assert.equal(mulq(SAT, SAT), SAT);
});

test('divq truncates toward zero, saturates and refuses to divide by zero', () => {
    assert.equal(divq(ONE, 3 * ONE), 21845);
    assert.equal(divq(-ONE, 3 * ONE), -21845);
    assert.equal(divq(3 * ONE, 2 * ONE), 98304);
    assert.equal(divq(30000 * ONE, 1), SAT);
    assert.throws(() => divq(ONE, 0), RangeError);
});

test('clampq limits to a closed interval', () => {
    assert.equal(clampq(5, 0, 3), 3);
    assert.equal(clampq(-5, 0, 3), 0);
    assert.equal(clampq(2, 0, 3), 2);
});
