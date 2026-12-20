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
 * Undo/redo snapshot stack for the ControlLab block diagram editor.
 *
 * @module     filter_controllab/ui/history-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

const MAX_STEPS = 50;

/**
 * Deep clone of a JSON-serialisable model.
 *
 * @param {object} value model
 * @returns {object}
 */
function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

export class History {
    /**
     * Create an empty history stack.
     */
    constructor() {
        this.stack = [];
        this.index = -1;
    }

    /**
     * Reset the stack to a single initial state.
     *
     * @param {object} state initial model
     */
    reset(state) {
        this.stack = [clone(state)];
        this.index = 0;
    }

    /**
     * Push a new state, dropping any undone future states.
     *
     * @param {object} state updated model
     */
    push(state) {
        this.stack = this.stack.slice(0, this.index + 1);
        this.stack.push(clone(state));
        if (this.stack.length > MAX_STEPS) {
            this.stack.shift();
        }
        this.index = this.stack.length - 1;
    }

    /**
     * True when undo() can step back.
     *
     * @returns {boolean}
     */
    canUndo() {
        return this.index > 0;
    }

    /**
     * True when redo() can step forward.
     *
     * @returns {boolean}
     */
    canRedo() {
        return this.index >= 0 && this.index < this.stack.length - 1;
    }

    /**
     * Step back one snapshot and return a clone, or null when at the beginning.
     *
     * @returns {(object|null)}
     */
    undo() {
        if (!this.canUndo()) {
            return null;
        }
        this.index--;
        return clone(this.stack[this.index]);
    }

    /**
     * Step forward one snapshot and return a clone, or null when at the latest state.
     *
     * @returns {(object|null)}
     */
    redo() {
        if (!this.canRedo()) {
            return null;
        }
        this.index++;
        return clone(this.stack[this.index]);
    }
}
