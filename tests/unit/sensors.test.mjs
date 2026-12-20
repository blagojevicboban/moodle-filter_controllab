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
 * Node unit tests for measuring transducers, hysteresis, faults and sensor-cases.json parity.
 *
 * @module     filter_controllab/tests/sensors.test
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {formatQ, parseQ} from '../../amd/src/engine/fixed-lazy.js';
import {evalIdeal, evalSensor, SENSOR_CATALOG} from '../../amd/src/engine/sensors-lazy.js';
import {sensorCases} from '../golden/make-cases.mjs';

test('Pt100, NTC, pressure and flow transducers match physical characteristics', () => {
    assert.equal(formatQ(evalIdeal('pt100', parseQ('0')), 1), '100.0');
    assert.equal(formatQ(evalIdeal('pt100', parseQ('100')), 1), '138.5');
    assert.equal(formatQ(evalIdeal('ntc', parseQ('25')), 2), '10.00');
    assert.ok(evalIdeal('ntc', parseQ('0')) > evalIdeal('ntc', parseQ('100')));
    assert.equal(formatQ(evalIdeal('pressure', parseQ('0')), 1), '4.0');
    assert.equal(formatQ(evalIdeal('pressure', parseQ('10')), 1), '20.0');
    assert.equal(formatQ(evalIdeal('flow', parseQ('50')), 1), '8.0');
});

test('hysteresis separates rising and falling readings by the configured band', () => {
    const s = {id: 'pv', type: 'sensor', kind: 'pressure', hysteresis: '0.8'};
    const up = evalSensor(s, parseQ('5'), 'up', 0);
    const down = evalSensor(s, parseQ('5'), 'down', 0);
    assert.equal(formatQ(down - up, 1), '0.8');
});

test('fault injection supports offset, drift, stuck and open circuit', () => {
    assert.equal(evalSensor({kind: 'pressure', fault: {type: 'open'}}, parseQ('5')), 0);
    assert.equal(formatQ(evalSensor({kind: 'pressure', fault: {type: 'stuck', value: '12'}}, parseQ('9')), 1), '12.0');
    const base = evalSensor({kind: 'pt100'}, parseQ('100'));
    const off = evalSensor({kind: 'pt100', fault: {type: 'offset', value: '5'}}, parseQ('100'));
    assert.equal(formatQ(off - base, 1), '5.0');
    const d0 = evalSensor({kind: 'pt100', fault: {type: 'drift', value: '1'}}, parseQ('100'), 'up', 0);
    const d3 = evalSensor({kind: 'pt100', fault: {type: 'drift', value: '1'}}, parseQ('100'), 'up', 3);
    assert.equal(formatQ(d3 - d0, 1), '3.0');
    assert.equal(Object.keys(SENSOR_CATALOG).length, 10);
});

test('sensor-cases.json is current', () => {
    const saved = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../golden/sensor-cases.json', import.meta.url)), 'utf8'));
    assert.deepEqual(saved, sensorCases());
});
