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
 * Pure model-editing operations for the ControlLab block diagram editor. Every operation returns a new cloned model
 * (never mutating its input) and validates the result against engine/model.js.
 *
 * @module     filter_controllab/ui/modelops-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {BLOCKS, CLASSIFICATION, defaultBlock, endpoint, PLANT_ID, validate} from '../engine/model-lazy';

const GRID = 20;
const PREFIX = {
    step: 'sp',
    ramp: 'rmp',
    'const': 'c',
    sum: 'sum',
    gain: 'g',
    saturation: 'lim',
    pid: 'pid',
    relay: 'rel',
    fuzzy: 'fuz',
    sensor: 'pv',
};

/**
 * Deep clone of a model.
 *
 * @param {object} model controllab-v1 model
 * @returns {object}
 */
export function cloneModel(model) {
    return JSON.parse(JSON.stringify(model));
}

/**
 * Snap a coordinate to the editor grid (non-negative integer).
 *
 * @param {number} value coordinate
 * @returns {number}
 */
export function snapGrid(value) {
    return Math.max(0, Math.round(value / GRID) * GRID);
}

/**
 * True when a node id is listed in constraints.locked.
 *
 * @param {object} model controllab-v1 model
 * @param {string} id block id or "plant"
 * @returns {boolean}
 */
export function isLocked(model, id) {
    return Boolean(model.constraints && Array.isArray(model.constraints.locked) && model.constraints.locked.includes(id));
}

/**
 * Generate a unique block id for a given block type.
 *
 * @param {object} model controllab-v1 model
 * @param {string} type block type
 * @returns {string}
 */
export function nextBlockId(model, type) {
    const used = new Set(model.blocks.map((b) => b.id));
    used.add(PLANT_ID);
    const base = PREFIX[type] || 'b';
    let n = 1;
    while (used.has(base + n)) {
        n++;
    }
    return base + n;
}

/**
 * Add a new block of the given type.
 *
 * @param {object} model controllab-v1 model
 * @param {string} type block type
 * @param {{x: number, y: number}} [pos] optional position
 * @returns {{ok: boolean, model?: object, id?: string, error?: string}}
 */
export function addBlock(model, type, pos) {
    if (!Object.prototype.hasOwnProperty.call(BLOCKS, type)) {
        return {ok: false, error: 'type'};
    }
    const next = cloneModel(model);
    const id = nextBlockId(next, type);
    const block = defaultBlock(type, id);
    if (pos) {
        block.x = snapGrid(pos.x);
        block.y = snapGrid(pos.y);
    }
    next.blocks.push(block);
    const err = validate(next);
    return err === null ? {ok: true, model: next, id} : {ok: false, error: err};
}

/**
 * Remove a block and any links connected to it. Refuses to remove the plant or locked blocks.
 *
 * @param {object} model controllab-v1 model
 * @param {string} id block id
 * @returns {{ok: boolean, model?: object, error?: string}}
 */
export function removeBlock(model, id) {
    if (id === PLANT_ID || isLocked(model, id)) {
        return {ok: false, error: 'locked'};
    }
    const next = cloneModel(model);
    const before = next.blocks.length;
    next.blocks = next.blocks.filter((b) => b.id !== id);
    if (next.blocks.length === before) {
        return {ok: false, error: 'not found'};
    }
    next.links = next.links.filter((link) => endpoint(link[0]).id !== id && endpoint(link[1]).id !== id);
    const err = validate(next);
    return err === null ? {ok: true, model: next} : {ok: false, error: err};
}

/**
 * Move a block (or the plant) to a grid-snapped position.
 *
 * @param {object} model controllab-v1 model
 * @param {string} id node id
 * @param {number} x target x
 * @param {number} y target y
 * @returns {{ok: boolean, model?: object, error?: string}}
 */
export function moveBlock(model, id, x, y) {
    const next = cloneModel(model);
    const node = id === PLANT_ID ? next.plant : next.blocks.find((b) => b.id === id);
    if (!node) {
        return {ok: false, error: 'not found'};
    }
    node.x = snapGrid(x);
    node.y = snapGrid(y);
    const err = validate(next);
    return err === null ? {ok: true, model: next} : {ok: false, error: err};
}

/**
 * Connect an output port of fromId to an input port of toId (replacing any existing wire on that input port).
 *
 * @param {object} model controllab-v1 model
 * @param {string} fromId source node id
 * @param {string} toId target node id
 * @param {number} [toPort=1] 1-based input port (required for sum blocks)
 * @returns {{ok: boolean, model?: object, error?: string}}
 */
export function connectPorts(model, fromId, toId, toPort = 1) {
    const next = cloneModel(model);
    const target = toId === PLANT_ID ? null : next.blocks.find((b) => b.id === toId);
    const isSum = Boolean(target && target.type === 'sum');
    const port = isSum ? toPort : 0;
    const toSpec = isSum ? toId + '.' + port : toId;
    const key = toId + '.' + Math.max(port, 1);
    next.links = next.links.filter((link) => {
        const ep = endpoint(link[1]);
        return ep.id + '.' + Math.max(ep.port, 1) !== key;
    });
    next.links.push([fromId, toSpec]);
    const err = validate(next);
    return err === null ? {ok: true, model: next} : {ok: false, error: err};
}

/**
 * Remove a link by its index.
 *
 * @param {object} model controllab-v1 model
 * @param {number} index link index
 * @returns {{ok: boolean, model?: object, error?: string}}
 */
export function removeLink(model, index) {
    if (index < 0 || index >= model.links.length) {
        return {ok: false, error: 'not found'};
    }
    const next = cloneModel(model);
    next.links.splice(index, 1);
    const err = validate(next);
    return err === null ? {ok: true, model: next} : {ok: false, error: err};
}

/**
 * Set or clear the signal label on a link.
 *
 * @param {object} model controllab-v1 model
 * @param {number} index link index
 * @param {string} label signal label (empty string removes label)
 * @returns {{ok: boolean, model?: object, error?: string}}
 */
export function setLinkLabel(model, index, label) {
    if (index < 0 || index >= model.links.length) {
        return {ok: false, error: 'not found'};
    }
    const next = cloneModel(model);
    const trimmed = String(label).trim();
    const link = next.links[index];
    next.links[index] = trimmed === '' ? [link[0], link[1]] : [link[0], link[1], trimmed];
    const err = validate(next);
    return err === null ? {ok: true, model: next} : {ok: false, error: err};
}

/**
 * Update a single parameter on a block (or sum signs). Refuses locked blocks.
 *
 * @param {object} model controllab-v1 model
 * @param {string} id block id
 * @param {string} key parameter key
 * @param {*} value new value
 * @returns {{ok: boolean, model?: object, error?: string}}
 */
export function updateBlockParam(model, id, key, value) {
    if (isLocked(model, id)) {
        return {ok: false, error: 'locked'};
    }
    const next = cloneModel(model);
    const node = id === PLANT_ID ? next.plant : next.blocks.find((b) => b.id === id);
    if (!node) {
        return {ok: false, error: 'not found'};
    }
    node[key] = value;
    // If sum signs shrank, drop links targeting removed ports.
    if (node.type === 'sum' && key === 'signs' && typeof value === 'string') {
        next.links = next.links.filter((link) => {
            const ep = endpoint(link[1]);
            return ep.id !== id || ep.port <= value.length;
        });
    }
    const err = validate(next);
    return err === null ? {ok: true, model: next} : {ok: false, error: err};
}

/**
 * Set or clear a classification field ('loop', 'domain', 'signal').
 *
 * @param {object} model controllab-v1 model
 * @param {string} field classification key
 * @param {string} value allowed value or empty string to clear
 * @returns {{ok: boolean, model?: object, error?: string}}
 */
export function setClassification(model, field, value) {
    if (!Object.prototype.hasOwnProperty.call(CLASSIFICATION, field)) {
        return {ok: false, error: 'field'};
    }
    const next = cloneModel(model);
    next.classification = Object.assign({}, next.classification || {});
    if (value === '') {
        delete next.classification[field];
        if (Object.keys(next.classification).length === 0) {
            delete next.classification;
        }
    } else {
        next.classification[field] = value;
    }
    const err = validate(next);
    return err === null ? {ok: true, model: next} : {ok: false, error: err};
}

/**
 * Remove manual x/y positions so the diagram uses automatic layered layout.
 *
 * @param {object} model controllab-v1 model
 * @returns {object}
 */
export function clearLayout(model) {
    const next = cloneModel(model);
    delete next.plant.x;
    delete next.plant.y;
    next.blocks.forEach((b) => {
        delete b.x;
        delete b.y;
    });
    return next;
}
