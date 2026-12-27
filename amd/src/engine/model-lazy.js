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
 * The ControlLab model (controllab-v1): a block diagram of a control system with one process (the plant).
 *
 * Numbers are decimal strings that parse into Q16 (see fixed.js); times are integer milliseconds. validate() returns
 * null for a valid model, otherwise a short English description of the first problem; qtype_controllab has a PHP twin
 * and both must agree (tests/golden/model-cases.json).
 *
 * @module     filter_controllab/engine/model-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {parseQ} from './fixed-lazy';
import {FAULT_TYPES, SENSOR_CATALOG} from './sensors-lazy';

export const SCHEMA = 'controllab-v1';
export const PLANT_ID = 'plant';

/** Parameters of every plant type: q = decimal strings, ms = integer milliseconds. */
export const PLANTS = {
    'first_order': {q: ['gain'], ms: ['tauMs']},
    'first_order_dead': {q: ['gain'], ms: ['tauMs', 'deadMs']},
    'second_order': {q: ['gain'], ms: ['tau1Ms', 'tau2Ms']},
    integrator: {q: ['gain'], ms: []},
    'dc_speed': {q: ['gain'], ms: ['tauMs']},
    'dc_position': {q: ['gain'], ms: ['tauMs']},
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
    fuzzy: {q: ['eMax', 'deMax', 'uMax'], ms: []},
    sensor: {q: [], ms: []},
};

export const SENSOR_KINDS = Object.keys(SENSOR_CATALOG);

/** Allowed values of the optional classification object. */
export const CLASSIFICATION = {
    loop: ['open', 'closed'],
    domain: ['analog', 'digital'],
    signal: ['continuous', 'discrete', 'binary'],
};

/** Allowed editor modes in constraints.mode. */
export const MODES = ['sandbox', 'readonly', 'classify', 'sensorbench', 'wiring'];

/** Allowed process scene types in meta.scene. */
export const SCENES = ['boiler', 'tank', 'flow', 'pressure', 'humidity', 'lighting'];

/** Allowed wiring standards and terminals for measuring-chain exercises. */
export const WIRING_STANDARDS = ['4-20mA', '0-10V'];
export const WIRING_TERMINALS = [
    'psu.+', 'psu.-', 'tx.+', 'tx.-', 'tx.out',
    'amp.in+', 'amp.in-', 'amp.out+', 'amp.out-', 'ctrl.in+', 'ctrl.in-',
];

const ID = /^[A-Za-z][A-Za-z0-9_]*$/;
const MAX_MS = 600000;
const MAX_SIGNAL_LABEL = 32;

/**
 * Default parameters when adding a new block from the palette.
 *
 * @param {string} type block type
 * @param {string} id unique block id
 * @returns {object}
 */
export function defaultBlock(type, id) {
    const defaults = {
        step: {from: '0', to: '1', atMs: 1000},
        ramp: {from: '0', to: '1', atMs: 1000, durMs: 5000},
        'const': {value: '1'},
        sum: {signs: '+-'},
        gain: {k: '1'},
        saturation: {lo: '0', hi: '100'},
        pid: {kp: '1', ti: '0', td: '0'},
        relay: {low: '0', high: '100', on: '2', off: '-2'},
        fuzzy: {eMax: '50', deMax: '20', uMax: '100', size: 3, rules: [-1, -1, 0, -1, 0, 1, 0, 1, 1]},
        sensor: {kind: 'linear'},
    };
    return Object.assign({id, type}, defaults[type] || {});
}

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
 * Check optional x/y layout coordinates on a node.
 *
 * @param {object} node plant or block
 * @returns {(string|null)}
 */
function badCoords(node) {
    for (const key of ['x', 'y']) {
        if (node[key] !== undefined && (!Number.isInteger(node[key]) || node[key] < 0 || node[key] > 10000)) {
            return key;
        }
    }
    return null;
}

/**
 * Check optional sensor-specific fields (kind, offset, hysteresis, drift, fault).
 *
 * @param {object} block sensor block
 * @returns {(string|null)}
 */
function badSensor(block) {
    if (block.kind !== undefined && !SENSOR_KINDS.includes(block.kind)) {
        return 'kind';
    }
    if (block.offset !== undefined && parseQ(block.offset) === null) {
        return 'offset';
    }
    if (block.hysteresis !== undefined) {
        const h = parseQ(block.hysteresis);
        if (h === null || h < 0) {
            return 'hysteresis';
        }
    }
    if (block.drift !== undefined && parseQ(block.drift) === null) {
        return 'drift';
    }
    if (block.fault !== undefined) {
        const f = block.fault;
        if (!f || typeof f !== 'object' || Array.isArray(f) || !FAULT_TYPES.includes(f.type)) {
            return 'fault';
        }
        if (f.value !== undefined && parseQ(f.value) === null) {
            return 'fault';
        }
    }
    return null;
}

/**
 * Check fuzzy block fields (positive scales, size 3 or 5, valid rules array).
 *
 * @param {object} block fuzzy block
 * @returns {(string|null)}
 */
function badFuzzy(block) {
    if (parseQ(block.eMax) <= 0 || parseQ(block.deMax) <= 0 || parseQ(block.uMax) <= 0) {
        return 'eMax';
    }
    if (block.size !== 3 && block.size !== 5) {
        return 'size';
    }
    const maxL = (block.size - 1) / 2;
    if (!Array.isArray(block.rules) || block.rules.length !== block.size * block.size) {
        return 'rules';
    }
    if (block.rules.some((v) => !Number.isInteger(v) || v < -maxL || v > maxL)) {
        return 'rules';
    }
    return null;
}

/**
 * Check optional PID fields (limits, antiWindup).
 *
 * @param {object} block pid block
 * @returns {(string|null)}
 */
function badPid(block) {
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
        const pErr = badPid(block);
        if (pErr !== null) {
            return pErr;
        }
    }
    if (block.type === 'relay' && parseQ(block.on) <= parseQ(block.off)) {
        return 'on';
    }
    if (block.type === 'saturation' && parseQ(block.lo) >= parseQ(block.hi)) {
        return 'lo';
    }
    if (block.type === 'sensor') {
        const sErr = badSensor(block);
        if (sErr !== null) {
            return sErr;
        }
    }
    if (block.type === 'fuzzy') {
        const fErr = badFuzzy(block);
        if (fErr !== null) {
            return fErr;
        }
    }
    return badCoords(block);
}

/**
 * Check optional meta.digital section (sampleMs, adcBits, adcMin, adcMax).
 *
 * @param {*} dig meta.digital
 * @param {number} dtMs simulation step ms
 * @returns {(string|null)}
 */
function badDigital(dig, dtMs) {
    if (!dig || typeof dig !== 'object' || Array.isArray(dig)) {
        return 'meta digital';
    }
    if (!Number.isInteger(dig.sampleMs) || dig.sampleMs < dtMs || dig.sampleMs > 10000 || dig.sampleMs % dtMs !== 0) {
        return 'meta digital sampleMs';
    }
    if (dig.adcBits !== undefined && (!Number.isInteger(dig.adcBits)
        || (dig.adcBits !== 0 && (dig.adcBits < 2 || dig.adcBits > 16)))) {
        return 'meta digital adcBits';
    }
    const lo = dig.adcMin !== undefined ? parseQ(dig.adcMin) : parseQ('0');
    const hi = dig.adcMax !== undefined ? parseQ(dig.adcMax) : parseQ('100');
    if (lo === null || hi === null || lo >= hi) {
        return 'meta digital adcMin';
    }
    return null;
}

/**
 * Check the meta object.
 *
 * @param {*} meta model.meta
 * @returns {(string|null)}
 */
function badMeta(meta) {
    if (!meta || typeof meta !== 'object' || !Number.isInteger(meta.dtMs) || meta.dtMs < 1 || meta.dtMs > 100) {
        return 'meta dtMs';
    }
    if (!Number.isInteger(meta.durationMs) || meta.durationMs < meta.dtMs || meta.durationMs > MAX_MS) {
        return 'meta durationMs';
    }
    if (meta.description !== undefined && typeof meta.description !== 'string') {
        return 'meta description';
    }
    if (meta.scene !== undefined && !SCENES.includes(meta.scene)) {
        return 'meta scene';
    }
    if (meta.digital !== undefined) {
        return badDigital(meta.digital, meta.dtMs);
    }
    return null;
}

/**
 * Check optional plant extras (load disturbance, tachogenerator kv, armature uMax).
 *
 * @param {object} plant model.plant
 * @returns {(string|null)}
 */
function badPlantExtras(plant) {
    if (plant.load !== undefined) {
        const l = plant.load;
        if (!l || typeof l !== 'object' || Array.isArray(l)
            || !Number.isInteger(l.atMs) || l.atMs < 0 || l.atMs > MAX_MS || parseQ(l.value) === null) {
            return 'load';
        }
    }
    if (plant.kv !== undefined) {
        const kv = parseQ(plant.kv);
        if (kv === null || kv < 0) {
            return 'kv';
        }
    }
    if (plant.uMax !== undefined) {
        const uMax = parseQ(plant.uMax);
        if (uMax === null || uMax <= 0) {
            return 'uMax';
        }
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
    const metaErr = badMeta(model.meta);
    if (metaErr !== null) {
        return metaErr;
    }
    const plant = model.plant;
    if (!plant || typeof plant !== 'object' || !Object.prototype.hasOwnProperty.call(PLANTS, plant.type)) {
        return 'plant type';
    }
    const bad = badParam(plant, PLANTS[plant.type]) || badPlantExtras(plant) || badCoords(plant);
    if (bad !== null) {
        return 'plant ' + bad;
    }
    for (const key of PLANTS[plant.type].ms) {
        const minimum = key === 'deadMs' ? 0 : 5 * model.meta.dtMs;
        if (plant[key] < minimum || (key === 'deadMs' && plant[key] % model.meta.dtMs !== 0)) {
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
 * Check the target endpoint of a link.
 *
 * @param {object} to parsed endpoint {id, port}
 * @param {string} label error prefix
 * @param {Map<string, object>} nodes block ids
 * @param {Set<string>} used occupied input keys
 * @returns {(string|null)}
 */
function badLinkTarget(to, label, nodes, used) {
    const target = nodes.get(to.id);
    if (to.id !== PLANT_ID && !target) {
        return label;
    }
    const inputs = target && target.type === 'sum' ? target.signs.length : 1;
    const isSource = to.id !== PLANT_ID && BLOCKS[target.type].source;
    if (isSource || to.port > inputs || (to.port === 0 && inputs > 1)) {
        return label + ' target';
    }
    const key = to.id + '.' + Math.max(to.port, 1);
    if (used.has(key)) {
        return label + ' duplicate input';
    }
    used.add(key);
    return null;
}

/**
 * Check one link entry.
 *
 * @param {*} link [from, to] or [from, to, label]
 * @param {string} label error prefix
 * @param {Map<string, object>} nodes block ids
 * @param {Set<string>} used occupied input keys
 * @returns {(string|null)}
 */
function badLink(link, label, nodes, used) {
    const okLen = Array.isArray(link) && (link.length === 2 || link.length === 3);
    if (!okLen || (link.length === 3 && (typeof link[2] !== 'string' || link[2].length > MAX_SIGNAL_LABEL))) {
        return label;
    }
    const from = endpoint(link[0]);
    const to = from ? endpoint(link[1]) : null;
    if (!from || !to || from.port !== 0 || (from.id !== PLANT_ID && !nodes.has(from.id))) {
        return label;
    }
    return badLinkTarget(to, label, nodes, used);
}

/**
 * Check the links.
 *
 * @param {Array} links list of [from, to] or [from, to, label]
 * @param {Map<string, object>} nodes block ids
 * @returns {(string|null)}
 */
function badLinks(links, nodes) {
    const used = new Set();
    for (let i = 0; i < links.length; i++) {
        const err = badLink(links[i], 'link ' + (i + 1), nodes, used);
        if (err !== null) {
            return err;
        }
    }
    return null;
}

/**
 * Check sensorbench.samples array.
 *
 * @param {*} samples recorded samples
 * @returns {(string|null)}
 */
function badBenchSamples(samples) {
    if (!Array.isArray(samples) || samples.length > 200) {
        return 'sensorbench samples';
    }
    for (const s of samples) {
        if (!s || typeof s !== 'object' || parseQ(s.x) === null || parseQ(s.y) === null) {
            return 'sensorbench samples';
        }
        if (s.dir !== undefined && s.dir !== 'up' && s.dir !== 'down') {
            return 'sensorbench samples';
        }
    }
    return null;
}

/**
 * Check optional sensorbench section.
 *
 * @param {*} sb model.sensorbench
 * @returns {(string|null)}
 */
function badSensorbench(sb) {
    if (!sb || typeof sb !== 'object' || Array.isArray(sb)) {
        return 'sensorbench';
    }
    if (sb.samples !== undefined) {
        const sErr = badBenchSamples(sb.samples);
        if (sErr !== null) {
            return sErr;
        }
    }
    if (sb.sensitivity !== undefined && parseQ(sb.sensitivity) === null) {
        return 'sensorbench sensitivity';
    }
    if (sb.hysteresis !== undefined && parseQ(sb.hysteresis) === null) {
        return 'sensorbench hysteresis';
    }
    if (sb.selectedKind !== undefined && !SENSOR_KINDS.includes(sb.selectedKind)) {
        return 'sensorbench selectedKind';
    }
    if (sb.faultGuess !== undefined && !FAULT_TYPES.includes(sb.faultGuess)) {
        return 'sensorbench faultGuess';
    }
    if (sb.replaced !== undefined && typeof sb.replaced !== 'boolean') {
        return 'sensorbench replaced';
    }
    return null;
}

/**
 * Check optional constraints section.
 *
 * @param {*} con model.constraints
 * @returns {(string|null)}
 */
function badConstraints(con) {
    if (!con || typeof con !== 'object' || Array.isArray(con)) {
        return 'constraints';
    }
    if (con.locked !== undefined && (!Array.isArray(con.locked) || con.locked.some((id) => typeof id !== 'string'))) {
        return 'constraints locked';
    }
    if (con.mode !== undefined && !MODES.includes(con.mode)) {
        return 'constraints mode';
    }
    if (con.hideAnalysis !== undefined && typeof con.hideAnalysis !== 'boolean') {
        return 'constraints hideAnalysis';
    }
    if (con.hideFault !== undefined && typeof con.hideFault !== 'boolean') {
        return 'constraints hideFault';
    }
    return null;
}

/**
 * Check optional wiring section (measuring-chain installation exercise).
 *
 * @param {*} w model.wiring
 * @returns {(string|null)}
 */
function badWiring(w) {
    if (!w || typeof w !== 'object' || Array.isArray(w)) {
        return 'wiring';
    }
    if (!WIRING_STANDARDS.includes(w.standard)) {
        return 'wiring standard';
    }
    if (w.supplyV !== 12 && w.supplyV !== 24) {
        return 'wiring supplyV';
    }
    if (w.selectedRange !== undefined && !WIRING_STANDARDS.includes(w.selectedRange)) {
        return 'wiring selectedRange';
    }
    if (!Array.isArray(w.connections) || w.connections.length > 20) {
        return 'wiring connections';
    }
    for (const pair of w.connections) {
        if (!Array.isArray(pair) || pair.length !== 2
            || !WIRING_TERMINALS.includes(pair[0]) || !WIRING_TERMINALS.includes(pair[1]) || pair[0] === pair[1]) {
            return 'wiring connections';
        }
    }
    return null;
}

/**
 * Check optional lab report section.
 *
 * @param {*} rep model.report
 * @returns {(string|null)}
 */
function badReport(rep) {
    if (!rep || typeof rep !== 'object' || Array.isArray(rep)) {
        return 'report';
    }
    if (rep.conclusion !== undefined && (typeof rep.conclusion !== 'string' || rep.conclusion.length > 4000)) {
        return 'report conclusion';
    }
    return null;
}

/**
 * Check optional classification, constraints, sensorbench, wiring and report sections.
 *
 * @param {object} model parsed JSON
 * @returns {(string|null)}
 */
function badExtras(model) {
    if (model.classification !== undefined) {
        const cls = model.classification;
        if (!cls || typeof cls !== 'object' || Array.isArray(cls)) {
            return 'classification';
        }
        for (const [key, allowed] of Object.entries(CLASSIFICATION)) {
            if (cls[key] !== undefined && !allowed.includes(cls[key])) {
                return 'classification ' + key;
            }
        }
    }
    const checks = [
        [model.constraints, badConstraints],
        [model.sensorbench, badSensorbench],
        [model.wiring, badWiring],
        [model.report, badReport],
    ];
    for (const [val, fn] of checks) {
        if (val !== undefined) {
            const err = fn(val);
            if (err !== null) {
                return err;
            }
        }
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
    links.forEach((link) => {
        const a = endpoint(link[0]).id;
        const b = endpoint(link[1]).id;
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
    if (hasAlgebraicLoop(model.links)) {
        return 'algebraic loop';
    }
    return badExtras(model);
}

/**
 * Reachable node ids starting from one node (not including start unless there is a non-empty path back to it).
 *
 * @param {Map<string, string[]>} adj adjacency list
 * @param {string} start starting node id
 * @param {boolean} stopAtPlant do not traverse out of PLANT_ID after starting
 * @returns {Set<string>}
 */
function reachable(adj, start, stopAtPlant) {
    const seen = new Set();
    const queue = (adj.get(start) || []).slice();
    while (queue.length > 0) {
        const cur = queue.shift();
        if (seen.has(cur)) {
            continue;
        }
        seen.add(cur);
        if (!stopAtPlant || cur !== PLANT_ID) {
            (adj.get(cur) || []).forEach((n) => queue.push(n));
        }
    }
    return seen;
}

/**
 * Structural topology analysis of a valid controllab-v1 model.
 *
 * @param {object} model valid model
 * @returns {{closedLoop: boolean, negativeFeedback: boolean, hasSourceToPlant: boolean}}
 */
export function analyzeTopology(model) {
    const adj = new Map();
    const edges = model.links.map((link) => {
        const a = endpoint(link[0]).id;
        const t = endpoint(link[1]);
        adj.set(a, (adj.get(a) || []).concat(t.id));
        return {from: a, to: t.id, port: Math.max(t.port, 1)};
    });
    const fromPlant = reachable(adj, PLANT_ID, true);
    const closedLoop = fromPlant.has(PLANT_ID);
    const byId = new Map(model.blocks.map((b) => [b.id, b]));
    let negativeFeedback = false;
    if (closedLoop) {
        for (const edge of edges) {
            const target = byId.get(edge.to);
            const isMinus = target && target.type === 'sum' && target.signs[edge.port - 1] === '-';
            if (isMinus && (edge.from === PLANT_ID || fromPlant.has(edge.from))) {
                if (reachable(adj, target.id, true).has(PLANT_ID)) {
                    negativeFeedback = true;
                    break;
                }
            }
        }
    }
    const hasSourceToPlant = model.blocks.some(
        (b) => BLOCKS[b.type].source && reachable(adj, b.id, true).has(PLANT_ID)
    );
    return {closedLoop, negativeFeedback, hasSourceToPlant};
}

/**
 * Text of one parameter for the tables: a list as "0..100", an object as one entry per field ("load.atMs=3000").
 *
 * @param {string} key parameter name
 * @param {*} value parameter value
 * @returns {string}
 */
function paramText(key, value) {
    if (Array.isArray(value)) {
        return key + '=' + value.join('..');
    }
    if (value !== null && typeof value === 'object') {
        return Object.entries(value).map(([name, inner]) => paramText(key + '.' + name, inner)).join(', ');
    }
    return key + '=' + value;
}

/**
 * Rows for a table of the system: every block and the plant with its parameters as text.
 *
 * @param {object} model valid model
 * @returns {object[]} {id, type, params}
 */
export function describe(model) {
    const skip = new Set(['id', 'type', 'x', 'y']);
    const text = (node) => Object.entries(node)
        .filter(([key]) => !skip.has(key))
        .map(([key, value]) => paramText(key, value))
        .join(', ');
    const rows = model.blocks.map((block) => ({id: block.id, type: block.type, params: text(block)}));
    rows.push({id: PLANT_ID, type: PLANT_ID, params: text(model.plant) + ' (' + model.plant.type + ')'});
    return rows;
}
