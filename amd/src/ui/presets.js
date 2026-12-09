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
 * The built-in exercises of ControlLab. Each preset is a controllab-v1 model; the group and the title come from the
 * strings (presetgroup_* and preset_<id>).
 *
 * @module     filter_controllab/ui/presets
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

export const PRESETS = [
    {
        id: 'p01_open_loop',
        group: 'structure',
        program: {
            schema: 'controllab-v1',
            meta: {title: 'Open loop', dtMs: 10, durationMs: 30000},
            plant: {type: 'first_order', gain: '2', tauMs: 5000},
            blocks: [{id: 'sp', type: 'step', from: '0', to: '1', atMs: 1000}],
            links: [['sp', 'plant']],
        },
    },
    {
        id: 'p02_closed_p',
        group: 'regulation',
        program: {
            schema: 'controllab-v1',
            meta: {title: 'Closed loop, P', dtMs: 10, durationMs: 40000},
            plant: {type: 'first_order', gain: '1.5', tauMs: 8000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '50', atMs: 1000},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '2', ti: '0', td: '0'},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [['sp', 'sum.1'], ['pv', 'sum.2'], ['sum', 'reg'], ['reg', 'plant'], ['plant', 'pv']],
        },
    },
    {
        id: 'p03_boiler_pid',
        group: 'regulation',
        program: {
            schema: 'controllab-v1',
            meta: {title: 'Temperature, PID', dtMs: 10, durationMs: 90000},
            plant: {type: 'first_order_dead', gain: '1', tauMs: 10000, deadMs: 2000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '60', atMs: 1000},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '1.2', ti: '6', td: '0.5', limits: ['0', '100'], antiWindup: true},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [['sp', 'sum.1'], ['pv', 'sum.2'], ['sum', 'reg'], ['reg', 'plant'], ['plant', 'pv']],
        },
    },
    {
        id: 'p04_relay',
        group: 'regulation',
        program: {
            schema: 'controllab-v1',
            meta: {title: 'On/off control', dtMs: 10, durationMs: 120000},
            plant: {type: 'first_order', gain: '1', tauMs: 20000},
            blocks: [
                {id: 'sp', type: 'const', value: '50'},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'relay', type: 'relay', low: '0', high: '100', on: '2', off: '-2'},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [['sp', 'sum.1'], ['pv', 'sum.2'], ['sum', 'relay'], ['relay', 'plant'], ['plant', 'pv']],
        },
    },
];

/**
 * A preset by id.
 *
 * @param {string} id preset id
 * @returns {(object|undefined)}
 */
export function findPreset(id) {
    return PRESETS.find((preset) => preset.id === id);
}
