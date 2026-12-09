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
 * Texts used by JavaScript. Only the English fallback lives here (for Node tests and as a safety net); Moodle
 * strings come from lang/en/filter_controllab.php and replace these in langload.js. Templates use {{#str}} directly.
 *
 * @module     filter_controllab/ui/strings
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/* eslint-disable camelcase */
export const STR = {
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
    diagramlabel: 'Block diagram of the control system',
    empty: 'This system has no blocks yet.',
    invalid: 'The ControlLab model is not valid: {$a}',
    preset_p01_open_loop: 'Open loop: step response of a process',
    preset_p02_closed_p: 'Closed loop with a P controller',
    preset_p03_boiler_pid: 'Temperature control with a PID controller',
    preset_p04_relay: 'On/off (relay) temperature control',
    presetgroup_regulation: 'Control loops',
    presetgroup_structure: 'Structure of a system',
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
