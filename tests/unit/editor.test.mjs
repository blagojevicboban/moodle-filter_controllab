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
 * Node unit tests for Phase A editor modules: history, modelops, topology analysis and wire obstacle avoidance.
 *
 * @module     filter_controllab/tests/editor.test
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTopology} from '../../amd/src/engine/model-lazy.js';
import {layout} from '../../amd/src/ui/diagram-lazy.js';
import {History} from '../../amd/src/ui/history-lazy.js';
import {
    addBlock, clearLayout, connectPorts, moveBlock, removeBlock,
    removeLink, setClassification, setLinkLabel, updateBlockParam,
} from '../../amd/src/ui/modelops-lazy.js';
import {findPreset, PRESETS} from '../../amd/src/ui/presets-lazy.js';

const openBase = () => JSON.parse(JSON.stringify(findPreset('p01_open_loop').program));

test('analyzeTopology distinguishes open loop, closed loop and negative feedback', () => {
    assert.deepEqual(analyzeTopology(findPreset('p01_open_loop').program), {
        closedLoop: false, negativeFeedback: false, hasSourceToPlant: true,
    });
    assert.deepEqual(analyzeTopology(findPreset('p02_closed_p').program), {
        closedLoop: true, negativeFeedback: true, hasSourceToPlant: true,
    });
    assert.deepEqual(analyzeTopology(findPreset('p05_steam_boiler').program), {
        closedLoop: true, negativeFeedback: true, hasSourceToPlant: true,
    });
    assert.deepEqual(analyzeTopology(findPreset('p06_complete_loop').program), {
        closedLoop: false, negativeFeedback: false, hasSourceToPlant: false,
    });
});

test('History supports push, undo, redo and drops undone branch on new push', () => {
    const h = new History();
    h.reset({v: 1});
    assert.equal(h.canUndo(), false);
    assert.equal(h.canRedo(), false);
    h.push({v: 2});
    h.push({v: 3});
    assert.equal(h.canUndo(), true);
    assert.deepEqual(h.undo(), {v: 2});
    assert.equal(h.canRedo(), true);
    assert.deepEqual(h.redo(), {v: 3});
    assert.deepEqual(h.undo(), {v: 2});
    h.push({v: 4});
    assert.equal(h.canRedo(), false);
    assert.deepEqual(h.undo(), {v: 2});
});

test('modelops add, connect, label, move, update, delete and respect locks', () => {
    let m = JSON.parse(JSON.stringify(findPreset('p06_complete_loop').program));
    assert.equal(removeBlock(m, 'sp').ok, false);
    assert.equal(removeBlock(m, 'plant').ok, false);

    const addedSum = addBlock(m, 'sum');
    assert.equal(addedSum.ok, true);
    m = addedSum.model;
    const sumId = addedSum.id;

    const addedGain = addBlock(m, 'gain');
    assert.equal(addedGain.ok, true);
    m = addedGain.model;
    const gainId = addedGain.id;

    m = connectPorts(m, 'sp', sumId, 1).model;
    m = connectPorts(m, sumId, gainId, 1).model;
    m = connectPorts(m, gainId, 'plant', 1).model;
    m = connectPorts(m, 'plant', sumId, 2).model;
    assert.deepEqual(analyzeTopology(m), {closedLoop: true, negativeFeedback: true, hasSourceToPlant: true});

    // Rejects algebraic loop (gain back to sum directly).
    const bad = connectPorts(m, gainId, sumId, 2);
    assert.equal(bad.ok, false);
    assert.equal(bad.error, 'algebraic loop');

    // Signal label and parameter update.
    m = setLinkLabel(m, 0, 'w(t)').model;
    assert.equal(m.links[0][2], 'w(t)');
    m = updateBlockParam(m, gainId, 'k', '3.5').model;
    assert.equal(m.blocks.find((b) => b.id === gainId).k, '3.5');

    // Move and clearLayout.
    m = moveBlock(m, gainId, 315, 108).model;
    assert.equal(m.blocks.find((b) => b.id === gainId).x, 320);
    assert.equal(m.blocks.find((b) => b.id === gainId).y, 100);
    m = clearLayout(m);
    assert.equal(m.blocks.find((b) => b.id === gainId).x, undefined);

    // Classification and link/block deletion.
    m = setClassification(m, 'loop', 'closed').model;
    assert.equal(m.classification.loop, 'closed');
    m = removeLink(m, 0).model;
    assert.equal(m.links.length, 3);
    m = removeBlock(m, gainId).model;
    assert.equal(m.blocks.some((b) => b.id === gainId), false);
});

test('routed wires never cross through any block body across all presets and skip-layer graphs', () => {
    const crossesBox = (p1, p2, n) => {
        if (p1[1] === p2[1]) {
            const y = p1[1];
            if (y <= n.y || y >= n.y + n.h) {
                return false;
            }
            const lo = Math.min(p1[0], p2[0]);
            const hi = Math.max(p1[0], p2[0]);
            return Math.min(hi, n.x + n.w) > Math.max(lo, n.x);
        }
        const x = p1[0];
        if (x <= n.x || x >= n.x + n.w) {
            return false;
        }
        const lo = Math.min(p1[1], p2[1]);
        const hi = Math.max(p1[1], p2[1]);
        return Math.min(hi, n.y + n.h) > Math.max(lo, n.y);
    };

    // Build a skip-layer diagram where a block sits directly between source and target.
    const skipModel = openBase();
    skipModel.blocks.push({id: 'mid', type: 'gain', k: '1', x: 240, y: 24});
    skipModel.blocks[0].x = 24;
    skipModel.blocks[0].y = 24;
    skipModel.plant.x = 460;
    skipModel.plant.y = 24;

    const models = PRESETS.map((p) => ({name: p.id, model: p.program})).concat([{name: 'skip-layer', model: skipModel}]);
    for (const {name, model} of models) {
        const lay = layout(model);
        for (const edge of lay.edges) {
            for (let i = 1; i < edge.points.length; i++) {
                for (const node of lay.nodes) {
                    assert.equal(
                        crossesBox(edge.points[i - 1], edge.points[i], node),
                        false,
                        name + ' wire ' + edge.from + '->' + edge.to + ' crossed ' + node.id
                    );
                }
            }
        }
    }
});
