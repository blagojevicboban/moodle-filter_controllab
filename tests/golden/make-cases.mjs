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
import {parseQ, formatQ, mulq, divq, SAT} from '../../amd/src/engine/fixed-lazy.js';
import {validate} from '../../amd/src/engine/model-lazy.js';
import {evalSensor, SENSOR_CATALOG} from '../../amd/src/engine/sensors-lazy.js';
import {simulate} from '../../amd/src/engine/sim-lazy.js';
import {PRESETS} from '../../amd/src/ui/presets-lazy.js';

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

/**
 * Build the simulation golden cases: representative models across all plant and block types, recording sampled checkpoints
 * and exact Q16 metrics.
 *
 * @returns {object[]}
 */
export function simCases() {
    const models = [
        // 1st-order open loop.
        {
            name: 'first_order_open',
            model: {
                schema: 'controllab-v1',
                meta: {dtMs: 20, durationMs: 4000},
                plant: {type: 'first_order', gain: '2', tauMs: 1000},
                blocks: [{id: 'sp', type: 'step', from: '0', to: '1', atMs: 200}],
                links: [['sp', 'plant']],
            },
        },
        // 1st-order + dead time with PID and anti-windup limits.
        {
            name: 'first_order_dead_pid',
            model: {
                schema: 'controllab-v1',
                meta: {dtMs: 20, durationMs: 8000},
                plant: {type: 'first_order_dead', gain: '1', tauMs: 1500, deadMs: 400},
                blocks: [
                    {id: 'sp', type: 'step', from: '0', to: '50', atMs: 200},
                    {id: 'sum', type: 'sum', signs: '+-'},
                    {id: 'reg', type: 'pid', kp: '1.5', ti: '2', td: '0.2', limits: ['0', '100'], antiWindup: true},
                    {id: 'pv', type: 'sensor', kind: 'linear'},
                ],
                links: [['sp', 'sum.1'], ['pv', 'sum.2'], ['sum', 'reg'], ['reg', 'plant'], ['plant', 'pv']],
            },
        },
        // 2nd-order plant with P controller.
        {
            name: 'second_order_p',
            model: {
                schema: 'controllab-v1',
                meta: {dtMs: 20, durationMs: 6000},
                plant: {type: 'second_order', gain: '1.5', tau1Ms: 800, tau2Ms: 600},
                blocks: [
                    {id: 'sp', type: 'step', from: '0', to: '10', atMs: 100},
                    {id: 'sum', type: 'sum', signs: '+-'},
                    {id: 'g', type: 'gain', k: '2'},
                    {id: 'lim', type: 'saturation', lo: '-20', hi: '20'},
                ],
                links: [['sp', 'sum.1'], ['plant', 'sum.2'], ['sum', 'g'], ['g', 'lim'], ['lim', 'plant']],
            },
        },
        // Integrator plant with ramp input.
        {
            name: 'integrator_ramp',
            model: {
                schema: 'controllab-v1',
                meta: {dtMs: 20, durationMs: 3000},
                plant: {type: 'integrator', gain: '0.5'},
                blocks: [{id: 'r', type: 'ramp', from: '0', to: '4', atMs: 200, durMs: 1000}],
                links: [['r', 'plant']],
            },
        },
        // Relay controller with hysteresis.
        {
            name: 'relay_hysteresis',
            model: {
                schema: 'controllab-v1',
                meta: {dtMs: 50, durationMs: 10000},
                plant: {type: 'first_order', gain: '1', tauMs: 2000},
                blocks: [
                    {id: 'sp', type: 'const', value: '50'},
                    {id: 'sum', type: 'sum', signs: '+-'},
                    {id: 'rel', type: 'relay', low: '0', high: '100', on: '2', off: '-2'},
                ],
                links: [['sp', 'sum.1'], ['plant', 'sum.2'], ['sum', 'rel'], ['rel', 'plant']],
            },
        },
        // DC speed servo with load disturbance.
        {
            name: 'dc_speed_load',
            model: {
                schema: 'controllab-v1',
                meta: {dtMs: 20, durationMs: 8000},
                plant: {type: 'dc_speed', gain: '10', tauMs: 800, uMax: '24', load: {atMs: 4000, value: '30'}},
                blocks: [
                    {id: 'sp', type: 'step', from: '0', to: '100', atMs: 200},
                    {id: 'sum', type: 'sum', signs: '+-'},
                    {id: 'reg', type: 'pid', kp: '0.5', ti: '1', td: '0', limits: ['-24', '24'], antiWindup: true},
                ],
                links: [['sp', 'sum.1'], ['plant', 'sum.2'], ['sum', 'reg'], ['reg', 'plant']],
            },
        },
        // DC position servo with tachogenerator cascade kv and load disturbance.
        {
            name: 'dc_position_cascade',
            model: {
                schema: 'controllab-v1',
                meta: {dtMs: 20, durationMs: 6000},
                plant: {type: 'dc_position', gain: '15', tauMs: 400, kv: '0.08', uMax: '24', load: {atMs: 3000, value: '10'}},
                blocks: [
                    {id: 'sp', type: 'step', from: '0', to: '90', atMs: 200},
                    {id: 'sum', type: 'sum', signs: '+-'},
                    {id: 'reg', type: 'pid', kp: '0.6', ti: '0', td: '0.1', limits: ['-24', '24'], antiWindup: true},
                ],
                links: [['sp', 'sum.1'], ['plant', 'sum.2'], ['sum', 'reg'], ['reg', 'plant']],
            },
        },
        // 3x3 Fuzzy logic controller on first-order + dead-time plant.
        {
            name: 'fuzzy_3x3',
            model: {
                schema: 'controllab-v1',
                meta: {dtMs: 20, durationMs: 8000},
                plant: {type: 'first_order_dead', gain: '1', tauMs: 2000, deadMs: 400},
                blocks: [
                    {id: 'sp', type: 'step', from: '0', to: '50', atMs: 200},
                    {id: 'sum', type: 'sum', signs: '+-'},
                    {id: 'fuz', type: 'fuzzy', eMax: '50', deMax: '20', uMax: '100', size: 3, rules: [-1, -1, 0, -1, 0, 1, 0, 1, 1]},
                ],
                links: [['sp', 'sum.1'], ['plant', 'sum.2'], ['sum', 'fuz'], ['fuz', 'plant']],
            },
        },
        // Digital ZOH sampling (sampleMs = 400 ms) + 4-bit A/D quantization.
        {
            name: 'digital_zoh_adc',
            model: {
                schema: 'controllab-v1',
                meta: {
                    dtMs: 20, durationMs: 8000,
                    digital: {sampleMs: 400, adcBits: 4, adcMin: '0', adcMax: '100'},
                },
                plant: {type: 'first_order', gain: '1', tauMs: 2000},
                blocks: [
                    {id: 'sp', type: 'step', from: '0', to: '50', atMs: 200},
                    {id: 'sum', type: 'sum', signs: '+-'},
                    {id: 'reg', type: 'pid', kp: '2', ti: '3', td: '0', limits: ['0', '100'], antiWindup: true},
                ],
                links: [['sp', 'sum.1'], ['plant', 'sum.2'], ['sum', 'reg'], ['reg', 'plant']],
            },
        },
    ];
    return models.map(({name, model}) => {
        const res = simulate(model);
        const n = res.samples.length;
        const picks = [0, 1, Math.trunc(n / 4), Math.trunc(n / 2), Math.trunc(3 * n / 4), n - 1]
            .map((idx) => ({idx, sample: res.samples[idx]}));
        return {name, model, picks, metrics: res.metrics};
    });
}

/**
 * Build golden sensor cases across all 10 transducer kinds, hysteresis, offset, drift and faults.
 *
 * @returns {object[]}
 */
export function sensorCases() {
    const out = [];
    for (const [kind, spec] of Object.entries(SENSOR_CATALOG)) {
        const lo = Number(spec.min);
        const hi = Number(spec.max);
        const mid = Math.round((lo + hi) / 2);
        for (const x of [spec.min, String(mid), spec.max]) {
            const sensor = {id: 'pv', type: 'sensor', kind};
            out.push({sensor, x, dir: 'up', step: 0, y: evalSensor(sensor, parseQ(x), 'up', 0)});
        }
    }
    const extras = [
        {sensor: {id: 'pv', type: 'sensor', kind: 'pressure', hysteresis: '0.8'}, x: '5', dir: 'up', step: 0},
        {sensor: {id: 'pv', type: 'sensor', kind: 'pressure', hysteresis: '0.8'}, x: '5', dir: 'down', step: 0},
        {sensor: {id: 'pv', type: 'sensor', kind: 'pt100', fault: {type: 'offset', value: '3.5'}}, x: '100', dir: 'up', step: 0},
        {sensor: {id: 'pv', type: 'sensor', kind: 'pt100', fault: {type: 'drift', value: '0.5'}}, x: '100', dir: 'up', step: 4},
        {sensor: {id: 'pv', type: 'sensor', kind: 'pressure', fault: {type: 'stuck', value: '12'}}, x: '8', dir: 'up', step: 0},
        {sensor: {id: 'pv', type: 'sensor', kind: 'pressure', fault: {type: 'open'}}, x: '8', dir: 'up', step: 0},
    ];
    for (const e of extras) {
        out.push(Object.assign({}, e, {y: evalSensor(e.sensor, parseQ(e.x), e.dir, e.step)}));
    }
    return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const targets = [here, path.resolve(here, '../../../moodle-qtype_controllab/tests/fixtures')];
    for (const dir of targets) {
        if (fs.existsSync(path.dirname(dir)) || dir === here) {
            fs.mkdirSync(dir, {recursive: true});
            fs.writeFileSync(path.join(dir, 'fixed-cases.json'), JSON.stringify(fixedCases()) + '\n');
            fs.writeFileSync(path.join(dir, 'model-cases.json'), JSON.stringify(modelCases()) + '\n');
            fs.writeFileSync(path.join(dir, 'sim-cases.json'), JSON.stringify(simCases()) + '\n');
            fs.writeFileSync(path.join(dir, 'sensor-cases.json'), JSON.stringify(sensorCases()) + '\n');
        }
    }
}
