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
 * Node unit tests for the Q16 simulation engine (sim.js) and oscilloscope geometry (scope.js).
 *
 * @module     filter_controllab/tests/sim.test
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {ONE, parseQ} from '../../amd/src/engine/fixed-lazy.js';
import {downsample, simulate} from '../../amd/src/engine/sim-lazy.js';
import {identifyFirstOrder} from '../../amd/src/ui/ident-lazy.js';
import {findPreset, PRESETS} from '../../amd/src/ui/presets-lazy.js';
import {buildScopeGeometry} from '../../amd/src/ui/scope-lazy.js';
import {simCases} from '../golden/make-cases.mjs';

test('first-order open-loop step response approaches gain * step with zero overshoot', () => {
    const res = simulate(findPreset('p01_open_loop').program);
    assert.equal(res.samples.length, 3001);
    assert.equal(res.metrics.overshootPct, 0);
    // Gain = 2, step = 1 -> finalY ~ 2.0 (within 2%).
    assert.ok(Math.abs(res.metrics.finalY - 2 * ONE) < parseQ('0.05'));
    assert.ok(res.metrics.riseTimeMs > 5000 && res.metrics.riseTimeMs < 15000);
});

test('PID controller with integral action eliminates steady-state error compared to P-only', () => {
    const pOnly = simulate(findPreset('p02_closed_p').program);
    const pid = simulate(findPreset('p03_boiler_pid').program);
    assert.ok(pOnly.metrics.steadyStateError > parseQ('10'));
    assert.ok(pid.metrics.steadyStateError < parseQ('1'));
});

test('every built-in preset simulates cleanly and produces valid oscilloscope geometry', () => {
    for (const preset of PRESETS) {
        const res = simulate(preset.program);
        assert.ok(res.samples.length > 1, preset.id);
        const geo = buildScopeGeometry(res.samples, res.metrics, true);
        assert.ok(geo.spLine.length > 0 && geo.yLine.length > 0, preset.id);
        assert.equal(geo.xTicks.length, 5);
        assert.equal(geo.yTicks.length, 5);
    }
});

test('downsample preserves first and last sample and respects maxPoints', () => {
    const samples = Array.from({length: 1000}, (_, i) => ({tMs: i * 10, sp: 0, y: i, u: 0}));
    const ds = downsample(samples, 50);
    assert.equal(ds.length, 50);
    assert.deepEqual(ds[0], samples[0]);
    assert.deepEqual(ds[ds.length - 1], samples[samples.length - 1]);
});

test('sim-cases.json is current', () => {
    const saved = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../golden/sim-cases.json', import.meta.url)), 'utf8'));
    assert.deepEqual(saved, simCases());
});


test('identifyFirstOrder estimates K, tau and dead time from a first_order_dead step response', () => {
    const model = {
        schema: 'controllab-v1',
        meta: {dtMs: 10, durationMs: 20000},
        plant: {type: 'first_order_dead', gain: '2', tauMs: 2000, deadMs: 500},
        blocks: [{id: 'sp', type: 'step', from: '0', to: '10', atMs: 1000}],
        links: [['sp', 'plant']],
    };
    const res = simulate(model);
    const id = identifyFirstOrder(res.samples, model.blocks[0]);
    assert.ok(id);
    assert.ok(Math.abs(id.gain - 2) < 0.05, `gain=${id.gain}`);
    assert.ok(Math.abs(id.deadMs - 500) <= 100, `deadMs=${id.deadMs}`);
    assert.ok(Math.abs(id.tauMs - 2000) <= 150, `tauMs=${id.tauMs}`);
});
