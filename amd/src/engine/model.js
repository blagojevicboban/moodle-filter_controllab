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
 * The ControlLab model (controllab-v1): a block diagram of a control system with one process (the plant).
 *
 * Numbers are decimal strings that parse into Q16 (see fixed.js); times are integer milliseconds. validate() returns
 * null for a valid model, otherwise a short English description of the first problem; qtype_controllab has a PHP twin
 * and both must agree (tests/golden/model-cases.json).
 *
 * @module     filter_controllab/engine/model
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {parseQ} from './fixed';

export const SCHEMA = 'controllab-v1';
export const PLANT_ID = 'plant';

/** Parameters of every plant type: q = decimal strings, ms = integer milliseconds. */
export const PLANTS = {
    'first_order': {q: ['gain'], ms: ['tauMs']},
    'first_order_dead': {q: ['gain'], ms: ['tauMs', 'deadMs']},
    'second_order': {q: ['gain'], ms: ['tau1Ms', 'tau2Ms']},
    integrator: {q: ['gain'], ms: []},
};

/** Parameters of every block type. A source block has no input. */
export const BLOCKS = {
    step: {q: ['from', 'to'], ms: ['atMs'], source: true},
    ramp: {q: ['from', 'to'], ms: ['atMs', 'durMs'], source: true},
    'const': {q: ['value'], ms: [], source: true},
    sum: {q: [], ms: []},
    gain: {q: ['k'], ms: []},
    saturation: {q: ['lo', 'hi'], ms: []},
    pid: {q: ['kp', 'ti', 'td'], ms: []},
    relay: {q: ['low', 'high', 'on', 'off'], ms: []},
    sensor: {q: [], ms: []},
};

export const SENSOR_KINDS = ['linear'];

const ID = /^[A-Za-z][A-Za-z0-9_]*$/;
const MAX_MS = 600000;

/**
 * Check the numeric parameters of a plant or a block.
 *
 * @param {object} node plant or block
 * @param {object} spec entry of PLANTS or BLOCKS
 * @returns {(string|null)} the name of the first bad parameter
 */
function badParam(node, spec) {
    for (const key of spec.q) {
        if (parseQ(node[key]) === null) {
            return key;
        }
    }
    for (const key of spec.ms) {
        if (!Number.isInteger(node[key]) || node[key] < 0 || node[key] > MAX_MS) {
            return key;
        }
    }
    return null;
}

/**
 * Check one block beyond its numeric parameters.
 *
 * @param {object} block block
 * @returns {(string|null)} the name of the problem
 */
function badBlock(block) {
    if (block.type === 'sum' && !(typeof block.signs === 'string' && /^[+-]{2,4}$/.test(block.signs))) {
        return 'signs';
    }
    if (block.type === 'pid') {
        if (block.limits !== undefined) {
            const lo = Array.isArray(block.limits) ? parseQ(block.limits[0]) : null;
            const hi = Array.isArray(block.limits) ? parseQ(block.limits[1]) : null;
            if (lo === null || hi === null || lo >= hi) {
                return 'limits';
            }
        }
        if (block.antiWindup !== undefined && typeof block.antiWindup !== 'boolean') {
            return 'antiWindup';
        }
    }
    if (block.type === 'relay' && parseQ(block.on) <= parseQ(block.off)) {
        return 'on';
    }
    if (block.type === 'saturation' && parseQ(block.lo) >= parseQ(block.hi)) {
        return 'lo';
    }
    if (block.type === 'sensor' && block.kind !== undefined && !SENSOR_KINDS.includes(block.kind)) {
        return 'kind';
    }
    return null;
}

/**
 * Check the meta object and the plant.
 *
 * @param {object} model parsed JSON
 * @returns {(string|null)}
 */
function badHead(model) {
    const meta = model.meta;
    if (!meta || typeof meta !== 'object' || !Number.isInteger(meta.dtMs) || meta.dtMs < 1 || meta.dtMs > 100) {
        return 'meta dtMs';
    }
    if (!Number.isInteger(meta.durationMs) || meta.durationMs < meta.dtMs || meta.durationMs > MAX_MS) {
        return 'meta durationMs';
    }
    const plant = model.plant;
    if (!plant || typeof plant !== 'object' || !Object.prototype.hasOwnProperty.call(PLANTS, plant.type)) {
        return 'plant type';
    }
    const bad = badParam(plant, PLANTS[plant.type]);
    if (bad !== null) {
        return 'plant ' + bad;
    }
    for (const key of PLANTS[plant.type].ms) {
        const minimum = key === 'deadMs' ? 0 : 5 * meta.dtMs;
        if (plant[key] < minimum || (key === 'deadMs' && plant[key] % meta.dtMs !== 0)) {
            return 'plant ' + key;
        }
    }
    return null;
}

/**
 * Check every block and collect the ids.
 *
 * @param {object[]} blocks block list
 * @param {Map<string, object>} nodes receives id -> block
 * @returns {(string|null)}
 */
function badBlocks(blocks, nodes) {
    for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i];
        if (!block || typeof block.id !== 'string' || !ID.test(block.id) || block.id === PLANT_ID || nodes.has(block.id)) {
            return 'block ' + (i + 1);
        }
        if (!Object.prototype.hasOwnProperty.call(BLOCKS, block.type)) {
            return 'block ' + block.id + ' type';
        }
        const bad = badParam(block, BLOCKS[block.type]) || badBlock(block);
        if (bad !== null) {
            return 'block ' + block.id + ' ' + bad;
        }
        nodes.set(block.id, block);
    }
    return null;
}

/**
 * Split a link endpoint "id" or "id.port".
 *
 * @param {*} text endpoint
 * @returns {(object|null)} {id, port} (port 0 when absent) or null
 */
export function endpoint(text) {
    const match = typeof text === 'string' ? /^([A-Za-z][A-Za-z0-9_]*)(?:\.([1-4]))?$/.exec(text) : null;
    return match ? {id: match[1], port: match[2] ? Number(match[2]) : 0} : null;
}

/**
 * Check the links.
 *
 * @param {Array} links list of [from, to]
 * @param {Map<string, object>} nodes block ids
 * @returns {(string|null)}
 */
function badLinks(links, nodes) {
    const used = new Set();
    for (let i = 0; i < links.length; i++) {
        const label = 'link ' + (i + 1);
        const from = Array.isArray(links[i]) && links[i].length === 2 ? endpoint(links[i][0]) : null;
        const to = from ? endpoint(links[i][1]) : null;
        if (!from || !to || from.port !== 0 || (from.id !== PLANT_ID && !nodes.has(from.id))) {
            return label;
        }
        const target = nodes.get(to.id);
        if (to.id !== PLANT_ID && !target) {
            return label;
        }
        const inputs = target && target.type === 'sum' ? target.signs.length : 1;
        if ((to.id !== PLANT_ID && BLOCKS[target.type].source) || to.port > inputs || (to.port === 0 && inputs > 1)) {
            return label + ' target';
        }
        const key = to.id + '.' + Math.max(to.port, 1);
        if (used.has(key)) {
            return label + ' duplicate input';
        }
        used.add(key);
    }
    return null;
}

/**
 * True when the links form a loop that does not pass through the plant (the plant is the only block with memory).
 *
 * @param {Array} links list of [from, to]
 * @returns {boolean}
 */
function hasAlgebraicLoop(links) {
    const next = new Map();
    links.forEach(([from, to]) => {
        const a = endpoint(from).id;
        const b = endpoint(to).id;
        if (a !== PLANT_ID && b !== PLANT_ID) {
            next.set(a, (next.get(a) || []).concat(b));
        }
    });
    const state = new Map();
    const visit = (id) => {
        state.set(id, 1);
        for (const to of next.get(id) || []) {
            if (state.get(to) === 1 || (!state.has(to) && visit(to))) {
                return true;
            }
        }
        state.set(id, 2);
        return false;
    };
    return [...next.keys()].some((id) => !state.has(id) && visit(id));
}

/**
 * Validate a model. Returns null when it is valid, otherwise a short English description of the first problem.
 *
 * @param {*} model parsed JSON
 * @returns {(string|null)}
 */
export function validate(model) {
    if (!model || typeof model !== 'object' || model.schema !== SCHEMA) {
        return 'schema';
    }
    if (!Array.isArray(model.blocks) || !Array.isArray(model.links)) {
        return 'structure';
    }
    const head = badHead(model);
    if (head !== null) {
        return head;
    }
    const nodes = new Map();
    const blocks = badBlocks(model.blocks, nodes);
    if (blocks !== null) {
        return blocks;
    }
    const links = badLinks(model.links, nodes);
    if (links !== null) {
        return links;
    }
    return hasAlgebraicLoop(model.links) ? 'algebraic loop' : null;
}

/**
 * Rows for a table of the system: every block and the plant with its parameters as text.
 *
 * @param {object} model valid model
 * @returns {object[]} {id, type, params}
 */
export function describe(model) {
    const text = (node) => Object.entries(node)
        .filter(([key]) => key !== 'id' && key !== 'type')
        .map(([key, value]) => key + '=' + (Array.isArray(value) ? value.join('..') : value))
        .join(', ');
    const rows = model.blocks.map((block) => ({id: block.id, type: block.type, params: text(block)}));
    rows.push({id: PLANT_ID, type: PLANT_ID, params: text(model.plant) + ' (' + model.plant.type + ')'});
    return rows;
}
