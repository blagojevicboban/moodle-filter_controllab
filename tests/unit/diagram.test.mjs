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
 * Node unit tests for the block diagram layout: columns, feedback channels and wire geometry.
 *
 * @module     filter_controllab/tests/diagram.test
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {layout, NODE_W, NODE_H} from '../../amd/src/ui/diagram-lazy.js';
import {PRESETS} from '../../amd/src/ui/presets-lazy.js';

const find = (lay, id) => lay.nodes.find((n) => n.id === id);
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('the open loop is a row of two blocks', () => {
    const lay = layout(PRESETS[0].program);
    assert.equal(find(lay, 'sp').layer, 0);
    assert.equal(find(lay, 'plant').layer, 1);
    assert.equal(lay.edges.length, 1);
    assert.equal(lay.edges[0].back, false);
});

test('the closed loop has one feedback wire, drawn below the blocks', () => {
    const lay = layout(PRESETS.find((p) => p.id === 'p02_closed_p').program);
    const layers = ['sp', 'sum', 'reg', 'plant', 'pv'].map((id) => find(lay, id).layer);
    assert.deepEqual(layers, [0, 1, 2, 3, 4]);
    const back = lay.edges.filter((e) => e.back);
    assert.equal(back.length, 1);
    assert.equal(back[0].from, 'pv');
    assert.equal(back[0].to, 'sum');
    const bottom = Math.max(...lay.nodes.map((n) => n.y + n.h));
    assert.ok(Math.min(...back[0].points.slice(2, 4).map((p) => p[1])) > bottom);
});

test('every wire is orthogonal, starts at a source and ends at a target, and no blocks overlap', () => {
    for (const preset of PRESETS) {
        const lay = layout(preset.program);
        lay.nodes.forEach((a, i) => lay.nodes.slice(i + 1).forEach((b) => assert.ok(!overlap(a, b), preset.id)));
        for (const edge of lay.edges) {
            const from = find(lay, edge.from);
            const to = find(lay, edge.to);
            const first = edge.points[0];
            const last = edge.points[edge.points.length - 1];
            assert.equal(first[0], from.x + NODE_W, preset.id);
            assert.ok(first[1] > from.y && first[1] < from.y + NODE_H, preset.id);
            assert.equal(last[0], to.x, preset.id);
            assert.ok(last[1] > to.y && last[1] < to.y + NODE_H, preset.id);
            edge.points.slice(1).forEach((p, i) => {
                assert.ok(p[0] === edge.points[i][0] || p[1] === edge.points[i][1], preset.id + ' ' + edge.from + '>' + edge.to);
            });
        }
        assert.ok(lay.width > 0 && lay.height > 0);
    }
});

test('the two inputs of a summing point use different heights', () => {
    const lay = layout(PRESETS.find((p) => p.id === 'p02_closed_p').program);
    const ends = lay.edges.filter((e) => e.to === 'sum').map((e) => e.points[e.points.length - 1][1]);
    assert.equal(new Set(ends).size, 2);
});
