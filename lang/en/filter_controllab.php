<?php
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
 * Strings for component 'filter_controllab', language 'en'.
 *
 * @package    filter_controllab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$string['addblock'] = 'Add block:';
$string['autolayout'] = 'Auto layout';
$string['block_added'] = 'Added block {$a}.';
$string['block_const'] = 'Constant';
$string['block_gain'] = 'Gain';
$string['block_pid'] = 'PID controller';
$string['block_plant'] = 'Process';
$string['block_ramp'] = 'Ramp';
$string['block_relay'] = 'Relay controller';
$string['block_saturation'] = 'Limiter';
$string['block_sensor'] = 'Measuring transducer';
$string['block_step'] = 'Step input';
$string['block_sum'] = 'Summing point';
$string['blockid'] = 'Block';
$string['blockparams'] = 'Parameters';
$string['blocks'] = 'Blocks of the system';
$string['blocktype'] = 'Type';
$string['cannot_delete'] = 'This block is locked and cannot be deleted.';
$string['classification'] = 'Classification:';
$string['classify_choose'] = '-- choose --';
$string['classify_domain'] = 'Domain';
$string['classify_domain_analog'] = 'Analogue';
$string['classify_domain_digital'] = 'Digital';
$string['classify_loop'] = 'Loop structure';
$string['classify_loop_closed'] = 'Closed-loop (with feedback)';
$string['classify_loop_open'] = 'Open-loop (without feedback)';
$string['classify_signal'] = 'Signal shape';
$string['classify_signal_binary'] = 'Two-position (binary)';
$string['classify_signal_continuous'] = 'Continuous';
$string['classify_signal_discrete'] = 'Discrete';
$string['delete_block'] = 'Delete block';
$string['delete_wire'] = 'Delete wire';
$string['diagramlabel'] = 'Block diagram of the control system';
$string['empty'] = 'This system has no blocks yet.';
$string['filtername'] = 'ControlLab control systems simulator';
$string['invalid'] = 'The ControlLab model is not valid: {$a}';
$string['locked_block'] = 'Locked';
$string['metric_iae'] = 'IAE';
$string['metric_overshoot'] = 'Overshoot';
$string['metric_risetime'] = 'Rise time (10-90%)';
$string['metric_settling2'] = 'Settling time (2%)';
$string['metric_sse'] = 'Steady-state error';
$string['palette'] = 'Block palette';
$string['pluginname'] = 'ControlLab simulator';
$string['port_in'] = 'Input port {$a}';
$string['port_out'] = 'Output port {$a}';
$string['preset'] = 'Exercise';
$string['preset_p01_open_loop'] = 'Open loop: step response of a process';
$string['preset_p02_closed_p'] = 'Closed loop with a P controller';
$string['preset_p03_boiler_pid'] = 'Temperature control with a PID controller';
$string['preset_p04_relay'] = 'On/off (relay) temperature control';
$string['preset_p05_steam_boiler'] = 'Steam boiler functional block diagram';
$string['preset_p06_complete_loop'] = 'Exercise: complete the closed loop';
$string['preset_p07_classify_open'] = 'Exercise: classify the control system';
$string['preset_p08_process_dynamics'] = 'Dynamic response of a second-order process';
$string['preset_p09_pid_actions'] = 'Compare P, PI, PD and PID actions';
$string['preset_p10_zn_tuning'] = 'Exercise: stability and Ziegler-Nichols tuning';
$string['presetgroup_exercises'] = 'Block diagram exercises';
$string['presetgroup_regulation'] = 'Control loops';
$string['presetgroup_structure'] = 'Structure of a system';
$string['privacy:metadata'] = 'The ControlLab filter does not store any personal data.';
$string['readonlynote'] = 'Read-only view.';
$string['redo'] = 'Redo';
$string['scope_aria'] = 'Oscilloscope showing setpoint, process output and control signal';
$string['scope_show_u'] = 'Show u(t)';
$string['scope_title'] = 'Oscilloscope';
$string['signal_label'] = 'Signal label';
$string['signal_placeholder'] = 'e.g. e(t)';
$string['sum_signs'] = 'Signs (+ / -)';
$string['toolbar'] = 'ControlLab toolbar';
$string['topology_closed'] = 'Closed-loop (feedback)';
$string['topology_open'] = 'Open-loop';
$string['trace_sp'] = 'Setpoint w(t)';
$string['trace_u'] = 'Control u(t)';
$string['trace_y'] = 'Output y(t)';
$string['tuner_title'] = 'PID tuner ({$a})';
$string['undo'] = 'Undo';
$string['wire_connected'] = 'Connection added.';
$string['wire_error'] = 'Cannot connect: {$a}';
$string['wire_pick_in'] = 'Select an input port to complete the connection, or press Escape to cancel.';
$string['wire_pick_out'] = 'Select an output port to complete the connection, or press Escape to cancel.';
$string['wire_selected'] = 'Wire: {$a}';
