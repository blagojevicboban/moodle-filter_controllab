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
 * The golden files are current and agree with an independent reference for the arithmetic. The PHP engine of
 * qtype_controllab reads the same files (tests/fixtures), so a change here must be copied there.
 *
 * @module     filter_controllab/tests/golden.test
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {fixedCases, modelCases} from '../golden/make-cases.mjs';
import {SAT} from '../../amd/src/engine/fixed-lazy.js';

const read = (name) => JSON.parse(fs.readFileSync(fileURLToPath(new URL('../golden/' + name, import.meta.url)), 'utf8'));
const clip = (n) => (n > BigInt(SAT) ? SAT : (n < -BigInt(SAT) ? -SAT : Number(n)));
const trunc = (num, den) => {
    const sign = (num < 0n) !== (den < 0n) ? -1n : 1n;
    const abs = (x) => (x < 0n ? -x : x);
    return sign * (abs(num) / abs(den));
};

test('fixed-cases.json is current', () => {
    assert.deepEqual(read('fixed-cases.json'), JSON.parse(JSON.stringify(fixedCases())));
});

test('model-cases.json is current', () => {
    assert.deepEqual(read('model-cases.json'), JSON.parse(JSON.stringify(modelCases())));
});

test('multiplication and division agree with a separate reference', () => {
    const cases = read('fixed-cases.json');
    assert.ok(cases.mul.length > 100);
    for (const [a, b, out] of cases.mul) {
        assert.equal(out, clip(trunc(BigInt(a) * BigInt(b), 65536n)), a + ' * ' + b);
    }
    for (const [a, b, out] of cases.div) {
        assert.equal(out, b === 0 ? null : clip(trunc(BigInt(a) * 65536n, BigInt(b))), a + ' / ' + b);
    }
});

test('the model cases cover valid and invalid models', () => {
    const cases = read('model-cases.json');
    assert.ok(cases.filter((c) => c.error === null).length >= 4);
    assert.ok(cases.filter((c) => c.error !== null).length >= 30);
});
