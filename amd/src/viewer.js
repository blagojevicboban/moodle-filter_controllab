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
 * Entry point of filter_controllab: mounts a workspace in every [data-controllab] container of the page.
 *
 * Attributes: data-preset (preset id), data-program (controllab-v1 JSON), data-mode ("sandbox" or "readonly"),
 * data-analyzer ("0" hides the monitor), data-presets ("0" hides the exercise menu).
 *
 * @module     filter_controllab/viewer
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {load} from './ui/langload';

/**
 * Program given in the data-program attribute, or null when missing or not JSON.
 *
 * @param {Element} node container
 * @returns {(object|null)}
 */
function embeddedProgram(node) {
    if (!node.dataset.program) {
        return null;
    }
    try {
        return JSON.parse(node.dataset.program);
    } catch (e) {
        return null;
    }
}

/**
 * Plain-text statement before a ControlLab embed.
 *
 * @param {Element} node
 * @returns {string}
 */
function taskOf(node) {
    const before = node.previousElementSibling;
    return before && /^(P|H[1-6]|DIV)$/.test(before.tagName) && !before.querySelector('[data-controllab]')
        ? before.textContent.trim().slice(0, 1500) : '';
}

/**
 * Mount the optional Lab Tutor character (local_labtutor) beside an editable ControlLab workspace.
 *
 * @param {Element} node
 * @param {object} workspace
 * @param {string} mode
 * @param {?object} tutor
 */
async function addTutor(node, workspace, mode, tutor) {
    if (!tutor || mode === 'readonly') {
        return;
    }
    const host = workspace.root || node;
    const task = taskOf(node);
    try {
        const {mount: mountTutor} = await import('local_labtutor/avatar');
        await mountTutor(host, {
            contextid: tutor.contextid,
            kind: 'controllab',
            name: tutor.name,
            ai: tutor.ai,
            openquiz: tutor.openquiz || '',
            speech: Boolean(tutor.speech),
            speechlang: tutor.speechlang || '',
            lang: () => 'Control Systems / PID',
            getTask: () => task,
            getWork: () => {
                try {
                    const data = typeof workspace.getProgram === 'function' ? workspace.getProgram() : workspace.program;
                    return data ? JSON.stringify(data).slice(0, 5000) : '';
                } catch (e) {
                    return '';
                }
            },
            getProblem: () => {
                const el = host.querySelector('.alert-danger, .controllab-error, .controllab-status');
                return el ? el.textContent.trim().slice(0, 1000) : '';
            },
            getOutcome: () => (host.querySelector('.alert-danger, .controllab-error') ? 'error' : ''),
        });
    } catch (e) {
        // Optional companion plugin: without local_labtutor the simulator works as before.
    }
}

/**
 * Mount all unmounted ControlLab widgets of the page.
 *
 * @param {(object|null)} [work=null] optional server-side class view / live broadcast context
 * @param {?object} [tutor=null] Lab Tutor config (local_labtutor), null when off
 */
export async function init(work = null, tutor = null) {
    const nodes = Array.from(document.querySelectorAll('[data-controllab]:not([data-controllab-mounted])'));
    if (!nodes.length) {
        return;
    }
    const [, {Workspace}] = await Promise.all([
        load(),
        import('filter_controllab/ui/workspace-lazy'),
    ]);
    nodes.filter((node) => !node.hasAttribute('data-controllab-mounted')).forEach((node, idx) => {
        node.setAttribute('data-controllab-mounted', '1');
        const program = embeddedProgram(node);
        const mode = node.dataset.mode || 'sandbox';
        const workspace = new Workspace(node, {
            program,
            preset: node.dataset.preset,
            work,
            workKey: node.dataset.preset || 'embed_' + idx,
            showPresets: node.dataset.presets ? node.dataset.presets !== '0' : !node.dataset.program,
            showAnalyzer: node.dataset.analyzer !== '0',
            mode,
        });
        addTutor(node, workspace, mode, tutor);
    });
}
