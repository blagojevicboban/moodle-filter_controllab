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
 * Strings for component 'filter_controllab', language 'pt'.
 *
 * @package    filter_controllab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$string['addblock'] = 'Adicionar bloco:';
$string['autolayout'] = 'Layout automático';
$string['bench_catalog'] = 'Catálogo de transdutores';
$string['bench_chart_aria'] = 'Gráfico da característica estática do transdutor';
$string['bench_clear'] = 'Limpar pontos';
$string['bench_fault_guess'] = 'Diagnóstico de falhas';
$string['bench_hysteresis'] = 'Histerese';
$string['bench_linear'] = 'Linear';
$string['bench_linearity'] = 'Linearidade';
$string['bench_nonlinear'] = 'Não linear';
$string['bench_output'] = 'Saída';
$string['bench_range'] = 'Faixa';
$string['bench_record'] = 'Registrar ponto';
$string['bench_replace'] = 'Substituir sensor defeituoso';
$string['bench_replaced'] = 'Sensor substituído';
$string['bench_select'] = 'Selecionar';
$string['bench_selected'] = 'Selecionado';
$string['bench_sensitivity'] = 'Sensibilidade';
$string['bench_title'] = 'Bancada de sensores: {$a}';
$string['bench_transducer'] = 'Transdutor';
$string['block_added'] = 'Bloco {$a} adicionado.';
$string['block_const'] = 'Constante';
$string['block_fuzzy'] = 'Controlador fuzzy';
$string['block_gain'] = 'Ganho';
$string['block_pid'] = 'Controlador PID';
$string['block_plant'] = 'Processo';
$string['block_ramp'] = 'Rampa';
$string['block_relay'] = 'Controlador liga/desliga (relé)';
$string['block_saturation'] = 'Limitador';
$string['block_sensor'] = 'Transdutor de medição';
$string['block_step'] = 'Entrada degrau';
$string['block_sum'] = 'Ponto de soma';
$string['blockid'] = 'Bloco';
$string['blockparams'] = 'Parâmetros';
$string['blocks'] = 'Blocos do sistema';
$string['blocktype'] = 'Tipo';
$string['cannot_delete'] = 'Este bloco está bloqueado e não pode ser excluído.';
$string['classification'] = 'Classificação:';
$string['classify_choose'] = '-- escolher --';
$string['classify_domain'] = 'Domínio';
$string['classify_domain_analog'] = 'Analógico';
$string['classify_domain_digital'] = 'Digital';
$string['classify_loop'] = 'Estrutura da malha';
$string['classify_loop_closed'] = 'Malha fechada (com realimentação)';
$string['classify_loop_open'] = 'Malha aberta (sem realimentação)';
$string['classify_signal'] = 'Forma do sinal';
$string['classify_signal_binary'] = 'Duas posições (binário)';
$string['classify_signal_continuous'] = 'Contínuo';
$string['classify_signal_discrete'] = 'Discreto';
$string['classlive_broadcast'] = 'Transmitir para a turma';
$string['classlive_btn'] = 'Turma ao vivo';
$string['classlive_follow'] = 'Seguir professor';
$string['classlive_load'] = 'Carregar';
$string['classlive_name'] = 'Participante';
$string['classlive_received'] = 'Modelo carregado da transmissão do professor.';
$string['classlive_refresh'] = 'Atualizar turma';
$string['classlive_sent'] = 'Modelo enviado para a turma.';
$string['classlive_submit'] = 'Enviar ao quadro';
$string['classlive_submitted'] = 'Enviado ao quadro da turma.';
$string['classlive_title'] = 'Quadro ao vivo da turma';
$string['controllab:broadcast'] = 'Transmitir um modelo ControlLab ao vivo para a turma';
$string['controllab:sharework'] = 'Compartilhar trabalho próprio do ControlLab com o professor';
$string['controllab:viewclasswork'] = 'Ver trabalhos compartilhados do ControlLab na visão da turma';
$string['delete_block'] = 'Excluir bloco';
$string['delete_wire'] = 'Excluir fio';
$string['diagramlabel'] = 'Diagrama de blocos do sistema de controle';
$string['digital_adc'] = 'Resolução A/D';
$string['digital_adc_off'] = 'Ideal (analógico)';
$string['digital_title'] = 'Controle digital (amostragem e A/D)';
$string['digital_ts'] = 'Amostragem Ts';
$string['empty'] = 'Este sistema ainda não tem blocos.';
$string['fault_drift'] = 'Deriva';
$string['fault_none'] = 'Sem falha (saudável)';
$string['fault_offset'] = 'Desvio de zero';
$string['fault_open'] = 'Circuito aberto (fio rompido)';
$string['fault_stuck'] = 'Saída travada';
$string['filtername'] = 'Simulador de sistemas de controle ControlLab';
$string['fullscreen_enter'] = 'Tela cheia';
$string['fullscreen_exit'] = 'Sair da tela cheia';
$string['fuzzy_hint'] = 'Clique em uma célula para alternar sua saída de regra.';
$string['fuzzy_surface_aria'] = 'Mapa de calor da superfície de controle fuzzy';
$string['fuzzy_title'] = 'Tabela de regras fuzzy ({$a})';
$string['ident_btn'] = 'Identificar (K, τ, Tm)';
$string['ident_dead'] = 'Tempo morto Tm';
$string['ident_gain'] = 'Ganho K';
$string['ident_none'] = 'Variação insuficiente na resposta ao degrau para identificar um modelo de primeira ordem.';
$string['ident_tau'] = 'Constante de tempo τ';
$string['ident_title'] = 'Identificação de processo de 1ª ordem (método 63,2%)';
$string['invalid'] = 'O modelo ControlLab não é válido: {$a}';
$string['io_copied'] = 'JSON do modelo copiado para a área de transferência.';
$string['io_copy_json'] = 'Copiar JSON';
$string['io_export_json'] = 'Baixar JSON';
$string['io_export_svg_diagram'] = 'Baixar SVG do diagrama';
$string['io_export_svg_scope'] = 'Baixar SVG do osciloscópio';
$string['io_import_error'] = 'Não foi possível importar o JSON: {$a}';
$string['io_import_json'] = 'Importar JSON';
$string['io_imported'] = 'Modelo ControlLab importado.';
$string['io_menu'] = 'Exportar / Importar';
$string['locked_block'] = 'Bloqueado';
$string['metric_iae'] = 'IAE';
$string['metric_overshoot'] = 'Sobressinal';
$string['metric_risetime'] = 'Tempo de subida (10-90%)';
$string['metric_settling2'] = 'Tempo de acomodação (2%)';
$string['metric_sse'] = 'Erro em regime permanente';
$string['palette'] = 'Paleta de blocos';
$string['pluginname'] = 'Simulador ControlLab';
$string['port_in'] = 'Porta de entrada {$a}';
$string['port_out'] = 'Porta de saída {$a}';
$string['preset'] = 'Exercício';
$string['preset_p01_open_loop'] = 'Malha aberta: resposta ao degrau de um processo';
$string['preset_p02_closed_p'] = 'Malha fechada com controlador P';
$string['preset_p03_boiler_pid'] = 'Controle de temperatura com controlador PID';
$string['preset_p04_relay'] = 'Controle liga/desliga (relé) de temperatura';
$string['preset_p05_steam_boiler'] = 'Diagrama funcional de blocos de caldeira a vapor';
$string['preset_p06_complete_loop'] = 'Exercício: completar a malha fechada';
$string['preset_p07_classify_open'] = 'Exercício: classificar o sistema de controle';
$string['preset_p08_process_dynamics'] = 'Resposta dinâmica de um processo de segunda ordem';
$string['preset_p09_pid_actions'] = 'Comparar ações P, PI, PD e PID';
$string['preset_p10_zn_tuning'] = 'Exercício: estabilidade e sintonia Ziegler-Nichols';
$string['preset_p11_pt100_bench'] = 'Bancada de sensores: característica estática Pt100';
$string['preset_p12_pressure_hysteresis'] = 'Bancada de sensores: transmissor de pressão 4-20 mA com histerese';
$string['preset_p13_faulty_sensor'] = 'Exercício: diagnosticar e substituir um sensor defeituoso';
$string['preset_p14_speed_servo'] = 'Servo de velocidade de motor CC com perturbação de carga';
$string['preset_p15_position_servo'] = 'Servo de posição de motor CC (braço)';
$string['preset_p16_cascade_servo'] = 'Servo de posição em cascata com tacogerador';
$string['preset_p17_relay_limit_cycle'] = 'Controlador relé: histerese e ciclo limite';
$string['preset_p18_fuzzy_control'] = 'Controlador de lógica fuzzy (tabela 3x3)';
$string['preset_p19_digital_sampling'] = 'Controle digital: período de amostragem e bits A/D';
$string['preset_p20_build_relay'] = 'Exercício: montar um controlador relé de temperatura';
$string['preset_p21_boiler_temp'] = 'Processo: controle de temperatura de câmara térmica';
$string['preset_p22_tank_level'] = 'Processo: controle de nível de líquido em tanque';
$string['preset_p23_pressure_ctrl'] = 'Processo: controle de pressão em vaso';
$string['preset_p24_lighting_ctrl'] = 'Processo: controle de iluminação de bancada';
$string['preset_p25_wiring_4_20ma'] = 'Exercício: ligar uma cadeia de medição 4-20 mA';
$string['preset_p26_bug_positive_fb'] = 'Encontrar a falha: sinal de realimentação errado';
$string['preset_p27_bug_missing_i'] = 'Encontrar a falha: falta ação integral';
$string['preset_p28_bug_saturated'] = 'Encontrar a falha: atuador saturado';
$string['preset_p29_bug_sensor_offset'] = 'Encontrar a falha: sensor defeituoso em malha fechada';
$string['presetgroup_advanced'] = 'Controle relé, fuzzy e digital';
$string['presetgroup_diagnostics'] = 'Diagnóstico de falhas';
$string['presetgroup_exercises'] = 'Exercícios de diagramas de blocos';
$string['presetgroup_processes'] = 'Cenas de processos e fiação';
$string['presetgroup_regulation'] = 'Malhas de controle';
$string['presetgroup_sensors'] = 'Transdutores de medição';
$string['presetgroup_servos'] = 'Sistemas servo';
$string['presetgroup_structure'] = 'Estrutura de um sistema';
$string['privacy:metadata:live'] = 'Armazena a transmissão ao vivo ativa do professor de um exercício ControlLab.';
$string['privacy:metadata:live:contextid'] = 'O contexto da página que contém o exercício.';
$string['privacy:metadata:live:state'] = 'O modelo de sistema de controle transmitido (JSON).';
$string['privacy:metadata:live:timemodified'] = 'Quando a transmissão foi atualizada pela última vez.';
$string['privacy:metadata:live:userid'] = 'O ID do professor que transmite.';
$string['privacy:metadata:work'] = 'Armazena a última cópia de um exercício ControlLab compartilhada por um estudante para a visão da turma.';
$string['privacy:metadata:work:contextid'] = 'O contexto da página que contém o exercício.';
$string['privacy:metadata:work:state'] = 'O modelo de sistema de controle do estudante (JSON).';
$string['privacy:metadata:work:timemodified'] = 'Quando a cópia foi salva pela última vez.';
$string['privacy:metadata:work:userid'] = 'O ID do estudante.';
$string['privacy:path'] = 'Trabalhos compartilhados ControlLab';
$string['privacy:pathlive'] = 'Transmissões ao vivo ControlLab';
$string['readonlynote'] = 'Visualização somente leitura.';
$string['redo'] = 'Refazer';
$string['report_btn'] = 'Relatório de laboratório';
$string['report_conclusion'] = 'Conclusão do estudante';
$string['report_copied'] = 'Resumo copiado para a área de transferência.';
$string['report_copy_text'] = 'Copiar resumo em texto';
$string['report_export_html'] = 'Exportar relatório HTML';
$string['report_exported'] = 'Relatório HTML baixado.';
$string['report_metrics'] = 'Métricas da resposta ao degrau';
$string['report_placeholder'] = 'Escreva suas observações e conclusão sobre a resposta do sistema de controle...';
$string['report_title'] = 'Relatório de prática de laboratório';
$string['restore_original'] = 'Restaurar original';
$string['restored'] = 'Restaurado ao modelo original.';
$string['scene_boiler_title'] = 'Cena câmara térmica / caldeira';
$string['scene_disturbance_active'] = 'Perturbação ativa';
$string['scene_flow_title'] = 'Cena tubulação de vazão';
$string['scene_humidity_title'] = 'Cena câmara de umidade';
$string['scene_lighting_title'] = 'Cena de iluminação';
$string['scene_load_active'] = 'Torque de carga ativo';
$string['scene_pause'] = 'Pausar';
$string['scene_play'] = 'Reproduzir';
$string['scene_position_aria'] = 'Mostrador do braço do servo de posição';
$string['scene_position_title'] = 'Cena servo de posição';
$string['scene_pressure_title'] = 'Cena vaso de pressão';
$string['scene_speed_aria'] = 'Rotor e medidor do servo de velocidade';
$string['scene_speed_title'] = 'Cena servo de velocidade';
$string['scene_tank_title'] = 'Cena nível de tanque';
$string['scope_aria'] = 'Osciloscópio mostrando setpoint, saída do processo e sinal de controle';
$string['scope_show_u'] = 'Mostrar u(t)';
$string['scope_title'] = 'Osciloscópio';
$string['sensor_encoder'] = 'Encoder incremental';
$string['sensor_flow'] = 'Transdutor de vazão (4-20 mA)';
$string['sensor_level'] = 'Transdutor de nível (4-20 mA)';
$string['sensor_linear'] = 'Transdutor linear';
$string['sensor_ntc'] = 'Termistor NTC 10k';
$string['sensor_potentiometer'] = 'Potenciômetro rotativo';
$string['sensor_pressure'] = 'Transmissor de pressão (4-20 mA)';
$string['sensor_pt100'] = 'RTD Pt100';
$string['sensor_tachogenerator'] = 'Tacogerador CC';
$string['sensor_thermocouple'] = 'Termopar tipo K';
$string['signal_label'] = 'Rótulo do sinal';
$string['signal_placeholder'] = 'ex. e(t)';
$string['sum_signs'] = 'Sinais (+ / -)';
$string['taskcleanupwork'] = 'Limpar trabalhos antigos do ControlLab e transmissões expiradas';
$string['theme_dark'] = 'Tema escuro';
$string['theme_light'] = 'Tema claro';
$string['toolbar'] = 'Barra de ferramentas ControlLab';
$string['topology_closed'] = 'Malha fechada (realimentação)';
$string['topology_open'] = 'Malha aberta';
$string['trace_sp'] = 'Setpoint w(t)';
$string['trace_u'] = 'Controle u(t)';
$string['trace_y'] = 'Saída y(t)';
$string['tuner_form_isa'] = 'ISA (Kp, Ti, Td)';
$string['tuner_form_parallel'] = 'Paralelo (Kp, Ki, Kd)';
$string['tuner_title'] = 'Sintonizador PID ({$a})';
$string['undo'] = 'Desfazer';
$string['wire_connected'] = 'Conexão adicionada.';
$string['wire_error'] = 'Não é possível conectar: {$a}';
$string['wire_pick_in'] = 'Selecione uma porta de entrada para concluir a conexão ou pressione Escape para cancelar.';
$string['wire_pick_out'] = 'Selecione uma porta de saída para concluir a conexão ou pressione Escape para cancelar.';
$string['wire_selected'] = 'Fio: {$a}';
$string['wiring_amp'] = 'Amplificador';
$string['wiring_aria'] = 'Esquema de fiação da cadeia de medição';
$string['wiring_clear'] = 'Limpar fios';
$string['wiring_ctrl'] = 'AI do controlador';
$string['wiring_issue_missing_power'] = 'A alimentação + não está conectada ao transdutor +.';
$string['wiring_issue_open_loop'] = 'A malha de sinal está incompleta (fio ausente).';
$string['wiring_issue_range_mismatch'] = 'A faixa de entrada do controlador não corresponde ao sinal do transdutor.';
$string['wiring_issue_reversed_polarity'] = 'Polaridade invertida detectada (+ conectado a -).';
$string['wiring_issue_short_circuit'] = 'Curto-circuito nos terminais da fonte (+ para -).';
$string['wiring_ok'] = 'A cadeia de medição está ligada corretamente e a faixa corresponde.';
$string['wiring_psu'] = 'Fonte 24 V CC';
$string['wiring_range'] = 'Faixa AI do controlador:';
$string['wiring_title'] = 'Fiação da cadeia de medição ({$a})';
$string['wiring_tx'] = 'Transdutor';
