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
 * Texts used by JavaScript. Only the English fallback lives here (for Node tests and as a safety net); Moodle
 * strings come from lang/en/filter_controllab.php and replace these in langload.js. Templates use {{#str}} directly.
 *
 * @module     filter_controllab/ui/strings
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/* eslint-disable camelcase */
export const STR = {
    block_added: 'Added block {$a}.',
    block_const: 'Constant',
    block_gain: 'Gain',
    block_pid: 'PID controller',
    block_plant: 'Process',
    block_ramp: 'Ramp',
    block_relay: 'Relay controller',
    block_saturation: 'Limiter',
    block_sensor: 'Measuring transducer',
    block_step: 'Step input',
    block_sum: 'Summing point',
    cannot_delete: 'This block is locked and cannot be deleted.',
    delete_block: 'Delete block',
    delete_wire: 'Delete wire',
    diagramlabel: 'Block diagram of the control system',
    empty: 'This system has no blocks yet.',
    invalid: 'The ControlLab model is not valid: {$a}',
    locked_block: 'Locked',
    metric_iae: 'IAE',
    metric_overshoot: 'Overshoot',
    metric_risetime: 'Rise time (10-90%)',
    metric_settling2: 'Settling time (2%)',
    metric_sse: 'Steady-state error',
    port_in: 'Input port {$a}',
    port_out: 'Output port {$a}',
    preset_p01_open_loop: 'Open loop: step response of a process',
    preset_p02_closed_p: 'Closed loop with a P controller',
    preset_p03_boiler_pid: 'Temperature control with a PID controller',
    preset_p04_relay: 'On/off (relay) temperature control',
    preset_p05_steam_boiler: 'Steam boiler functional block diagram',
    preset_p06_complete_loop: 'Exercise: complete the closed loop',
    preset_p07_classify_open: 'Exercise: classify the control system',
    preset_p08_process_dynamics: 'Dynamic response of a second-order process',
    preset_p09_pid_actions: 'Compare P, PI, PD and PID actions',
    preset_p10_zn_tuning: 'Exercise: stability and Ziegler-Nichols tuning',
    presetgroup_exercises: 'Block diagram exercises',
    presetgroup_regulation: 'Control loops',
    presetgroup_structure: 'Structure of a system',
    scope_aria: 'Oscilloscope showing setpoint, process output and control signal',
    signal_label: 'Signal label',
    signal_placeholder: 'e.g. e(t)',
    sum_signs: 'Signs (+ / -)',
    topology_closed: 'Closed-loop (feedback)',
    topology_open: 'Open-loop',
    tuner_title: 'PID tuner ({$a})',
    wire_connected: 'Connection added.',
    wire_error: 'Cannot connect: {$a}',
    wire_pick_in: 'Select an input port to complete the connection, or press Escape to cancel.',
    wire_pick_out: 'Select an output port to complete the connection, or press Escape to cancel.',
    wire_selected: 'Wire: {$a}',
};
/* eslint-enable camelcase */

let current = STR;

/**
 * Replace the English fallback with the strings loaded from Moodle.
 *
 * @param {object} map key to text
 */
export function setStrings(map) {
    current = Object.assign({}, STR, map);
}

/**
 * Text of a key, with the {$a} placeholder filled.
 *
 * @param {string} key string key
 * @param {(string|number)} [a] placeholder value
 * @returns {string}
 */
export function t(key, a) {
    let text = current[key] === undefined ? key : current[key];
    if (a !== undefined) {
        text = text.split('{$a}').join(String(a));
    }
    return text;
}
