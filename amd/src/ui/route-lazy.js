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
 * Orthogonal wire routing for ControlLab block diagrams (same sparse-grid A* principle as LogicLab's dcroute.js).
 *
 * Each wire exits the source block on the right with a short horizontal stub, routes through channels around all block
 * bodies, and enters the target block's input port on the left. Pure geometry (no DOM), testable in Node.
 *
 * @module     filter_controllab/ui/route-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

const STUB = 16;
const MARGIN = 12;
const CHANNEL = 14;
const BEND_COST = 18;
const BODY_COST = 10000;
const BODY_LENGTH_COST = 40;
const OVERLAP_COST = 60;
const CROSS_COST = 200;

/**
 * Axis-aligned segments of a point list [[x, y], ...].
 *
 * @param {Array<number[]>} pts polyline points
 * @returns {Array<{x1: number, y1: number, x2: number, y2: number}>}
 */
function toSegments(pts) {
    const out = [];
    for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        if (a[0] !== b[0] || a[1] !== b[1]) {
            out.push({x1: a[0], y1: a[1], x2: b[0], y2: b[1]});
        }
    }
    return out;
}

/**
 * Length of an axis-aligned segment that lies strictly inside a rectangle.
 *
 * @param {{x1: number, y1: number, x2: number, y2: number}} s segment
 * @param {{x1: number, y1: number, x2: number, y2: number}} r rectangle
 * @returns {number}
 */
function insideLength(s, r) {
    if (s.y1 === s.y2) {
        if (s.y1 <= r.y1 || s.y1 >= r.y2) {
            return 0;
        }
        return Math.max(0, Math.min(Math.max(s.x1, s.x2), r.x2) - Math.max(Math.min(s.x1, s.x2), r.x1));
    }
    if (s.x1 <= r.x1 || s.x1 >= r.x2) {
        return 0;
    }
    return Math.max(0, Math.min(Math.max(s.y1, s.y2), r.y2) - Math.max(Math.min(s.y1, s.y2), r.y1));
}

/**
 * Penalty for overlapping or crossing already-routed wires.
 *
 * @param {{x1: number, y1: number, x2: number, y2: number}} s candidate segment
 * @param {Array<{x1: number, y1: number, x2: number, y2: number}>} taken routed segments
 * @returns {number}
 */
function wirePenalty(s, taken) {
    const horiz = s.y1 === s.y2;
    const lo = horiz ? Math.min(s.x1, s.x2) : Math.min(s.y1, s.y2);
    const hi = horiz ? Math.max(s.x1, s.x2) : Math.max(s.y1, s.y2);
    const at = horiz ? s.y1 : s.x1;
    let total = 0;
    for (const o of taken) {
        const oHoriz = o.y1 === o.y2;
        const oLo = oHoriz ? Math.min(o.x1, o.x2) : Math.min(o.y1, o.y2);
        const oHi = oHoriz ? Math.max(o.x1, o.x2) : Math.max(o.y1, o.y2);
        const oAt = oHoriz ? o.y1 : o.x1;
        if (horiz === oHoriz) {
            if (at === oAt && Math.min(hi, oHi) > Math.max(lo, oLo)) {
                total += OVERLAP_COST;
            }
        } else if (oAt > lo && oAt < hi && at > oLo && at < oHi) {
            total += CROSS_COST;
        }
    }
    return total;
}

/**
 * Total penalty of a candidate grid step.
 *
 * @param {{x1: number, y1: number, x2: number, y2: number}} seg segment
 * @param {Array<{x1: number, y1: number, x2: number, y2: number}>} boxes obstacle rectangles
 * @param {Array<{x1: number, y1: number, x2: number, y2: number}>} taken routed wire segments
 * @returns {number}
 */
function segmentCost(seg, boxes, taken) {
    let cost = Math.abs(seg.x2 - seg.x1) + Math.abs(seg.y2 - seg.y1);
    for (const box of boxes) {
        const inside = insideLength(seg, box);
        if (inside > 0) {
            cost += BODY_COST + BODY_LENGTH_COST * inside;
        }
    }
    return cost + wirePenalty(seg, taken);
}

/**
 * Unique sorted numbers.
 *
 * @param {number[]} values numbers
 * @returns {number[]}
 */
function sortedUnique(values) {
    return [...new Set(values.map((v) => Math.round(v)))].sort((a, b) => a - b);
}

/**
 * Build the sparse orthogonal routing grid from node rectangles and port stubs.
 *
 * @param {object[]} nodes laid-out nodes {x, y, w, h}
 * @param {object[]} endpoints stub endpoints [{sx, sy, tx, ty}]
 * @param {number} feedbackCount number of feedback edges
 * @returns {{xs: number[], ys: number[], bottom: number}}
 */
function buildGrid(nodes, endpoints, feedbackCount) {
    const xs = [];
    const ys = [];
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const n of nodes) {
        minX = Math.min(minX, n.x);
        maxX = Math.max(maxX, n.x + n.w);
        minY = Math.min(minY, n.y);
        maxY = Math.max(maxY, n.y + n.h);
        xs.push(n.x - MARGIN, n.x + n.w + MARGIN);
        ys.push(n.y - MARGIN, n.y + n.h + MARGIN);
    }
    xs.push(Math.max(4, minX - STUB - MARGIN), maxX + STUB + MARGIN);
    ys.push(Math.max(4, minY - MARGIN));
    for (let i = 1; i <= Math.max(1, feedbackCount); i++) {
        ys.push(maxY + CHANNEL * i);
    }
    for (const ep of endpoints) {
        xs.push(ep.sx, ep.tx);
        ys.push(ep.sy, ep.ty);
    }
    const uxs = sortedUnique(xs);
    const uys = sortedUnique(ys);
    // Add midpoints between neighbouring channels for clean spacing.
    const extraX = [];
    for (let i = 1; i < uxs.length; i++) {
        if (uxs[i] - uxs[i - 1] >= 24) {
            extraX.push(Math.round((uxs[i] + uxs[i - 1]) / 2));
        }
    }
    const extraY = [];
    for (let i = 1; i < uys.length; i++) {
        if (uys[i] - uys[i - 1] >= 24) {
            extraY.push(Math.round((uys[i] + uys[i - 1]) / 2));
        }
    }
    return {
        xs: sortedUnique(uxs.concat(extraX)),
        ys: sortedUnique(uys.concat(extraY)),
        bottom: maxY + CHANNEL * Math.max(1, feedbackCount),
    };
}

/**
 * Simplify a polyline by removing duplicate and collinear intermediate points.
 *
 * @param {Array<number[]>} pts raw points
 * @returns {Array<number[]>}
 */
function simplify(pts) {
    const dedup = pts.filter((p, i, all) => i === 0 || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]);
    const out = [];
    for (let i = 0; i < dedup.length; i++) {
        const prev = out[out.length - 1];
        const cur = dedup[i];
        const next = dedup[i + 1];
        if (prev && next) {
            const sameX = prev[0] === cur[0] && cur[0] === next[0];
            const sameY = prev[1] === cur[1] && cur[1] === next[1];
            if (sameX || sameY) {
                continue;
            }
        }
        out.push(cur);
    }
    return out;
}

/**
 * A* search on the sparse orthogonal grid between (startIx, startIy) and (goalIx, goalIy).
 *
 * @param {number[]} xs grid X coordinates
 * @param {number[]} ys grid Y coordinates
 * @param {{ix: number, iy: number}} start start grid index
 * @param {{ix: number, iy: number}} goal goal grid index
 * @param {Array<{x1: number, y1: number, x2: number, y2: number}>} boxes obstacle boxes
 * @param {Array<{x1: number, y1: number, x2: number, y2: number}>} taken already routed segments
 * @returns {Array<number[]>} polyline points
 */
function astar(xs, ys, start, goal, boxes, taken) {
    const gx = xs[goal.ix];
    const gy = ys[goal.iy];
    const dirs = [[1, 0, 1], [-1, 0, 2], [0, 1, 3], [0, -1, 4]];
    const key = (ix, iy, d) => ((ix * ys.length + iy) * 5) + d;
    const startKey = key(start.ix, start.iy, 1);
    const bestG = new Map([[startKey, 0]]);
    const parent = new Map();
    const open = [{ix: start.ix, iy: start.iy, dir: 1, g: 0, f: Math.abs(xs[start.ix] - gx) + Math.abs(ys[start.iy] - gy)}];
    const closed = new Set();

    while (open.length > 0) {
        let bestIdx = 0;
        for (let i = 1; i < open.length; i++) {
            if (open[i].f < open[bestIdx].f) {
                bestIdx = i;
            }
        }
        const cur = open.splice(bestIdx, 1)[0];
        const ck = key(cur.ix, cur.iy, cur.dir);
        if (closed.has(ck)) {
            continue;
        }
        closed.add(ck);
        if (cur.ix === goal.ix && cur.iy === goal.iy) {
            const path = [];
            let trace = ck;
            let state = cur;
            while (state) {
                path.push([xs[state.ix], ys[state.iy]]);
                const prev = parent.get(trace);
                trace = prev ? prev.k : null;
                state = prev ? prev.s : null;
            }
            return path.reverse();
        }
        for (const [dx, dy, ndir] of dirs) {
            const nix = cur.ix + dx;
            const niy = cur.iy + dy;
            if (nix < 0 || nix >= xs.length || niy < 0 || niy >= ys.length) {
                continue;
            }
            const nk = key(nix, niy, ndir);
            if (closed.has(nk)) {
                continue;
            }
            const seg = {x1: xs[cur.ix], y1: ys[cur.iy], x2: xs[nix], y2: ys[niy]};
            const bend = ndir !== cur.dir ? BEND_COST : 0;
            const ng = cur.g + segmentCost(seg, boxes, taken) + bend;
            if (ng < (bestG.get(nk) ?? Infinity)) {
                bestG.set(nk, ng);
                parent.set(nk, {k: ck, s: cur});
                const h = Math.abs(xs[nix] - gx) + Math.abs(ys[niy] - gy);
                open.push({ix: nix, iy: niy, dir: ndir, g: ng, f: ng + h});
            }
        }
    }
    return [[xs[start.ix], ys[start.iy]], [gx, ys[start.iy]], [gx, gy]];
}

/**
 * Pick a clean label anchor on the longest horizontal segment (or longest segment overall) of a routed wire.
 *
 * @param {Array<number[]>} pts simplified points
 * @returns {{x: number, y: number}}
 */
function labelAnchor(pts) {
    let best = null;
    let bestScore = -1;
    for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const horiz = a[1] === b[1];
        const len = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);
        const score = len + (horiz ? 40 : 0);
        if (score > bestScore) {
            bestScore = score;
            best = {
                x: Math.round((a[0] + b[0]) / 2),
                y: Math.round((a[1] + b[1]) / 2) - (horiz ? 6 : 0),
            };
        }
    }
    return best || {x: pts[0][0], y: pts[0][1] - 6};
}

/**
 * Route all edges around the laid-out node rectangles without crossing through block bodies.
 *
 * @param {object[]} nodes [{id, x, y, w, h, inputs}]
 * @param {object[]} edges [{from, to, port, back, label}]
 * @returns {{bottom: number, right: number}} extra bounds needed by routed wires
 */
export function routeEdges(nodes, edges) {
    if (nodes.length === 0 || edges.length === 0) {
        return {bottom: 0, right: 0};
    }
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const boxes = nodes.map((n) => ({x1: n.x, y1: n.y, x2: n.x + n.w, y2: n.y + n.h}));
    const endpoints = edges.map((edge) => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        const pyFrom = Math.round(from.y + from.h / 2);
        const pyTo = Math.round(to.y + (to.h * edge.port) / (to.inputs + 1));
        return {
            pxFrom: from.x + from.w,
            pyFrom,
            sx: from.x + from.w + STUB,
            sy: pyFrom,
            tx: Math.max(4, to.x - STUB),
            ty: pyTo,
            pxTo: to.x,
            pyTo,
        };
    });
    const feedbackCount = edges.filter((e) => e.back).length;
    const grid = buildGrid(nodes, endpoints, feedbackCount);
    const taken = [];
    let maxRight = 0;
    let maxBottom = grid.bottom;

    edges.forEach((edge, i) => {
        const ep = endpoints[i];
        const start = {ix: grid.xs.indexOf(ep.sx), iy: grid.ys.indexOf(ep.sy)};
        const goal = {ix: grid.xs.indexOf(ep.tx), iy: grid.ys.indexOf(ep.ty)};
        const middle = astar(grid.xs, grid.ys, start, goal, boxes, taken);
        const raw = [[ep.pxFrom, ep.pyFrom], ...middle, [ep.pxTo, ep.pyTo]];
        edge.points = simplify(raw);
        edge.labelPos = labelAnchor(edge.points);
        for (const p of edge.points) {
            maxRight = Math.max(maxRight, p[0]);
            maxBottom = Math.max(maxBottom, p[1]);
        }
        toSegments(edge.points).forEach((seg) => taken.push(seg));
    });
    return {bottom: maxBottom, right: maxRight};
}
