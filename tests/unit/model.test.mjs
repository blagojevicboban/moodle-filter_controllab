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
 * Node unit tests for the controllab-v1 model and the built-in presets.
 *
 * @module     filter_controllab/tests/model.test
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {validate, describe, endpoint} from '../../amd/src/engine/model-lazy.js';
import {PRESETS} from '../../amd/src/ui/presets-lazy.js';
import {STR} from '../../amd/src/ui/strings-lazy.js';

const copy = (value) => JSON.parse(JSON.stringify(value));
const base = () => copy(PRESETS.find((p) => p.id === 'p02_closed_p').program);

test('every preset is valid and has a title and a group string', () => {
    assert.ok(PRESETS.length >= 4);
    for (const preset of PRESETS) {
        assert.equal(validate(preset.program), null, preset.id);
        assert.ok(STR['preset_' + preset.id], preset.id);
        assert.ok(STR['presetgroup_' + preset.group], preset.group);
    }
});

test('every block type used by a preset has a string', () => {
    for (const preset of PRESETS) {
        assert.ok(STR.block_plant);
        for (const block of preset.program.blocks) {
            assert.ok(STR['block_' + block.type], block.type);
        }
    }
});

test('validate rejects a wrong schema or structure', () => {
    assert.equal(validate(null), 'schema');
    assert.equal(validate({schema: 'x'}), 'schema');
    assert.equal(validate({schema: 'controllab-v1'}), 'structure');
});

test('validate checks the meta and the plant', () => {
    const cases = [
        [(m) => (m.meta.dtMs = 0), 'meta dtMs'],
        [(m) => (m.meta.durationMs = 5), 'meta durationMs'],
        [(m) => (m.plant.type = 'foo'), 'plant type'],
        [(m) => (m.plant.gain = '1,5'), 'plant gain'],
        [(m) => (m.plant.tauMs = 40), 'plant tauMs'],
    ];
    for (const [change, expected] of cases) {
        const m = base();
        change(m);
        assert.equal(validate(m), expected);
    }
    const dead = copy(PRESETS.find((p) => p.id === 'p03_boiler_pid').program);
    dead.plant.deadMs = 15;
    assert.equal(validate(dead), 'plant deadMs');
});

test('validate checks blocks and links', () => {
    const cases = [
        [(m) => (m.blocks[1].id = 'sp'), 'block 2'],
        [(m) => (m.blocks[1].id = 'plant'), 'block 2'],
        [(m) => (m.blocks[1].type = 'foo'), 'block sum type'],
        [(m) => (m.blocks[2].kp = 'x'), 'block reg kp'],
        [(m) => (m.blocks[1].signs = '+'), 'block sum signs'],
        [(m) => (m.links[0] = ['nobody', 'sum.1']), 'link 1'],
        [(m) => (m.links[2] = ['sum', 'sp']), 'link 3 target'],
        [(m) => (m.links[1] = ['pv', 'sum.1']), 'link 2 duplicate input'],
        [(m) => (m.links[1] = ['pv', 'sum.3']), 'link 2 target'],
        [(m) => (m.links[1] = ['pv', 'sum']), 'link 2 target'],
    ];
    for (const [change, expected] of cases) {
        const m = base();
        change(m);
        assert.equal(validate(m), expected);
    }
});

test('a loop is allowed only through the plant', () => {
    const m = base();
    assert.equal(validate(m), null);
    m.links = [['sp', 'sum.1'], ['sum', 'reg'], ['reg', 'sum.2']];
    assert.equal(validate(m), 'algebraic loop');
});

test('endpoint splits id and port', () => {
    assert.deepEqual(endpoint('sum.2'), {id: 'sum', port: 2});
    assert.deepEqual(endpoint('plant'), {id: 'plant', port: 0});
    assert.equal(endpoint('sum.9'), null);
    assert.equal(endpoint(3), null);
});

test('describe lists every block and the plant', () => {
    const rows = describe(base());
    assert.equal(rows.length, 5);
    assert.equal(rows[0].id, 'sp');
    assert.equal(rows[4].id, 'plant');
    assert.match(rows[4].params, /gain=1.5, tauMs=8000 \(first_order\)/);
});

test('describe writes the load disturbance as plain values', () => {
    const program = copy(PRESETS.find((p) => p.id === 'p21_boiler_temp').program);
    const plant = describe(program).find((row) => row.id === 'plant');
    assert.match(plant.params, /load\.atMs=30000, load\.value=15/);
    for (const preset of PRESETS) {
        for (const row of describe(preset.program)) {
            assert.ok(!row.params.includes('[object'), preset.id + ' ' + row.id);
        }
    }
});
