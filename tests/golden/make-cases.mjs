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
 * Writes the golden cases that both engines must reproduce: Q16 arithmetic (fixed-cases.json) and model validation
 * (model-cases.json). Run from the plugin root: node --import ./tests/register.mjs tests/golden/make-cases.mjs
 * The files are copied to qtype_controllab/tests/fixtures when that repository sits next to this one.
 *
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseQ, formatQ, mulq, divq, SAT} from '../../amd/src/engine/fixed.js';
import {validate} from '../../amd/src/engine/model.js';
import {PRESETS} from '../../amd/src/ui/presets.js';

const here = path.dirname(fileURLToPath(import.meta.url));

/**
 * Deterministic pseudo-random integers (an LCG), so the files are the same on every machine.
 *
 * @param {number} seed start value
 * @returns {Function} next() gives an integer in [0, 2^31)
 */
function lcg(seed) {
    let state = seed;
    return () => {
        state = (state * 1103515245 + 12345) % 2147483648;
        return state;
    };
}

/**
 * Build the fixed-point cases.
 *
 * @returns {object}
 */
export function fixedCases() {
    const parse = ['0', '1', '-1', '1.5', '-1.5', '0.5', '0.000001', '0.000015', '-0', '12.345678', '32767.999999', '32767',
        '-32767.999999', '32768', '99999', '1.2345678', '1e3', '', '+1', '.5', '5.', 'abc', '1.', '00001.5']
        .map((text) => [text, parseQ(text)]);
    const edges = [0, 1, -1, 65536, -65536, 98304, 32768, -32768, 21845, 2147483647, -2147483647, 1000000000];
    const next = lcg(20261209);
    const values = edges.slice();
    for (let i = 0; i < 60; i++) {
        const v = next();
        values.push(i % 2 === 0 ? v : -v);
        values.push((next() % 400000) - 200000);
    }
    const mul = [];
    const div = [];
    const format = [];
    values.forEach((a, i) => {
        const b = values[(i * 7 + 3) % values.length];
        mul.push([a, b, mulq(a, b)]);
        div.push([a, b, b === 0 ? null : divq(a, b)]);
        format.push([a, i % 7, formatQ(a, i % 7)]);
    });
    return {parse, mul, div, format, sat: SAT};
}

/**
 * Build the model validation cases: every preset, and one broken copy per rule.
 *
 * @returns {object[]}
 */
export function modelCases() {
    const base = () => JSON.parse(JSON.stringify(PRESETS.find((p) => p.id === 'p03_boiler_pid').program));
    const cases = PRESETS.map((preset) => preset.program);
    const edit = (fn) => {
        const model = base();
        fn(model);
        cases.push(model);
    };
    cases.push(null, {schema: 'x'}, {schema: 'controllab-v1'});
    edit((m) => delete m.blocks);
    edit((m) => delete m.links);
    edit((m) => delete m.meta);
    edit((m) => {
        m.meta.dtMs = 0;
    });
    edit((m) => {
        m.meta.dtMs = 101;
    });
    edit((m) => {
        m.meta.durationMs = 5;
    });
    edit((m) => {
        m.plant.type = 'foo';
    });
    edit((m) => {
        m.plant.gain = '1,5';
    });
    edit((m) => {
        m.plant.tauMs = 40;
    });
    edit((m) => {
        m.plant.deadMs = 15;
    });
    edit((m) => {
        m.plant.deadMs = -10;
    });
    edit((m) => {
        m.blocks[1].id = 'sp';
    });
    edit((m) => {
        m.blocks[1].id = 'plant';
    });
    edit((m) => {
        m.blocks[1].id = '1x';
    });
    edit((m) => {
        m.blocks[1].type = 'foo';
    });
    edit((m) => {
        m.blocks[2].kp = 'x';
    });
    edit((m) => {
        m.blocks[2].ti = '40000';
    });
    edit((m) => {
        m.blocks[2].limits = ['100', '0'];
    });
    edit((m) => {
        m.blocks[2].limits = ['0'];
    });
    edit((m) => {
        m.blocks[2].antiWindup = 'yes';
    });
    edit((m) => {
        m.blocks[1].signs = '+';
    });
    edit((m) => {
        m.blocks[3].kind = 'x';
    });
    edit((m) => {
        m.blocks[0].atMs = -1;
    });
    edit((m) => {
        m.blocks[0].to = 1.5;
    });
    edit((m) => {
        m.links[0] = ['nobody', 'sum.1'];
    });
    edit((m) => {
        m.links[0] = ['sp.1', 'sum.1'];
    });
    edit((m) => {
        m.links[2] = ['sum', 'sp'];
    });
    edit((m) => {
        m.links[1] = ['pv', 'sum.1'];
    });
    edit((m) => {
        m.links[1] = ['pv', 'sum.3'];
    });
    edit((m) => {
        m.links[1] = ['pv', 'sum'];
    });
    edit((m) => {
        m.links[3] = ['reg', 'plant.1'];
    });
    edit((m) => {
        m.links.push('sp');
    });
    edit((m) => {
        m.links = [['sp', 'sum.1'], ['sum', 'reg'], ['reg', 'sum.2']];
    });
    cases.push({schema: 'controllab-v1', meta: {dtMs: 10, durationMs: 1000}, plant: {type: 'integrator', gain: '1'},
        blocks: [{id: 'a', type: 'gain', k: '1'}, {id: 'b', type: 'gain', k: '2'}], links: [['a', 'b'], ['b', 'a']]});
    cases.push({schema: 'controllab-v1', meta: {dtMs: 10, durationMs: 1000}, plant: {type: 'second_order', gain: '1', tau1Ms: 50,
        tau2Ms: 49}, blocks: [], links: []});
    edit((m) => {
        m.meta.description = 123;
    });
    edit((m) => {
        m.plant.x = -10;
    });
    edit((m) => {
        m.blocks[0].y = 1.5;
    });
    edit((m) => {
        m.links[0] = ['sp', 'sum.1', 'w(t)'];
    });
    edit((m) => {
        m.links[0] = ['sp', 'sum.1', 'a'.repeat(33)];
    });
    edit((m) => {
        m.classification = {loop: 'closed', domain: 'analog', signal: 'continuous'};
    });
    edit((m) => {
        m.classification = {loop: 'maybe'};
    });
    edit((m) => {
        m.constraints = {locked: ['sp', 'plant'], mode: 'classify', hideAnalysis: true};
    });
    edit((m) => {
        m.constraints = {mode: 'unknown'};
    });
    return cases.map((model) => ({model, error: validate(model)}));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const targets = [here, path.resolve(here, '../../../moodle-qtype_controllab/tests/fixtures')];
    for (const dir of targets) {
        if (fs.existsSync(path.dirname(dir)) || dir === here) {
            fs.mkdirSync(dir, {recursive: true});
            fs.writeFileSync(path.join(dir, 'fixed-cases.json'), JSON.stringify(fixedCases()) + '\n');
            fs.writeFileSync(path.join(dir, 'model-cases.json'), JSON.stringify(modelCases()) + '\n');
        }
    }
}
