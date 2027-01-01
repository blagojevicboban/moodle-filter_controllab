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
 * Strings for component 'filter_controllab', language 'es'.
 *
 * @package    filter_controllab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$string['addblock'] = 'Añadir bloque:';
$string['autolayout'] = 'Diseño automático';
$string['bench_catalog'] = 'Catálogo de transductores';
$string['bench_chart_aria'] = 'Gráfica de característica estática del transductor';
$string['bench_clear'] = 'Borrar puntos';
$string['bench_fault_guess'] = 'Diagnóstico de fallos';
$string['bench_hysteresis'] = 'Histéresis';
$string['bench_linear'] = 'Lineal';
$string['bench_linearity'] = 'Linealidad';
$string['bench_nonlinear'] = 'No lineal';
$string['bench_output'] = 'Salida';
$string['bench_range'] = 'Rango';
$string['bench_record'] = 'Registrar punto';
$string['bench_replace'] = 'Sustituir sensor defectuoso';
$string['bench_replaced'] = 'Sensor sustituido';
$string['bench_select'] = 'Seleccionar';
$string['bench_selected'] = 'Seleccionado';
$string['bench_sensitivity'] = 'Sensibilidad';
$string['bench_title'] = 'Banco de sensores: {$a}';
$string['bench_transducer'] = 'Transductor';
$string['block_added'] = 'Bloque {$a} añadido.';
$string['block_const'] = 'Constante';
$string['block_fuzzy'] = 'Controlador difuso (Fuzzy)';
$string['block_gain'] = 'Ganancia';
$string['block_pid'] = 'Controlador PID';
$string['block_plant'] = 'Proceso';
$string['block_ramp'] = 'Rampa';
$string['block_relay'] = 'Controlador todo/nada (relé)';
$string['block_saturation'] = 'Limitador';
$string['block_sensor'] = 'Transductor de medida';
$string['block_step'] = 'Entrada escalón';
$string['block_sum'] = 'Punto de suma';
$string['blockid'] = 'Bloque';
$string['blockparams'] = 'Parámetros';
$string['blocks'] = 'Bloques del sistema';
$string['blocktype'] = 'Tipo';
$string['cannot_delete'] = 'Este bloque está bloqueado y no se puede eliminar.';
$string['classification'] = 'Clasificación:';
$string['classify_choose'] = '-- elegir --';
$string['classify_domain'] = 'Dominio';
$string['classify_domain_analog'] = 'Analógico';
$string['classify_domain_digital'] = 'Digital';
$string['classify_loop'] = 'Estructura del lazo';
$string['classify_loop_closed'] = 'Lazo cerrado (con realimentación)';
$string['classify_loop_open'] = 'Lazo abierto (sin realimentación)';
$string['classify_signal'] = 'Forma de la señal';
$string['classify_signal_binary'] = 'Dos posiciones (binaria)';
$string['classify_signal_continuous'] = 'Continua';
$string['classify_signal_discrete'] = 'Discreta';
$string['classlive_broadcast'] = 'Transmitir a la clase';
$string['classlive_btn'] = 'Clase en directo';
$string['classlive_follow'] = 'Seguir al profesor';
$string['classlive_load'] = 'Cargar';
$string['classlive_name'] = 'Participante';
$string['classlive_received'] = 'Modelo cargado desde la transmisión del profesor.';
$string['classlive_refresh'] = 'Actualizar clase';
$string['classlive_sent'] = 'Modelo enviado a la clase.';
$string['classlive_submit'] = 'Enviar al tablero';
$string['classlive_submitted'] = 'Enviado al tablero de clase.';
$string['classlive_title'] = 'Tablero de clase en directo';
$string['controllab:broadcast'] = 'Transmitir un modelo ControlLab en directo a la clase';
$string['controllab:sharework'] = 'Compartir trabajo propio de ControlLab con el profesor';
$string['controllab:viewclasswork'] = 'Ver trabajos compartidos de ControlLab en la vista de clase';
$string['delete_block'] = 'Eliminar bloque';
$string['delete_wire'] = 'Eliminar conexión';
$string['diagramlabel'] = 'Diagrama de bloques del sistema de control';
$string['digital_adc'] = 'Resolución A/D';
$string['digital_adc_off'] = 'Ideal (analógico)';
$string['digital_title'] = 'Control digital (muestreo y A/D)';
$string['digital_ts'] = 'Muestreo Ts';
$string['empty'] = 'Este sistema todavía no tiene bloques.';
$string['fault_drift'] = 'Deriva';
$string['fault_none'] = 'Sin fallo (sano)';
$string['fault_offset'] = 'Desplazamiento de cero';
$string['fault_open'] = 'Circuito abierto (cable roto)';
$string['fault_stuck'] = 'Salida bloqueada';
$string['filtername'] = 'Simulador de sistemas de control ControlLab';
$string['fullscreen_enter'] = 'Pantalla completa';
$string['fullscreen_exit'] = 'Salir de pantalla completa';
$string['fuzzy_hint'] = 'Haga clic en una celda para cambiar su salida de regla.';
$string['fuzzy_surface_aria'] = 'Mapa de calor de la superficie de control difuso';
$string['fuzzy_title'] = 'Tabla de reglas difusas ({$a})';
$string['ident_btn'] = 'Identificar (K, τ, Tm)';
$string['ident_dead'] = 'Tiempo muerto Tm';
$string['ident_gain'] = 'Ganancia K';
$string['ident_none'] = 'Cambio insuficiente en la respuesta al escalón para identificar un modelo de primer orden.';
$string['ident_tau'] = 'Constante de tiempo τ';
$string['ident_title'] = 'Identificación de proceso de primer orden (método 63,2%)';
$string['invalid'] = 'El modelo ControlLab no es válido: {$a}';
$string['io_copied'] = 'JSON del modelo copiado al portapapeles.';
$string['io_copy_json'] = 'Copiar JSON';
$string['io_export_json'] = 'Descargar JSON';
$string['io_export_svg_diagram'] = 'Descargar SVG del diagrama';
$string['io_export_svg_scope'] = 'Descargar SVG del osciloscopio';
$string['io_import_error'] = 'No se pudo importar el JSON: {$a}';
$string['io_import_json'] = 'Importar JSON';
$string['io_imported'] = 'Modelo ControlLab importado.';
$string['io_menu'] = 'Exportar / Importar';
$string['locked_block'] = 'Bloqueado';
$string['metric_iae'] = 'IAE';
$string['metric_overshoot'] = 'Sobrepico';
$string['metric_risetime'] = 'Tiempo de subida (10-90%)';
$string['metric_settling2'] = 'Tiempo de establecimiento (2%)';
$string['metric_sse'] = 'Error en estado estacionario';
$string['palette'] = 'Paleta de bloques';
$string['pluginname'] = 'Simulador ControlLab';
$string['port_in'] = 'Puerto de entrada {$a}';
$string['port_out'] = 'Puerto de salida {$a}';
$string['preset'] = 'Ejercicio';
$string['preset_p01_open_loop'] = 'Lazo abierto: respuesta al escalón de un proceso';
$string['preset_p02_closed_p'] = 'Lazo cerrado con controlador P';
$string['preset_p03_boiler_pid'] = 'Control de temperatura con controlador PID';
$string['preset_p04_relay'] = 'Control todo/nada (relé) de temperatura';
$string['preset_p05_steam_boiler'] = 'Diagrama funcional de bloques de caldera de vapor';
$string['preset_p06_complete_loop'] = 'Ejercicio: completar el lazo cerrado';
$string['preset_p07_classify_open'] = 'Ejercicio: clasificar el sistema de control';
$string['preset_p08_process_dynamics'] = 'Respuesta dinámica de un proceso de segundo orden';
$string['preset_p09_pid_actions'] = 'Comparar acciones P, PI, PD y PID';
$string['preset_p10_zn_tuning'] = 'Ejercicio: estabilidad y sintonización Ziegler-Nichols';
$string['preset_p11_pt100_bench'] = 'Banco de sensores: característica estática Pt100';
$string['preset_p12_pressure_hysteresis'] = 'Banco de sensores: transmisor de presión 4-20 mA con histéresis';
$string['preset_p13_faulty_sensor'] = 'Ejercicio: diagnosticar y sustituir un sensor defectuoso';
$string['preset_p14_speed_servo'] = 'Servo de velocidad de motor CC con perturbación de carga';
$string['preset_p15_position_servo'] = 'Servo de posición de motor CC (brazo)';
$string['preset_p16_cascade_servo'] = 'Servo de posición en cascada con tacogenerador';
$string['preset_p17_relay_limit_cycle'] = 'Controlador relé: histéresis y ciclo límite';
$string['preset_p18_fuzzy_control'] = 'Controlador de lógica difusa (tabla 3x3)';
$string['preset_p19_digital_sampling'] = 'Control digital: periodo de muestreo y bits A/D';
$string['preset_p20_build_relay'] = 'Ejercicio: construir un controlador relé de temperatura';
$string['preset_p21_boiler_temp'] = 'Proceso: control de temperatura de cámara térmica';
$string['preset_p22_tank_level'] = 'Proceso: control de nivel de líquido en depósito';
$string['preset_p23_pressure_ctrl'] = 'Proceso: control de presión en recipiente';
$string['preset_p24_lighting_ctrl'] = 'Proceso: control de iluminación en banco de trabajo';
$string['preset_p25_wiring_4_20ma'] = 'Ejercicio: cablear una cadena de medida 4-20 mA';
$string['preset_p26_bug_positive_fb'] = 'Encontrar el fallo: signo de realimentación incorrecto';
$string['preset_p27_bug_missing_i'] = 'Encontrar el fallo: falta acción integral';
$string['preset_p28_bug_saturated'] = 'Encontrar el fallo: actuador saturado';
$string['preset_p29_bug_sensor_offset'] = 'Encontrar el fallo: sensor defectuoso en lazo cerrado';
$string['presetgroup_advanced'] = 'Control relé, difuso y digital';
$string['presetgroup_diagnostics'] = 'Diagnóstico de fallos';
$string['presetgroup_exercises'] = 'Ejercicios de diagramas de bloques';
$string['presetgroup_processes'] = 'Escenas de procesos y cableado';
$string['presetgroup_regulation'] = 'Lazos de control';
$string['presetgroup_sensors'] = 'Transductores de medida';
$string['presetgroup_servos'] = 'Sistemas servo';
$string['presetgroup_structure'] = 'Estructura de un sistema';
$string['privacy:metadata:live'] = 'Almacena la transmisión en directo activa del profesor de un ejercicio ControlLab.';
$string['privacy:metadata:live:contextid'] = 'El contexto de la página que contiene el ejercicio.';
$string['privacy:metadata:live:state'] = 'El modelo de sistema de control transmitido (JSON).';
$string['privacy:metadata:live:timemodified'] = 'Cuándo se actualizó la transmisión por última vez.';
$string['privacy:metadata:live:userid'] = 'El ID del profesor que transmite.';
$string['privacy:metadata:work'] = 'Almacena la última copia de un ejercicio ControlLab compartida por un estudiante para la vista de clase.';
$string['privacy:metadata:work:contextid'] = 'El contexto de la página que contiene el ejercicio.';
$string['privacy:metadata:work:state'] = 'El modelo de sistema de control del estudiante (JSON).';
$string['privacy:metadata:work:timemodified'] = 'Cuándo se guardó la copia por última vez.';
$string['privacy:metadata:work:userid'] = 'El ID del estudiante.';
$string['privacy:path'] = 'Trabajos compartidos de ControlLab';
$string['privacy:pathlive'] = 'Transmisiones en directo de ControlLab';
$string['readonlynote'] = 'Vista de solo lectura.';
$string['redo'] = 'Rehacer';
$string['report_btn'] = 'Informe de laboratorio';
$string['report_conclusion'] = 'Conclusión del estudiante';
$string['report_copied'] = 'Resumen copiado al portapapeles.';
$string['report_copy_text'] = 'Copiar resumen en texto';
$string['report_export_html'] = 'Exportar informe HTML';
$string['report_exported'] = 'Informe HTML descargado.';
$string['report_metrics'] = 'Métricas de respuesta al escalón';
$string['report_placeholder'] = 'Escriba sus observaciones y conclusión sobre la respuesta del sistema de control...';
$string['report_title'] = 'Informe de práctica de laboratorio';
$string['restore_original'] = 'Restaurar original';
$string['restored'] = 'Restaurado al modelo original.';
$string['scene_boiler_title'] = 'Escena cámara térmica / caldera';
$string['scene_disturbance_active'] = 'Perturbación activa';
$string['scene_flow_title'] = 'Escena tubería de caudal';
$string['scene_humidity_title'] = 'Escena cámara de humedad';
$string['scene_lighting_title'] = 'Escena de iluminación';
$string['scene_load_active'] = 'Par de carga activo';
$string['scene_pause'] = 'Pausa';
$string['scene_play'] = 'Reproducir';
$string['scene_position_aria'] = 'Dial del brazo del servo de posición';
$string['scene_position_title'] = 'Escena servo de posición';
$string['scene_pressure_title'] = 'Escena recipiente a presión';
$string['scene_speed_aria'] = 'Rotor e indicador del servo de velocidad';
$string['scene_speed_title'] = 'Escena servo de velocidad';
$string['scene_tank_title'] = 'Escena nivel de depósito';
$string['scope_aria'] = 'Osciloscopio mostrando consigna, salida del proceso y señal de control';
$string['scope_show_u'] = 'Mostrar u(t)';
$string['scope_title'] = 'Osciloscopio';
$string['sensor_encoder'] = 'Codificador incremental';
$string['sensor_flow'] = 'Transductor de caudal (4-20 mA)';
$string['sensor_level'] = 'Transductor de nivel (4-20 mA)';
$string['sensor_linear'] = 'Transductor lineal';
$string['sensor_ntc'] = 'Termistor NTC 10k';
$string['sensor_potentiometer'] = 'Potenciómetro rotativo';
$string['sensor_pressure'] = 'Transmisor de presión (4-20 mA)';
$string['sensor_pt100'] = 'RTD Pt100';
$string['sensor_tachogenerator'] = 'Tacogenerador CC';
$string['sensor_thermocouple'] = 'Termopar tipo K';
$string['signal_label'] = 'Etiqueta de señal';
$string['signal_placeholder'] = 'p. ej. e(t)';
$string['sum_signs'] = 'Signos (+ / -)';
$string['taskcleanupwork'] = 'Limpiar trabajos antiguos de ControlLab y transmisiones caducadas';
$string['theme_dark'] = 'Tema oscuro';
$string['theme_light'] = 'Tema claro';
$string['toolbar'] = 'Barra de herramientas de ControlLab';
$string['topology_closed'] = 'Lazo cerrado (realimentación)';
$string['topology_open'] = 'Lazo abierto';
$string['trace_sp'] = 'Consigna w(t)';
$string['trace_u'] = 'Control u(t)';
$string['trace_y'] = 'Salida y(t)';
$string['tuner_form_isa'] = 'ISA (Kp, Ti, Td)';
$string['tuner_form_parallel'] = 'Paralelo (Kp, Ki, Kd)';
$string['tuner_title'] = 'Sintonizador PID ({$a})';
$string['undo'] = 'Deshacer';
$string['wire_connected'] = 'Conexión añadida.';
$string['wire_error'] = 'No se puede conectar: {$a}';
$string['wire_pick_in'] = 'Seleccione un puerto de entrada para completar la conexión o pulse Escape para cancelar.';
$string['wire_pick_out'] = 'Seleccione un puerto de salida para completar la conexión o pulse Escape para cancelar.';
$string['wire_selected'] = 'Cable: {$a}';
$string['wiring_amp'] = 'Amplificador';
$string['wiring_aria'] = 'Esquema de cableado de la cadena de medida';
$string['wiring_clear'] = 'Borrar cables';
$string['wiring_ctrl'] = 'AI del controlador';
$string['wiring_issue_missing_power'] = 'La alimentación + no está conectada al transductor +.';
$string['wiring_issue_open_loop'] = 'El lazo de señal está incompleto (falta un cable).';
$string['wiring_issue_range_mismatch'] = 'El rango de entrada del controlador no coincide con la señal del transductor.';
$string['wiring_issue_reversed_polarity'] = 'Polaridad invertida detectada (+ conectado a -).';
$string['wiring_issue_short_circuit'] = 'Cortocircuito entre bornes de alimentación (+ con -).';
$string['wiring_ok'] = 'La cadena de medida está bien cableada y el rango coincide.';
$string['wiring_psu'] = 'Fuente 24 V CC';
$string['wiring_range'] = 'Rango AI del controlador:';
$string['wiring_title'] = 'Cableado de la cadena de medida ({$a})';
$string['wiring_tx'] = 'Transductor';
