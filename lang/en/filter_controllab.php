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
$string['bench_catalog'] = 'Transducer catalog';
$string['bench_chart_aria'] = 'Static characteristic chart of the transducer';
$string['bench_clear'] = 'Clear points';
$string['bench_fault_guess'] = 'Fault diagnosis';
$string['bench_hysteresis'] = 'Hysteresis';
$string['bench_linear'] = 'Linear';
$string['bench_linearity'] = 'Linearity';
$string['bench_nonlinear'] = 'Non-linear';
$string['bench_output'] = 'Output';
$string['bench_range'] = 'Range';
$string['bench_record'] = 'Record point';
$string['bench_replace'] = 'Replace faulty sensor';
$string['bench_replaced'] = 'Sensor replaced';
$string['bench_select'] = 'Select';
$string['bench_selected'] = 'Selected';
$string['bench_sensitivity'] = 'Sensitivity';
$string['bench_title'] = 'Sensorbench: {$a}';
$string['bench_transducer'] = 'Transducer';
$string['block_added'] = 'Added block {$a}.';
$string['block_const'] = 'Constant';
$string['block_fuzzy'] = 'Fuzzy controller';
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
$string['classlive_broadcast'] = 'Broadcast to class';
$string['classlive_btn'] = 'Class live';
$string['classlive_follow'] = 'Follow teacher';
$string['classlive_load'] = 'Load';
$string['classlive_name'] = 'Participant';
$string['classlive_received'] = 'Loaded model from teacher broadcast.';
$string['classlive_refresh'] = 'Refresh class';
$string['classlive_sent'] = 'Model broadcast to listening tabs.';
$string['classlive_submit'] = 'Submit to board';
$string['classlive_submitted'] = 'Submitted to class board.';
$string['classlive_title'] = 'Class live board';
$string['controllab:broadcast'] = 'Broadcast a ControlLab model live to the class';
$string['controllab:sharework'] = 'Share own ControlLab work with the teacher';
$string['controllab:viewclasswork'] = 'View students\' shared ControlLab work in the class view';
$string['delete_block'] = 'Delete block';
$string['delete_wire'] = 'Delete wire';
$string['diagramlabel'] = 'Block diagram of the control system';
$string['digital_adc'] = 'A/D resolution';
$string['digital_adc_off'] = 'Ideal (analogue)';
$string['digital_title'] = 'Digital control (sampling & A/D)';
$string['digital_ts'] = 'Sampling Ts';
$string['empty'] = 'This system has no blocks yet.';
$string['fault_drift'] = 'Drift';
$string['fault_none'] = 'No fault (healthy)';
$string['fault_offset'] = 'Zero offset';
$string['fault_open'] = 'Open circuit (broken wire)';
$string['fault_stuck'] = 'Stuck output';
$string['filtername'] = 'ControlLab control systems simulator';
$string['fullscreen_enter'] = 'Fullscreen';
$string['fullscreen_exit'] = 'Exit fullscreen';
$string['fuzzy_hint'] = 'Click a cell to cycle its rule output.';
$string['fuzzy_surface_aria'] = 'Fuzzy control surface heatmap';
$string['fuzzy_title'] = 'Fuzzy rule table ({$a})';
$string['ident_btn'] = 'Identify (K, τ, Tm)';
$string['ident_dead'] = 'Dead time Tm';
$string['ident_gain'] = 'Gain K';
$string['ident_none'] = 'Not enough step response change to identify a first-order model.';
$string['ident_tau'] = 'Time constant τ';
$string['ident_title'] = 'First-order process identification (63.2% method)';
$string['invalid'] = 'The ControlLab model is not valid: {$a}';
$string['io_copied'] = 'Model JSON copied to clipboard.';
$string['io_copy_json'] = 'Copy JSON';
$string['io_export_json'] = 'Download JSON';
$string['io_export_svg_diagram'] = 'Download diagram SVG';
$string['io_export_svg_scope'] = 'Download scope SVG';
$string['io_import_error'] = 'Could not import JSON: {$a}';
$string['io_import_json'] = 'Import JSON';
$string['io_imported'] = 'ControlLab model imported.';
$string['io_menu'] = 'Export / Import';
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
$string['preset_p11_pt100_bench'] = 'Sensorbench: Pt100 static characteristic';
$string['preset_p12_pressure_hysteresis'] = 'Sensorbench: 4-20 mA pressure transmitter with hysteresis';
$string['preset_p13_faulty_sensor'] = 'Exercise: diagnose and replace a faulty sensor';
$string['preset_p14_speed_servo'] = 'DC motor speed servo with load disturbance';
$string['preset_p15_position_servo'] = 'DC motor position servo (arm)';
$string['preset_p16_cascade_servo'] = 'Cascade position servo with tachogenerator';
$string['preset_p17_relay_limit_cycle'] = 'Relay controller: hysteresis and limit cycle';
$string['preset_p18_fuzzy_control'] = 'Fuzzy logic controller (3x3 rule table)';
$string['preset_p19_digital_sampling'] = 'Digital control: sampling period and A/D bits';
$string['preset_p20_build_relay'] = 'Exercise: build a relay temperature controller';
$string['preset_p21_boiler_temp'] = 'Process: heating chamber temperature control';
$string['preset_p22_tank_level'] = 'Process: tank liquid level control';
$string['preset_p23_pressure_ctrl'] = 'Process: vessel pressure control';
$string['preset_p24_lighting_ctrl'] = 'Process: workbench lighting control';
$string['preset_p25_wiring_4_20ma'] = 'Exercise: wire a 4-20 mA measuring chain';
$string['preset_p26_bug_positive_fb'] = 'Find the fault: wrong feedback sign';
$string['preset_p27_bug_missing_i'] = 'Find the fault: missing integral action';
$string['preset_p28_bug_saturated'] = 'Find the fault: saturated actuator';
$string['preset_p29_bug_sensor_offset'] = 'Find the fault: faulty sensor in closed loop';
$string['presetgroup_advanced'] = 'Relay, fuzzy and digital control';
$string['presetgroup_diagnostics'] = 'Fault finding (troubleshooting)';
$string['presetgroup_exercises'] = 'Block diagram exercises';
$string['presetgroup_processes'] = 'Process scenes and wiring';
$string['presetgroup_regulation'] = 'Control loops';
$string['presetgroup_sensors'] = 'Measuring transducers';
$string['presetgroup_servos'] = 'Servo systems';
$string['presetgroup_structure'] = 'Structure of a system';
$string['privacy:metadata:live'] = 'Stores the teacher\'s active live broadcast of a ControlLab exercise.';
$string['privacy:metadata:live:contextid'] = 'The context of the page containing the exercise.';
$string['privacy:metadata:live:state'] = 'The broadcast control system model (JSON).';
$string['privacy:metadata:live:timemodified'] = 'When the broadcast was last updated.';
$string['privacy:metadata:live:userid'] = 'The ID of the broadcasting teacher.';
$string['privacy:metadata:work'] = 'Stores the latest copy of a ControlLab exercise shared by a student for the class view.';
$string['privacy:metadata:work:contextid'] = 'The context of the page containing the exercise.';
$string['privacy:metadata:work:state'] = 'The student\'s control system model (JSON).';
$string['privacy:metadata:work:timemodified'] = 'When the copy was last saved.';
$string['privacy:metadata:work:userid'] = 'The ID of the student.';
$string['privacy:path'] = 'ControlLab shared work';
$string['privacy:pathlive'] = 'ControlLab live broadcasts';
$string['readonlynote'] = 'Read-only view.';
$string['redo'] = 'Redo';
$string['report_btn'] = 'Lab report';
$string['report_conclusion'] = 'Student conclusion';
$string['report_copied'] = 'Summary copied to clipboard.';
$string['report_copy_text'] = 'Copy text summary';
$string['report_export_html'] = 'Export HTML report';
$string['report_exported'] = 'HTML lab report downloaded.';
$string['report_metrics'] = 'Step-response metrics';
$string['report_placeholder'] = 'Write your observations and conclusion about the control system response...';
$string['report_title'] = 'Lab exercise report';
$string['restore_original'] = 'Restore original';
$string['restored'] = 'Restored to the original model.';
$string['scene_boiler_title'] = 'Heating chamber / boiler scene';
$string['scene_disturbance_active'] = 'Disturbance active';
$string['scene_flow_title'] = 'Flow pipe scene';
$string['scene_humidity_title'] = 'Humidity chamber scene';
$string['scene_lighting_title'] = 'Lighting scene';
$string['scene_load_active'] = 'Load torque active';
$string['scene_pause'] = 'Pause';
$string['scene_play'] = 'Play';
$string['scene_position_aria'] = 'Position servo arm dial';
$string['scene_position_title'] = 'Position servo scene';
$string['scene_pressure_title'] = 'Pressure vessel scene';
$string['scene_speed_aria'] = 'Speed servo rotor and gauge';
$string['scene_speed_title'] = 'Speed servo scene';
$string['scene_tank_title'] = 'Tank level scene';
$string['scope_aria'] = 'Oscilloscope showing setpoint, process output and control signal';
$string['scope_show_u'] = 'Show u(t)';
$string['scope_title'] = 'Oscilloscope';
$string['sensor_encoder'] = 'Incremental encoder';
$string['sensor_flow'] = 'Flow transducer (4-20 mA)';
$string['sensor_level'] = 'Level transducer (4-20 mA)';
$string['sensor_linear'] = 'Linear transducer';
$string['sensor_ntc'] = 'NTC 10k thermistor';
$string['sensor_potentiometer'] = 'Rotary potentiometer';
$string['sensor_pressure'] = 'Pressure transmitter (4-20 mA)';
$string['sensor_pt100'] = 'Pt100 RTD';
$string['sensor_tachogenerator'] = 'DC tachogenerator';
$string['sensor_thermocouple'] = 'Type-K thermocouple';
$string['signal_label'] = 'Signal label';
$string['signal_placeholder'] = 'e.g. e(t)';
$string['sum_signs'] = 'Signs (+ / -)';
$string['taskcleanupwork'] = 'Clean up old ControlLab class work and expired live broadcasts';
$string['theme_dark'] = 'Dark theme';
$string['theme_light'] = 'Light theme';
$string['toolbar'] = 'ControlLab toolbar';
$string['topology_closed'] = 'Closed-loop (feedback)';
$string['topology_open'] = 'Open-loop';
$string['trace_sp'] = 'Setpoint w(t)';
$string['trace_u'] = 'Control u(t)';
$string['trace_y'] = 'Output y(t)';
$string['tuner_form_isa'] = 'ISA (Kp, Ti, Td)';
$string['tuner_form_parallel'] = 'Parallel (Kp, Ki, Kd)';
$string['tuner_title'] = 'PID tuner ({$a})';
$string['undo'] = 'Undo';
$string['wire_connected'] = 'Connection added.';
$string['wire_error'] = 'Cannot connect: {$a}';
$string['wire_pick_in'] = 'Select an input port to complete the connection, or press Escape to cancel.';
$string['wire_pick_out'] = 'Select an output port to complete the connection, or press Escape to cancel.';
$string['wire_selected'] = 'Wire: {$a}';
$string['wiring_amp'] = 'Amplifier';
$string['wiring_aria'] = 'Measuring-chain wiring schematic';
$string['wiring_clear'] = 'Clear wires';
$string['wiring_ctrl'] = 'Controller AI';
$string['wiring_issue_missing_power'] = 'Power supply + is not connected to transducer +.';
$string['wiring_issue_open_loop'] = 'Signal loop is incomplete (missing wire).';
$string['wiring_issue_range_mismatch'] = 'Controller input range does not match the transducer signal.';
$string['wiring_issue_reversed_polarity'] = 'Reversed polarity detected (+ connected to -).';
$string['wiring_issue_short_circuit'] = 'Short circuit across power supply terminals (+ to -).';
$string['wiring_ok'] = 'Measuring chain is wired correctly and range matches.';
$string['wiring_psu'] = '24 V DC PSU';
$string['wiring_range'] = 'Controller AI range:';
$string['wiring_title'] = 'Measuring-chain wiring ({$a})';
$string['wiring_tx'] = 'Transducer';
