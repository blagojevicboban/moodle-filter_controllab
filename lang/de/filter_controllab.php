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
 * Strings for component 'filter_controllab', language 'de'.
 *
 * @package    filter_controllab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$string['addblock'] = 'Block hinzufügen:';
$string['autolayout'] = 'Automatisches Layout';
$string['bench_catalog'] = 'Messumformer-Katalog';
$string['bench_chart_aria'] = 'Statische Kennlinie des Messumformers';
$string['bench_clear'] = 'Punkte löschen';
$string['bench_fault_guess'] = 'Fehlerdiagnose';
$string['bench_hysteresis'] = 'Hysterese';
$string['bench_linear'] = 'Linear';
$string['bench_linearity'] = 'Linearität';
$string['bench_nonlinear'] = 'Nichtlinear';
$string['bench_output'] = 'Ausgang';
$string['bench_range'] = 'Messbereich';
$string['bench_record'] = 'Punkt aufzeichnen';
$string['bench_replace'] = 'Defekten Sensor ersetzen';
$string['bench_replaced'] = 'Sensor ersetzt';
$string['bench_select'] = 'Auswählen';
$string['bench_selected'] = 'Ausgewählt';
$string['bench_sensitivity'] = 'Empfindlichkeit';
$string['bench_title'] = 'Sensorprüfstand: {$a}';
$string['bench_transducer'] = 'Messumformer';
$string['block_added'] = 'Block {$a} hinzugefügt.';
$string['block_const'] = 'Konstante';
$string['block_fuzzy'] = 'Fuzzy-Regler';
$string['block_gain'] = 'Verstärkung';
$string['block_pid'] = 'PID-Regler';
$string['block_plant'] = 'Regelstrecke';
$string['block_ramp'] = 'Rampe';
$string['block_relay'] = 'Zweipunktregler (Relais)';
$string['block_saturation'] = 'Begrenzer';
$string['block_sensor'] = 'Messumformer';
$string['block_step'] = 'Sprungeingang';
$string['block_sum'] = 'Summationsstelle';
$string['blockid'] = 'Block';
$string['blockparams'] = 'Parameter';
$string['blocks'] = 'Blöcke des Systems';
$string['blocktype'] = 'Typ';
$string['cannot_delete'] = 'Dieser Block ist gesperrt und kann nicht gelöscht werden.';
$string['classification'] = 'Klassifikation:';
$string['classify_choose'] = '-- auswählen --';
$string['classify_domain'] = 'Domäne';
$string['classify_domain_analog'] = 'Analog';
$string['classify_domain_digital'] = 'Digital';
$string['classify_loop'] = 'Kreisstruktur';
$string['classify_loop_closed'] = 'Geschlossener Kreis (mit Rückführung)';
$string['classify_loop_open'] = 'Offener Kreis (ohne Rückführung)';
$string['classify_signal'] = 'Signalform';
$string['classify_signal_binary'] = 'Zweipunkt (binär)';
$string['classify_signal_continuous'] = 'Kontinuierlich';
$string['classify_signal_discrete'] = 'Diskret';
$string['classlive_broadcast'] = 'An Klasse senden';
$string['classlive_btn'] = 'Klasse live';
$string['classlive_follow'] = 'Lehrkraft folgen';
$string['classlive_load'] = 'Laden';
$string['classlive_name'] = 'Teilnehmer/in';
$string['classlive_received'] = 'Modell aus Übertragung der Lehrkraft geladen.';
$string['classlive_refresh'] = 'Klasse aktualisieren';
$string['classlive_sent'] = 'Modell an die Klasse gesendet.';
$string['classlive_submit'] = 'An Tafel senden';
$string['classlive_submitted'] = 'An Klassentafel gesendet.';
$string['classlive_title'] = 'Live-Klassentafel';
$string['controllab:broadcast'] = 'Ein ControlLab-Modell live an die Klasse übertragen';
$string['controllab:sharework'] = 'Eigene ControlLab-Arbeit mit der Lehrkraft teilen';
$string['controllab:viewclasswork'] = 'Geteilte ControlLab-Arbeiten der Lernenden in der Klassenansicht anzeigen';
$string['delete_block'] = 'Block löschen';
$string['delete_wire'] = 'Verbindung löschen';
$string['diagramlabel'] = 'Blockdiagramm des Regelungssystems';
$string['digital_adc'] = 'A/D-Auflösung';
$string['digital_adc_off'] = 'Ideal (analog)';
$string['digital_title'] = 'Digitale Regelung (Abtastung & A/D)';
$string['digital_ts'] = 'Abtastzeit Ts';
$string['empty'] = 'Dieses System hat noch keine Blöcke.';
$string['fault_drift'] = 'Drift';
$string['fault_none'] = 'Kein Fehler (intakt)';
$string['fault_offset'] = 'Nullpunktversatz';
$string['fault_open'] = 'Unterbrechung (Kabelbruch)';
$string['fault_stuck'] = 'Festgefahrener Ausgang';
$string['filtername'] = 'ControlLab-Regelungstechnik-Simulator';
$string['fullscreen_enter'] = 'Vollbild';
$string['fullscreen_exit'] = 'Vollbild verlassen';
$string['fuzzy_hint'] = 'Klicken Sie auf eine Zelle, um ihren Regelausgang durchzuschalten.';
$string['fuzzy_surface_aria'] = 'Heatmap der Fuzzy-Regelfläche';
$string['fuzzy_title'] = 'Fuzzy-Regeltabelle ({$a})';
$string['ident_btn'] = 'Identifizieren (K, τ, Tm)';
$string['ident_dead'] = 'Totzeit Tm';
$string['ident_gain'] = 'Verstärkung K';
$string['ident_none'] = 'Nicht genügend Änderung der Sprungantwort zur Identifikation eines Modells erster Ordnung.';
$string['ident_tau'] = 'Zeitkonstante τ';
$string['ident_title'] = 'Streckenidentifikation 1. Ordnung (63,2-%-Methode)';
$string['invalid'] = 'Das ControlLab-Modell ist ungültig: {$a}';
$string['io_copied'] = 'Modell-JSON in die Zwischenablage kopiert.';
$string['io_copy_json'] = 'JSON kopieren';
$string['io_export_json'] = 'JSON herunterladen';
$string['io_export_svg_diagram'] = 'Diagramm-SVG herunterladen';
$string['io_export_svg_scope'] = 'Oszilloskop-SVG herunterladen';
$string['io_import_error'] = 'JSON konnte nicht importiert werden: {$a}';
$string['io_import_json'] = 'JSON importieren';
$string['io_imported'] = 'ControlLab-Modell importiert.';
$string['io_menu'] = 'Export / Import';
$string['locked_block'] = 'Gesperrt';
$string['metric_iae'] = 'IAE';
$string['metric_overshoot'] = 'Überschwingen';
$string['metric_risetime'] = 'Anstiegszeit (10–90 %)';
$string['metric_settling2'] = 'Ausregelzeit (2 %)';
$string['metric_sse'] = 'Bleibende Regelabweichung';
$string['palette'] = 'Blockpalette';
$string['pluginname'] = 'ControlLab-Simulator';
$string['port_in'] = 'Eingang {$a}';
$string['port_out'] = 'Ausgang {$a}';
$string['preset'] = 'Übung';
$string['preset_p01_open_loop'] = 'Offener Kreis: Sprungantwort einer Strecke';
$string['preset_p02_closed_p'] = 'Geschlossener Kreis mit P-Regler';
$string['preset_p03_boiler_pid'] = 'Temperaturregelung mit PID-Regler';
$string['preset_p04_relay'] = 'Zweipunkt-Temperaturregelung (Relais)';
$string['preset_p05_steam_boiler'] = 'Funktionsblockdiagramm eines Dampfkessels';
$string['preset_p06_complete_loop'] = 'Übung: Geschlossenen Regelkreis vervollständigen';
$string['preset_p07_classify_open'] = 'Übung: Regelungssystem klassifizieren';
$string['preset_p08_process_dynamics'] = 'Dynamische Antwort einer Strecke 2. Ordnung';
$string['preset_p09_pid_actions'] = 'Vergleich von P-, PI-, PD- und PID-Verhalten';
$string['preset_p10_zn_tuning'] = 'Übung: Stabilität und Ziegler-Nichols-Einstellung';
$string['preset_p11_pt100_bench'] = 'Sensorprüfstand: Statische Kennlinie Pt100';
$string['preset_p12_pressure_hysteresis'] = 'Sensorprüfstand: 4–20-mA-Druckmessumformer mit Hysterese';
$string['preset_p13_faulty_sensor'] = 'Übung: Defekten Sensor diagnostizieren und ersetzen';
$string['preset_p14_speed_servo'] = 'DC-Motor-Drehzahlregelung mit Laststörung';
$string['preset_p15_position_servo'] = 'DC-Motor-Lageregelung (Arm)';
$string['preset_p16_cascade_servo'] = 'Kaskaden-Lageregelung mit Tachogenerator';
$string['preset_p17_relay_limit_cycle'] = 'Zweipunktregler: Hysterese und Grenzzyklus';
$string['preset_p18_fuzzy_control'] = 'Fuzzy-Logik-Regler (3×3-Regeltabelle)';
$string['preset_p19_digital_sampling'] = 'Digitale Regelung: Abtastzeit und A/D-Bits';
$string['preset_p20_build_relay'] = 'Übung: Zweipunkt-Temperaturregler aufbauen';
$string['preset_p21_boiler_temp'] = 'Prozess: Temperaturregelung einer Heizkammer';
$string['preset_p22_tank_level'] = 'Prozess: Füllstandsregelung eines Tanks';
$string['preset_p23_pressure_ctrl'] = 'Prozess: Druckregelung eines Behälters';
$string['preset_p24_lighting_ctrl'] = 'Prozess: Beleuchtungsregelung eines Arbeitsplatzes';
$string['preset_p25_wiring_4_20ma'] = 'Übung: 4–20-mA-Messkette verdrahten';
$string['preset_p26_bug_positive_fb'] = 'Fehler finden: Falsches Rückführungsvorzeichen';
$string['preset_p27_bug_missing_i'] = 'Fehler finden: Fehlender I-Anteil';
$string['preset_p28_bug_saturated'] = 'Fehler finden: Stellglied in Sättigung';
$string['preset_p29_bug_sensor_offset'] = 'Fehler finden: Defekter Sensor im Regelkreis';
$string['presetgroup_advanced'] = 'Relais-, Fuzzy- und Digitalregelung';
$string['presetgroup_diagnostics'] = 'Fehlersuche (Diagnose)';
$string['presetgroup_exercises'] = 'Blockdiagramm-Übungen';
$string['presetgroup_processes'] = 'Prozessszenen und Verdrahtung';
$string['presetgroup_regulation'] = 'Regelkreise';
$string['presetgroup_sensors'] = 'Messumformer';
$string['presetgroup_servos'] = 'Servosysteme';
$string['presetgroup_structure'] = 'Systemstruktur';
$string['privacy:metadata:live'] = 'Speichert die aktive Live-Übertragung einer ControlLab-Übung durch die Lehrkraft.';
$string['privacy:metadata:live:contextid'] = 'Der Kontext der Seite mit der Übung.';
$string['privacy:metadata:live:state'] = 'Das übertragene Regelungssystemmodell (JSON).';
$string['privacy:metadata:live:timemodified'] = 'Wann die Übertragung zuletzt aktualisiert wurde.';
$string['privacy:metadata:live:userid'] = 'Die ID der übertragenden Lehrkraft.';
$string['privacy:metadata:work'] = 'Speichert die letzte Kopie einer ControlLab-Übung, die ein Lernender für die Klassenansicht geteilt hat.';
$string['privacy:metadata:work:contextid'] = 'Der Kontext der Seite mit der Übung.';
$string['privacy:metadata:work:state'] = 'Das Regelungssystemmodell der Lernenden (JSON).';
$string['privacy:metadata:work:timemodified'] = 'Wann die Kopie zuletzt gespeichert wurde.';
$string['privacy:metadata:work:userid'] = 'Die ID der oder des Lernenden.';
$string['privacy:path'] = 'Geteilte ControlLab-Arbeiten';
$string['privacy:pathlive'] = 'ControlLab-Live-Übertragungen';
$string['readonlynote'] = 'Schreibgeschützte Ansicht.';
$string['redo'] = 'Wiederholen';
$string['report_btn'] = 'Laborbericht';
$string['report_conclusion'] = 'Fazit der Lernenden';
$string['report_copied'] = 'Zusammenfassung in die Zwischenablage kopiert.';
$string['report_copy_text'] = 'Textzusammenfassung kopieren';
$string['report_export_html'] = 'HTML-Bericht exportieren';
$string['report_exported'] = 'HTML-Laborbericht heruntergeladen.';
$string['report_metrics'] = 'Kennwerte der Sprungantwort';
$string['report_placeholder'] = 'Schreiben Sie Ihre Beobachtungen und Ihr Fazit zum Verhalten des Regelungssystems...';
$string['report_title'] = 'Bericht zur Laborübung';
$string['restore_original'] = 'Original wiederherstellen';
$string['restored'] = 'Auf das ursprüngliche Modell zurückgesetzt.';
$string['scene_boiler_title'] = 'Szene Heizkammer / Kessel';
$string['scene_disturbance_active'] = 'Störung aktiv';
$string['scene_flow_title'] = 'Szene Durchflussrohr';
$string['scene_humidity_title'] = 'Szene Feuchtekammer';
$string['scene_lighting_title'] = 'Szene Beleuchtung';
$string['scene_load_active'] = 'Lastmoment aktiv';
$string['scene_pause'] = 'Pause';
$string['scene_play'] = 'Abspielen';
$string['scene_position_aria'] = 'Skala des Lage-Servoarms';
$string['scene_position_title'] = 'Szene Lageregelung';
$string['scene_pressure_title'] = 'Szene Druckbehälter';
$string['scene_speed_aria'] = 'Rotor und Anzeige des Drehzahl-Servos';
$string['scene_speed_title'] = 'Szene Drehzahlregelung';
$string['scene_tank_title'] = 'Szene Tankfüllstand';
$string['scope_aria'] = 'Oszilloskop mit Sollwert, Regelgröße und Stellgröße';
$string['scope_show_u'] = 'u(t) anzeigen';
$string['scope_title'] = 'Oszilloskop';
$string['sensor_encoder'] = 'Inkrementalgeber';
$string['sensor_flow'] = 'Durchflussmessumformer (4–20 mA)';
$string['sensor_level'] = 'Füllstandsmessumformer (4–20 mA)';
$string['sensor_linear'] = 'Linearer Messumformer';
$string['sensor_ntc'] = 'NTC-10k-Thermistor';
$string['sensor_potentiometer'] = 'Drehpotentiometer';
$string['sensor_pressure'] = 'Druckmessumformer (4–20 mA)';
$string['sensor_pt100'] = 'Pt100-Widerstandsthermometer';
$string['sensor_tachogenerator'] = 'DC-Tachogenerator';
$string['sensor_thermocouple'] = 'Thermoelement Typ K';
$string['signal_label'] = 'Signalbezeichnung';
$string['signal_placeholder'] = 'z. B. e(t)';
$string['sum_signs'] = 'Vorzeichen (+ / -)';
$string['taskcleanupwork'] = 'Alte ControlLab-Klassenarbeiten und abgelaufene Live-Übertragungen bereinigen';
$string['theme_dark'] = 'Dunkles Design';
$string['theme_light'] = 'Helles Design';
$string['toolbar'] = 'ControlLab-Werkzeugleiste';
$string['topology_closed'] = 'Geschlossener Kreis (Rückführung)';
$string['topology_open'] = 'Offener Kreis';
$string['trace_sp'] = 'Sollwert w(t)';
$string['trace_u'] = 'Stellgröße u(t)';
$string['trace_y'] = 'Ausgang y(t)';
$string['tuner_form_isa'] = 'ISA (Kp, Ti, Td)';
$string['tuner_form_parallel'] = 'Parallel (Kp, Ki, Kd)';
$string['tuner_title'] = 'PID-Reglereinstellung ({$a})';
$string['undo'] = 'Rückgängig';
$string['wire_connected'] = 'Verbindung hinzugefügt.';
$string['wire_error'] = 'Verbindung nicht möglich: {$a}';
$string['wire_pick_in'] = 'Wählen Sie einen Eingang zum Abschließen der Verbindung oder drücken Sie Escape zum Abbrechen.';
$string['wire_pick_out'] = 'Wählen Sie einen Ausgang zum Abschließen der Verbindung oder drücken Sie Escape zum Abbrechen.';
$string['wire_selected'] = 'Verbindung: {$a}';
$string['wiring_amp'] = 'Verstärker';
$string['wiring_aria'] = 'Schaltplan der Messkette';
$string['wiring_clear'] = 'Leitungen löschen';
$string['wiring_ctrl'] = 'Regler-AI';
$string['wiring_issue_missing_power'] = 'Versorgung + ist nicht mit Messumformer + verbunden.';
$string['wiring_issue_open_loop'] = 'Signalschleife ist unvollständig (fehlende Leitung).';
$string['wiring_issue_range_mismatch'] = 'Eingangsbereich des Reglers passt nicht zum Messumformersignal.';
$string['wiring_issue_reversed_polarity'] = 'Verpolung erkannt (+ mit - verbunden).';
$string['wiring_issue_short_circuit'] = 'Kurzschluss über den Versorgungsklemmen (+ nach -).';
$string['wiring_ok'] = 'Messkette ist korrekt verdrahtet und der Bereich passt.';
$string['wiring_psu'] = '24-V-DC-Netzteil';
$string['wiring_range'] = 'Regler-AI-Bereich:';
$string['wiring_title'] = 'Verdrahtung der Messkette ({$a})';
$string['wiring_tx'] = 'Messumformer';
