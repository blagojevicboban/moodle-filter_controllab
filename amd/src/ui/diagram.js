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
 * Block diagram of a model: layout() computes boxes and orthogonal wires (pure, testable in Node), draw() paints them as
 * SVG. Blocks are placed in columns by the longest forward path; wires that go back (the feedback) run in channels below.
 *
 * @module     filter_controllab/ui/diagram
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {endpoint, PLANT_ID} from '../engine/model';

export const NODE_W = 140;
export const NODE_H = 52;
export const GAP_X = 60;
export const GAP_Y = 24;
export const PAD = 16;
const CHANNEL = 12;
const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Depth-first search that marks the edges closing a loop (the feedback wires) and gives a reverse postorder.
 *
 * @param {string[]} ids node ids in model order
 * @param {object[]} edges {from, to}
 * @returns {object} {back: Set of edge indexes, order: string[]}
 */
function search(ids, edges) {
    const state = new Map();
    const back = new Set();
    const post = [];
    const visit = (id) => {
        state.set(id, 1);
        edges.forEach((edge, index) => {
            if (edge.from !== id) {
                return;
            }
            if (state.get(edge.to) === 1) {
                back.add(index);
            } else if (!state.has(edge.to)) {
                visit(edge.to);
            }
        });
        state.set(id, 2);
        post.push(id);
    };
    const hasInput = new Set(edges.map((edge) => edge.to));
    ids.filter((id) => !hasInput.has(id)).concat(ids).forEach((id) => {
        if (!state.has(id)) {
            visit(id);
        }
    });
    return {back, order: post.reverse()};
}

/**
 * Compute the layout of a valid model.
 *
 * @param {object} model controllab-v1 model
 * @returns {object} {width, height, nodes: [{id, kind, x, y, w, h, layer, row}], edges: [{from, to, back, points}]}
 */
export function layout(model) {
    const nodes = model.blocks.map((block) => ({
        id: block.id, kind: block.type, inputs: block.type === 'sum' ? block.signs.length : 1,
    }));
    nodes.push({id: PLANT_ID, kind: PLANT_ID, inputs: 1});
    const edges = model.links.map(([from, to]) => {
        const target = endpoint(to);
        return {from: endpoint(from).id, to: target.id, port: Math.max(target.port, 1)};
    });
    const {back, order} = search(nodes.map((node) => node.id), edges);
    const byId = new Map(nodes.map((node) => [node.id, node]));
    nodes.forEach((node) => {
        node.layer = 0;
    });
    order.forEach((id) => {
        edges.forEach((edge, index) => {
            if (edge.from === id && !back.has(index)) {
                byId.get(edge.to).layer = Math.max(byId.get(edge.to).layer, byId.get(id).layer + 1);
            }
        });
    });
    const rows = new Map();
    nodes.forEach((node) => {
        node.row = rows.get(node.layer) || 0;
        rows.set(node.layer, node.row + 1);
        node.x = PAD + node.layer * (NODE_W + GAP_X);
        node.y = PAD + node.row * (NODE_H + GAP_Y);
        node.w = NODE_W;
        node.h = NODE_H;
    });
    const maxLayer = Math.max(...nodes.map((node) => node.layer));
    const maxRows = Math.max(...rows.values());
    const bodyBottom = PAD + maxRows * NODE_H + (maxRows - 1) * GAP_Y;
    let channel = 0;
    edges.forEach((edge, index) => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        const sy = from.y + from.h / 2;
        const ty = to.y + (to.h * edge.port) / (to.inputs + 1);
        edge.back = back.has(index);
        if (edge.back) {
            const cy = bodyBottom + CHANNEL * (++channel);
            const xs = from.x + from.w + GAP_X / 4;
            const xt = to.x - GAP_X / 2 + (edge.port - 1) * 6;
            edge.points = [[from.x + from.w, sy], [xs, sy], [xs, cy], [xt, cy], [xt, ty], [to.x, ty]];
        } else {
            const mx = to.x - GAP_X / 2 + (edge.port - 1) * 6;
            edge.points = [[from.x + from.w, sy], [mx, sy], [mx, ty], [to.x, ty]];
        }
        edge.points = edge.points.filter((p, i, all) => i === 0 || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]);
    });
    return {
        width: PAD * 2 + (maxLayer + 1) * NODE_W + maxLayer * GAP_X,
        height: bodyBottom + PAD + CHANNEL * (channel + 1),
        nodes,
        edges,
    };
}

/**
 * Create an SVG element.
 *
 * @param {string} name tag
 * @param {object} [attrs] attributes
 * @returns {Element}
 */
function svgEl(name, attrs = {}) {
    const el = document.createElementNS(SVG_NS, name);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, String(value)));
    return el;
}

/**
 * Draw a layout into a container.
 *
 * @param {Element} container element to fill
 * @param {object} lay result of layout()
 * @param {Function} typeLabel kind -> text under the block id
 * @param {string} label accessible name of the diagram
 */
export function draw(container, lay, typeLabel, label) {
    const svg = svgEl('svg', {
        viewBox: '0 0 ' + lay.width + ' ' + lay.height, width: lay.width, height: lay.height,
        'class': 'controllab-diagram', role: 'img', 'aria-label': label,
    });
    const defs = svgEl('defs');
    const marker = svgEl('marker', {
        id: 'controllab-arrow', viewBox: '0 0 8 8', refX: 8, refY: 4, markerWidth: 8, markerHeight: 8, orient: 'auto',
    });
    marker.appendChild(svgEl('path', {d: 'M0,0 L8,4 L0,8 z', 'class': 'controllab-arrowhead'}));
    defs.appendChild(marker);
    svg.appendChild(defs);
    lay.edges.forEach((edge) => {
        svg.appendChild(svgEl('polyline', {
            points: edge.points.map((p) => p.join(',')).join(' '), 'class': 'controllab-wire' + (edge.back ? ' is-feedback' : ''),
            'marker-end': 'url(#controllab-arrow)',
        }));
    });
    lay.nodes.forEach((node) => {
        const group = svgEl('g', {'class': 'controllab-node controllab-node-' + node.kind});
        group.appendChild(svgEl('rect', {x: node.x, y: node.y, width: node.w, height: node.h, rx: 6}));
        const cx = node.x + node.w / 2;
        const id = svgEl('text', {x: cx, y: node.y + 22, 'text-anchor': 'middle', 'class': 'controllab-node-id'});
        id.textContent = node.id;
        const type = svgEl('text', {x: cx, y: node.y + 40, 'text-anchor': 'middle', 'class': 'controllab-node-type'});
        type.textContent = typeLabel(node.kind);
        group.append(id, type);
        svg.appendChild(group);
    });
    container.replaceChildren(svg);
}
