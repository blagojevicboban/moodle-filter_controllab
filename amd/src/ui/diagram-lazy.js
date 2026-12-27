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
 * Block diagram of a model: layout() computes boxes and routed orthogonal wires (pure, testable in Node), draw() paints
 * them as SVG with ports, signal labels and interactive hooks for the diagram editor.
 *
 * @module     filter_controllab/ui/diagram-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {BLOCKS, endpoint, PLANT_ID} from '../engine/model-lazy';
import {routeEdges} from './route-lazy';

export const NODE_W = 140;
export const NODE_H = 52;
export const GAP_X = 64;
export const GAP_Y = 28;
export const PAD = 24;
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
 * Number of input ports for a block.
 *
 * @param {object} block model block
 * @returns {number}
 */
function inputCount(block) {
    if (BLOCKS[block.type].source) {
        return 0;
    }
    return block.type === 'sum' ? block.signs.length : 1;
}

/**
 * Compute the layout of a valid model. Respects explicit integer x/y coordinates on nodes when present and falls back
 * to layered forward placement otherwise; routes all wires around node bodies via routeEdges().
 *
 * @param {object} model controllab-v1 model
 * @returns {object} {width, height, nodes, edges}
 */
export function layout(model) {
    const nodes = model.blocks.map((block) => ({
        id: block.id,
        kind: block.type,
        inputs: inputCount(block),
        signs: block.type === 'sum' ? block.signs : '',
        rawX: Number.isInteger(block.x) ? block.x : null,
        rawY: Number.isInteger(block.y) ? block.y : null,
    }));
    nodes.push({
        id: PLANT_ID,
        kind: PLANT_ID,
        inputs: 1,
        signs: '',
        rawX: Number.isInteger(model.plant.x) ? model.plant.x : null,
        rawY: Number.isInteger(model.plant.y) ? model.plant.y : null,
    });
    const edges = model.links.map((link, index) => {
        const target = endpoint(link[1]);
        return {
            index,
            from: endpoint(link[0]).id,
            to: target.id,
            port: Math.max(target.port, 1),
            label: link.length === 3 ? link[2] : '',
        };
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
        node.x = node.rawX !== null ? node.rawX : PAD + node.layer * (NODE_W + GAP_X);
        node.y = node.rawY !== null ? node.rawY : PAD + node.row * (NODE_H + GAP_Y);
        node.w = NODE_W;
        node.h = NODE_H;
    });
    edges.forEach((edge, index) => {
        edge.back = back.has(index);
    });
    const extra = routeEdges(nodes, edges);
    const maxNodeRight = Math.max(...nodes.map((n) => n.x + n.w));
    const maxNodeBottom = Math.max(...nodes.map((n) => n.y + n.h));
    return {
        width: Math.max(maxNodeRight, extra.right) + PAD,
        height: Math.max(maxNodeBottom, extra.bottom) + PAD,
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
 * Draw input and output ports of one node.
 *
 * @param {Element} group node SVG group
 * @param {object} node laid-out node
 * @param {object} opts drawing options
 */
function drawPorts(group, node, opts) {
    const interactive = Boolean(opts.interactive);
    const wireStart = opts.wireStart || null;
    const portLabel = opts.portLabel || ((dir, id, idx) => dir + ' ' + id + (idx ? '.' + idx : ''));

    for (let p = 1; p <= node.inputs; p++) {
        const py = Math.round(node.y + (node.h * p) / (node.inputs + 1));
        if (node.signs) {
            const sign = svgEl('text', {
                x: node.x + 11, y: py + 4, 'text-anchor': 'middle', 'class': 'controllab-port-sign',
            });
            sign.textContent = node.signs[p - 1];
            group.appendChild(sign);
        }
        const active = wireStart && wireStart.dir === 'in' && wireStart.nodeId === node.id && wireStart.port === p;
        const attrs = {
            cx: node.x, cy: py, r: interactive ? 6 : 3.5,
            'class': 'controllab-port controllab-port-in' + (active ? ' is-active' : ''),
            'data-port-dir': 'in', 'data-node-id': node.id, 'data-port-index': p,
        };
        if (interactive) {
            attrs.tabindex = '0';
            attrs.role = 'button';
            attrs['aria-label'] = portLabel('in', node.id, p);
        }
        group.appendChild(svgEl('circle', attrs));
    }
    const outY = Math.round(node.y + node.h / 2);
    const outActive = wireStart && wireStart.dir === 'out' && wireStart.nodeId === node.id;
    const outAttrs = {
        cx: node.x + node.w, cy: outY, r: interactive ? 6 : 3.5,
        'class': 'controllab-port controllab-port-out' + (outActive ? ' is-active' : ''),
        'data-port-dir': 'out', 'data-node-id': node.id, 'data-port-index': 0,
    };
    if (interactive) {
        outAttrs.tabindex = '0';
        outAttrs.role = 'button';
        outAttrs['aria-label'] = portLabel('out', node.id, 0);
    }
    group.appendChild(svgEl('circle', outAttrs));
}

/**
 * Draw a layout into a container.
 *
 * @param {Element} container element to fill
 * @param {object} lay result of layout()
 * @param {Function} typeLabel kind -> text under the block id
 * @param {string} label accessible name of the diagram
 * @param {object} [opts] {interactive, selectedNode, selectedEdge, wireStart, lockedIds, portLabel, arrowId}
 */
export function draw(container, lay, typeLabel, label, opts = {}) {
    const arrowId = opts.arrowId || 'controllab-arrow';
    const locked = new Set(opts.lockedIds || []);
    const svg = svgEl('svg', {
        viewBox: '0 0 ' + lay.width + ' ' + lay.height, width: lay.width, height: lay.height,
        'class': 'controllab-diagram' + (opts.interactive ? ' is-interactive' : ''),
        role: 'img', 'aria-label': label,
    });
    const defs = svgEl('defs');
    const marker = svgEl('marker', {
        id: arrowId, viewBox: '0 0 8 8', refX: 8, refY: 4, markerWidth: 8, markerHeight: 8, orient: 'auto',
    });
    marker.appendChild(svgEl('path', {d: 'M0,0 L8,4 L0,8 z', 'class': 'controllab-arrowhead'}));
    defs.appendChild(marker);
    svg.appendChild(defs);

    lay.edges.forEach((edge) => {
        const pts = edge.points.map((p) => p.join(',')).join(' ');
        const selected = opts.selectedEdge === edge.index;
        const g = svgEl('g', {
            'class': 'controllab-edge' + (selected ? ' is-selected' : ''),
            'data-edge-index': edge.index,
        });
        if (opts.interactive) {
            g.appendChild(svgEl('polyline', {
                points: pts, 'class': 'controllab-wire-hit', 'data-edge-index': edge.index,
            }));
        }
        g.appendChild(svgEl('polyline', {
            points: pts,
            'class': 'controllab-wire' + (edge.back ? ' is-feedback' : '') + (selected ? ' is-selected' : ''),
            'marker-end': 'url(#' + arrowId + ')',
        }));
        if (edge.label && edge.labelPos) {
            const lbl = svgEl('text', {
                x: edge.labelPos.x, y: edge.labelPos.y, 'text-anchor': 'middle', 'class': 'controllab-wire-label',
            });
            lbl.textContent = edge.label;
            g.appendChild(lbl);
        }
        svg.appendChild(g);
    });

    lay.nodes.forEach((node) => {
        const isSelected = opts.selectedNode === node.id;
        const isLocked = locked.has(node.id);
        const cls = 'controllab-node controllab-node-' + node.kind
            + (isSelected ? ' is-selected' : '') + (isLocked ? ' is-locked' : '');
        const group = svgEl('g', {'class': cls, 'data-node-id': node.id});
        const rectAttrs = {x: node.x, y: node.y, width: node.w, height: node.h, rx: 6, 'data-node-body': node.id};
        if (opts.interactive) {
            rectAttrs.tabindex = '0';
            rectAttrs.role = 'button';
            rectAttrs['aria-label'] = node.id + ', ' + typeLabel(node.kind);
        }
        group.appendChild(svgEl('rect', rectAttrs));
        const cx = node.x + node.w / 2;
        const id = svgEl('text', {x: cx, y: node.y + 22, 'text-anchor': 'middle', 'class': 'controllab-node-id'});
        id.textContent = node.id;
        const type = svgEl('text', {x: cx, y: node.y + 40, 'text-anchor': 'middle', 'class': 'controllab-node-type'});
        type.textContent = typeLabel(node.kind);
        group.append(id, type);
        drawPorts(group, node, opts);
        svg.appendChild(group);
    });
    container.replaceChildren(svg);
}
