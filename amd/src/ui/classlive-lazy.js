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
 * Classroom live broadcast & student results board for ControlLab (phase G).
 *
 * Uses BroadcastChannel('controllab-live') for instant same-origin teacher-to-student broadcasts and student submissions,
 * plus JSON snapshot import for cross-device classroom demos. Zero server dependency.
 *
 * @module     filter_controllab/ui/classlive-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {formatQ} from '../engine/fixed-lazy';
import {analyzeTopology, validate} from '../engine/model';
import {simulate} from '../engine/sim';
import {t} from './strings-lazy';

const CHANNEL_NAME = 'controllab-live';

export class ClassLive {
    /**
     * @param {object} hooks {getProgram, loadProgram, onStatus}
     */
    constructor(hooks) {
        this.hooks = hooks;
        this.follow = false;
        this.senderName = 'Student';
        this.entries = [];
        this.container = null;
        this.channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;
        if (this.channel) {
            this.channel.addEventListener('message', (ev) => this.handleMessage(ev.data));
        }
    }

    /**
     * Handle incoming broadcast or submission message.
     *
     * @param {object} msg {kind: 'broadcast'|'submit', sender, program}
     */
    handleMessage(msg) {
        if (!msg || !msg.program || validate(msg.program) !== null) {
            return;
        }
        if (msg.kind === 'broadcast' && this.follow) {
            this.hooks.loadProgram(msg.program);
            this.hooks.onStatus(t('classlive_received'));
        }
        if (msg.kind === 'submit') {
            this.addEntry(msg.sender || 'Student', msg.program);
        }
    }

    /**
     * Add or update an entry on the class results table.
     *
     * @param {string} sender student/teacher label
     * @param {object} program valid controllab-v1 model
     */
    addEntry(sender, program) {
        const topo = analyzeTopology(program);
        const m = simulate(program).metrics;
        const entry = {
            sender,
            title: (program.meta && program.meta.title) || '-',
            loop: t(topo.closedLoop ? 'topology_closed' : 'topology_open'),
            overshoot: formatQ(m.overshootPct, 1) + ' %',
            sse: formatQ(m.steadyStateError, 2),
            program,
        };
        const idx = this.entries.findIndex((e) => e.sender === sender);
        if (idx >= 0) {
            this.entries[idx] = entry;
        } else {
            this.entries.push(entry);
        }
        if (this.container) {
            this.render(this.container);
        }
    }

    /**
     * Broadcast the current workspace model to all listening tabs.
     */
    broadcastCurrent() {
        const prog = this.hooks.getProgram();
        if (!prog) {
            return;
        }
        if (this.channel) {
            this.channel.postMessage({kind: 'broadcast', sender: this.senderName, program: prog});
        }
        this.hooks.onStatus(t('classlive_sent'));
    }

    /**
     * Submit the current workspace model to the class results board.
     */
    submitCurrent() {
        const prog = this.hooks.getProgram();
        if (!prog) {
            return;
        }
        this.addEntry(this.senderName, prog);
        if (this.channel) {
            this.channel.postMessage({kind: 'submit', sender: this.senderName, program: prog});
        }
        this.hooks.onStatus(t('classlive_submitted'));
    }

    /**
     * Render the Class Live panel into a container.
     *
     * @param {Element} container mount element
     */
    render(container) {
        this.container = container;
        if (!container) {
            return;
        }
        const head = document.createElement('div');
        head.className = 'controllab-classlive-head';
        const title = document.createElement('strong');
        title.textContent = t('classlive_title');

        const nameInp = document.createElement('input');
        nameInp.type = 'text';
        nameInp.className = 'form-control form-control-sm controllab-classlive-name';
        nameInp.value = this.senderName;
        nameInp.setAttribute('aria-label', t('classlive_name'));
        nameInp.addEventListener('change', () => {
            this.senderName = nameInp.value.trim() || 'Student';
        });

        const bcBtn = document.createElement('button');
        bcBtn.type = 'button';
        bcBtn.className = 'btn btn-sm btn-outline-primary';
        bcBtn.textContent = t('classlive_broadcast');
        bcBtn.dataset.action = 'classlive-broadcast';
        bcBtn.addEventListener('click', () => this.broadcastCurrent());

        const subBtn = document.createElement('button');
        subBtn.type = 'button';
        subBtn.className = 'btn btn-sm btn-primary';
        subBtn.textContent = t('classlive_submit');
        subBtn.dataset.action = 'classlive-submit';
        subBtn.addEventListener('click', () => this.submitCurrent());

        const followLbl = document.createElement('label');
        followLbl.className = 'controllab-scope-toggle';
        const followCb = document.createElement('input');
        followCb.type = 'checkbox';
        followCb.checked = this.follow;
        followCb.addEventListener('change', () => {
            this.follow = Boolean(followCb.checked);
        });
        const followSpan = document.createElement('span');
        followSpan.textContent = t('classlive_follow');
        followLbl.append(followCb, followSpan);

        head.append(title, nameInp, bcBtn, subBtn, followLbl);

        const table = document.createElement('table');
        table.className = 'table table-sm controllab-catalog-table';
        const thead = document.createElement('thead');
        const hrow = document.createElement('tr');
        [t('classlive_name'), t('topology_open'), t('metric_overshoot'), t('metric_sse'), ''].forEach((h) => {
            const th = document.createElement('th');
            th.textContent = h;
            hrow.appendChild(th);
        });
        thead.appendChild(hrow);
        table.appendChild(thead);

        const tbody = document.createElement('tbody');
        tbody.dataset.region = 'classlive-rows';
        this.entries.forEach((e) => {
            const tr = document.createElement('tr');
            [e.sender, e.loop, e.overshoot, e.sse].forEach((val) => {
                const td = document.createElement('td');
                td.textContent = val;
                tr.appendChild(td);
            });
            const act = document.createElement('td');
            const loadBtn = document.createElement('button');
            loadBtn.type = 'button';
            loadBtn.className = 'btn btn-sm btn-outline-secondary';
            loadBtn.textContent = t('classlive_load');
            loadBtn.addEventListener('click', () => this.hooks.loadProgram(e.program));
            act.appendChild(loadBtn);
            tr.appendChild(act);
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);

        container.replaceChildren(head, table);
    }
}
