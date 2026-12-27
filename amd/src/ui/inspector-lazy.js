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
 * Property inspector for a selected block or wire in the ControlLab diagram editor.
 *
 * Uses DOM elements (no innerHTML) for the small dynamic parameter fields.
 *
 * @module     filter_controllab/ui/inspector-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {BLOCKS, PLANT_ID, PLANTS} from '../engine/model-lazy';
import {isLocked} from './modelops-lazy';
import {t} from './strings-lazy';

/**
 * Create a labeled input field.
 *
 * @param {string} labelText field label
 * @param {string} value initial value
 * @param {boolean} disabled read-only state
 * @param {Function} onCommit called with new string value on change
 * @param {string} [placeholder] optional placeholder
 * @returns {HTMLLabelElement}
 */
function textField(labelText, value, disabled, onCommit, placeholder = '') {
    const wrap = document.createElement('label');
    wrap.className = 'controllab-field';
    const caption = document.createElement('span');
    caption.textContent = labelText;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'form-control form-control-sm';
    input.value = String(value);
    input.disabled = disabled;
    if (placeholder) {
        input.placeholder = placeholder;
    }
    input.addEventListener('change', () => onCommit(input.value));
    wrap.append(caption, input);
    return wrap;
}

/**
 * Create an action button.
 *
 * @param {string} label button text
 * @param {string} className CSS class
 * @param {Function} onClick click handler
 * @returns {HTMLButtonElement}
 */
function actionButton(label, className, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = className;
    btn.textContent = label;
    btn.addEventListener('click', onClick);
    return btn;
}

/**
 * Render the inspector for a selected wire.
 *
 * @param {Element} container inspector container
 * @param {object} model current model
 * @param {number} edgeIndex selected link index
 * @param {object} actions {onSetLinkLabel, onRemoveLink, onClearSelection}
 */
function renderWireInspector(container, model, edgeIndex, actions) {
    const link = model.links[edgeIndex];
    if (!link) {
        container.classList.add('d-none');
        return;
    }
    const title = document.createElement('strong');
    title.className = 'controllab-inspector-title';
    title.textContent = t('wire_selected', link[0] + ' -> ' + link[1]);
    const labelInput = textField(
        t('signal_label'),
        link.length === 3 ? link[2] : '',
        false,
        (val) => actions.onSetLinkLabel(edgeIndex, val),
        t('signal_placeholder')
    );
    const delBtn = actionButton(t('delete_wire'), 'btn btn-sm btn-outline-danger', () => actions.onRemoveLink(edgeIndex));
    container.replaceChildren(title, labelInput, delBtn);
    container.classList.remove('d-none');
}

/**
 * Render the inspector for a selected block or plant.
 *
 * @param {Element} container inspector container
 * @param {object} model current model
 * @param {string} nodeId selected node id
 * @param {object} actions {onUpdateParam, onRemoveBlock}
 */
function renderNodeInspector(container, model, nodeId, actions) {
    const isPlant = nodeId === PLANT_ID;
    const node = isPlant ? model.plant : model.blocks.find((b) => b.id === nodeId);
    if (!node) {
        container.classList.add('d-none');
        return;
    }
    const locked = isLocked(model, nodeId);
    const items = [];
    const title = document.createElement('strong');
    title.className = 'controllab-inspector-title';
    title.textContent = nodeId + ' (' + t('block_' + (isPlant ? PLANT_ID : node.type)) + ')';
    items.push(title);

    if (locked) {
        const badge = document.createElement('span');
        badge.className = 'badge badge-secondary bg-secondary';
        badge.textContent = t('locked_block');
        items.push(badge);
    }

    const spec = isPlant ? PLANTS[node.type] : BLOCKS[node.type];
    spec.q.forEach((key) => {
        items.push(textField(key, node[key], locked, (val) => actions.onUpdateParam(nodeId, key, val.trim())));
    });
    spec.ms.forEach((key) => {
        items.push(textField(key, node[key], locked, (val) => {
            const num = Number(val.trim());
            actions.onUpdateParam(nodeId, key, Number.isInteger(num) ? num : val);
        }));
    });
    if (!isPlant && node.type === 'sum') {
        items.push(textField(t('sum_signs'), node.signs, locked, (val) => actions.onUpdateParam(nodeId, 'signs', val.trim())));
    }
    if (!isPlant && !locked) {
        items.push(actionButton(t('delete_block'), 'btn btn-sm btn-outline-danger', () => actions.onRemoveBlock(nodeId)));
    }
    container.replaceChildren(...items);
    container.classList.remove('d-none');
}

/**
 * Update the inspector panel for the current selection.
 *
 * @param {Element} container inspector container
 * @param {object} state {model, editable, selectedNode, selectedEdge}
 * @param {object} actions callbacks for mutations
 */
export function renderInspector(container, state, actions) {
    if (!container) {
        return;
    }
    container.replaceChildren();
    if (!state.editable || !state.model) {
        container.classList.add('d-none');
        return;
    }
    if (state.selectedEdge !== null) {
        renderWireInspector(container, state.model, state.selectedEdge, actions);
        return;
    }
    if (state.selectedNode !== null) {
        renderNodeInspector(container, state.model, state.selectedNode, actions);
        return;
    }
    container.classList.add('d-none');
}
