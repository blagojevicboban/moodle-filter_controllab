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
 * @module     filter_controllab/ui/strings-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/* eslint-disable camelcase */
export const STR = {
    bench_catalog: 'Transducer catalog',
    bench_chart_aria: 'Static characteristic chart of the transducer',
    bench_clear: 'Clear points',
    bench_fault_guess: 'Fault diagnosis',
    bench_hysteresis: 'Hysteresis',
    bench_linear: 'Linear',
    bench_linearity: 'Linearity',
    bench_nonlinear: 'Non-linear',
    bench_output: 'Output',
    bench_range: 'Range',
    bench_record: 'Record point',
    bench_replace: 'Replace faulty sensor',
    bench_replaced: 'Sensor replaced',
    bench_select: 'Select',
    bench_selected: 'Selected',
    bench_sensitivity: 'Sensitivity',
    bench_title: 'Sensorbench: {$a}',
    bench_transducer: 'Transducer',
    block_added: 'Added block {$a}.',
    block_const: 'Constant',
    block_fuzzy: 'Fuzzy controller',
    block_gain: 'Gain',
    block_pid: 'PID controller',
    block_plant: 'Process',
    block_ramp: 'Ramp',
    block_relay: 'Relay controller',
    block_saturation: 'Limiter',
    block_sensor: 'Measuring transducer',
    block_step: 'Step input',
    block_sum: 'Summing point',
    blockid: 'Block',
    blockparams: 'Parameters',
    blocks: 'Blocks of the system',
    blocktype: 'Type',
    cannot_delete: 'This block is locked and cannot be deleted.',
    classify_choose: '-- choose --',
    classlive_broadcast: 'Broadcast to class',
    classlive_follow: 'Follow teacher',
    classlive_load: 'Load',
    classlive_name: 'Participant',
    classlive_received: 'Loaded model from teacher broadcast.',
    classlive_refresh: 'Refresh class',
    classlive_sent: 'Model broadcast to listening tabs.',
    classlive_submit: 'Submit to board',
    classlive_submitted: 'Submitted to class board.',
    classlive_title: 'Class live board',
    delete_block: 'Delete block',
    delete_wire: 'Delete wire',
    diagramlabel: 'Block diagram of the control system',
    digital_adc: 'A/D resolution',
    digital_adc_off: 'Ideal (analogue)',
    digital_title: 'Digital control (sampling & A/D)',
    digital_ts: 'Sampling Ts',
    empty: 'This system has no blocks yet.',
    fault_drift: 'Drift',
    fault_none: 'No fault (healthy)',
    fault_offset: 'Zero offset',
    fault_open: 'Open circuit (broken wire)',
    fault_stuck: 'Stuck output',
    fullscreen_enter: 'Fullscreen',
    fullscreen_exit: 'Exit fullscreen',
    fuzzy_hint: 'Click a cell to cycle its rule output.',
    fuzzy_surface_aria: 'Fuzzy control surface heatmap',
    fuzzy_title: 'Fuzzy rule table ({$a})',
    ident_btn: 'Identify (K, τ, Tm)',
    ident_dead: 'Dead time Tm',
    ident_gain: 'Gain K',
    ident_none: 'Not enough step response change to identify a first-order model.',
    ident_tau: 'Time constant τ',
    ident_title: 'First-order process identification (63.2% method)',
    invalid: 'The ControlLab model is not valid: {$a}',
    io_copied: 'Model JSON copied to clipboard.',
    io_copy_json: 'Copy JSON',
    io_export_json: 'Download JSON',
    io_export_svg_diagram: 'Download diagram SVG',
    io_export_svg_scope: 'Download scope SVG',
    io_import_error: 'Could not import JSON: {$a}',
    io_import_json: 'Import JSON',
    io_imported: 'ControlLab model imported.',
    io_menu: 'Export / Import',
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
    preset_p11_pt100_bench: 'Sensorbench: Pt100 static characteristic',
    preset_p12_pressure_hysteresis: 'Sensorbench: 4-20 mA pressure transmitter with hysteresis',
    preset_p13_faulty_sensor: 'Exercise: diagnose and replace a faulty sensor',
    preset_p14_speed_servo: 'DC motor speed servo with load disturbance',
    preset_p15_position_servo: 'DC motor position servo (arm)',
    preset_p16_cascade_servo: 'Cascade position servo with tachogenerator',
    preset_p17_relay_limit_cycle: 'Relay controller: hysteresis and limit cycle',
    preset_p18_fuzzy_control: 'Fuzzy logic controller (3x3 rule table)',
    preset_p19_digital_sampling: 'Digital control: sampling period and A/D bits',
    preset_p20_build_relay: 'Exercise: build a relay temperature controller',
    preset_p21_boiler_temp: 'Process: heating chamber temperature control',
    preset_p22_tank_level: 'Process: tank liquid level control',
    preset_p23_pressure_ctrl: 'Process: vessel pressure control',
    preset_p24_lighting_ctrl: 'Process: workbench lighting control',
    preset_p25_wiring_4_20ma: 'Exercise: wire a 4-20 mA measuring chain',
    preset_p26_bug_positive_fb: 'Find the fault: wrong feedback sign',
    preset_p27_bug_missing_i: 'Find the fault: missing integral action',
    preset_p28_bug_saturated: 'Find the fault: saturated actuator',
    preset_p29_bug_sensor_offset: 'Find the fault: faulty sensor in closed loop',
    presetgroup_advanced: 'Relay, fuzzy and digital control',
    presetgroup_diagnostics: 'Fault finding (troubleshooting)',
    presetgroup_exercises: 'Block diagram exercises',
    presetgroup_processes: 'Process scenes and wiring',
    presetgroup_regulation: 'Control loops',
    presetgroup_sensors: 'Measuring transducers',
    presetgroup_servos: 'Servo systems',
    presetgroup_structure: 'Structure of a system',
    report_conclusion: 'Student conclusion',
    report_copied: 'Summary copied to clipboard.',
    report_copy_text: 'Copy text summary',
    report_export_html: 'Export HTML report',
    report_exported: 'HTML lab report downloaded.',
    report_metrics: 'Step-response metrics',
    report_placeholder: 'Write your observations and conclusion about the control system response...',
    report_title: 'Lab exercise report',
    restore_original: 'Restore original',
    restored: 'Restored to the original model.',
    scene_boiler_title: 'Heating chamber / boiler scene',
    scene_disturbance_active: 'Disturbance active',
    scene_flow_title: 'Flow pipe scene',
    scene_humidity_title: 'Humidity chamber scene',
    scene_lighting_title: 'Lighting scene',
    scene_load_active: 'Load torque active',
    scene_pause: 'Pause',
    scene_play: 'Play',
    scene_position_aria: 'Position servo arm dial',
    scene_position_title: 'Position servo scene',
    scene_pressure_title: 'Pressure vessel scene',
    scene_speed_aria: 'Speed servo rotor and gauge',
    scene_speed_title: 'Speed servo scene',
    scene_tank_title: 'Tank level scene',
    scope_aria: 'Oscilloscope showing setpoint, process output and control signal',
    sensor_encoder: 'Incremental encoder',
    sensor_flow: 'Flow transducer (4-20 mA)',
    sensor_level: 'Level transducer (4-20 mA)',
    sensor_linear: 'Linear transducer',
    sensor_ntc: 'NTC 10k thermistor',
    sensor_potentiometer: 'Rotary potentiometer',
    sensor_pressure: 'Pressure transmitter (4-20 mA)',
    sensor_pt100: 'Pt100 RTD',
    sensor_tachogenerator: 'DC tachogenerator',
    sensor_thermocouple: 'Type-K thermocouple',
    signal_label: 'Signal label',
    signal_placeholder: 'e.g. e(t)',
    sum_signs: 'Signs (+ / -)',
    theme_dark: 'Dark theme',
    theme_light: 'Light theme',
    topology_closed: 'Closed-loop (feedback)',
    topology_open: 'Open-loop',
    tuner_form_isa: 'ISA (Kp, Ti, Td)',
    tuner_form_parallel: 'Parallel (Kp, Ki, Kd)',
    tuner_title: 'PID tuner ({$a})',
    wire_connected: 'Connection added.',
    wire_error: 'Cannot connect: {$a}',
    wire_pick_in: 'Select an input port to complete the connection, or press Escape to cancel.',
    wire_pick_out: 'Select an output port to complete the connection, or press Escape to cancel.',
    wire_selected: 'Wire: {$a}',
    wiring_amp: 'Amplifier',
    wiring_aria: 'Measuring-chain wiring schematic',
    wiring_clear: 'Clear wires',
    wiring_ctrl: 'Controller AI',
    wiring_issue_missing_power: 'Power supply + is not connected to transducer +.',
    wiring_issue_open_loop: 'Signal loop is incomplete (missing wire).',
    wiring_issue_range_mismatch: 'Controller input range does not match the transducer signal.',
    wiring_issue_reversed_polarity: 'Reversed polarity detected (+ connected to -).',
    wiring_issue_short_circuit: 'Short circuit across power supply terminals (+ to -).',
    wiring_ok: 'Measuring chain is wired correctly and range matches.',
    wiring_psu: '24 V DC PSU',
    wiring_range: 'Controller AI range:',
    wiring_title: 'Measuring-chain wiring ({$a})',
    wiring_tx: 'Transducer',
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
