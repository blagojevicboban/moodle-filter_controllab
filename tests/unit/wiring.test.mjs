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
 * Node unit tests for the measuring-chain wiring validator (wiringcheck.js).
 *
 * @module     filter_controllab/tests/wiring.test
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {checkWiring} from '../../amd/src/engine/wiringcheck-lazy.js';

test('valid 4-20 mA loop passes with zero issues', () => {
    const r = checkWiring({
        standard: '4-20mA',
        supplyV: 24,
        selectedRange: '4-20mA',
        connections: [['psu.+', 'tx.+'], ['tx.-', 'ctrl.in+'], ['ctrl.in-', 'psu.-']],
    });
    assert.equal(r.ok, true);
    assert.deepEqual(r.issues, []);
});

test('valid 0-10 V chain with amplifier passes with zero issues', () => {
    const r = checkWiring({
        standard: '0-10V',
        supplyV: 24,
        selectedRange: '0-10V',
        connections: [
            ['psu.+', 'tx.+'], ['psu.-', 'tx.-'], ['tx.out', 'amp.in+'],
            ['amp.in-', 'psu.-'], ['amp.out+', 'ctrl.in+'], ['amp.out-', 'ctrl.in-'],
        ],
    });
    assert.equal(r.ok, true);
    assert.deepEqual(r.issues, []);
});

test('detects short circuit, reversed polarity, range mismatch and open loop', () => {
    const bad = checkWiring({
        standard: '4-20mA',
        supplyV: 24,
        selectedRange: '0-10V',
        connections: [['psu.+', 'psu.-'], ['psu.+', 'tx.-']],
    });
    assert.equal(bad.ok, false);
    assert.ok(bad.issues.includes('short_circuit'));
    assert.ok(bad.issues.includes('reversed_polarity'));
    assert.ok(bad.issues.includes('range_mismatch'));
    assert.ok(bad.issues.includes('missing_power'));
    assert.ok(bad.issues.includes('open_loop'));
});
