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
 * Strings for component 'filter_controllab', language 'fr'.
 *
 * @package    filter_controllab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$string['addblock'] = 'Ajouter un bloc :';
$string['autolayout'] = 'Disposition automatique';
$string['bench_catalog'] = 'Catalogue des transducteurs';
$string['bench_chart_aria'] = 'Graphique de la caractéristique statique du transducteur';
$string['bench_clear'] = 'Effacer les points';
$string['bench_fault_guess'] = 'Diagnostic de panne';
$string['bench_hysteresis'] = 'Hystérésis';
$string['bench_linear'] = 'Linéaire';
$string['bench_linearity'] = 'Linéarité';
$string['bench_nonlinear'] = 'Non linéaire';
$string['bench_output'] = 'Sortie';
$string['bench_range'] = 'Plage';
$string['bench_record'] = 'Enregistrer le point';
$string['bench_replace'] = 'Remplacer le capteur défectueux';
$string['bench_replaced'] = 'Capteur remplacé';
$string['bench_select'] = 'Sélectionner';
$string['bench_selected'] = 'Sélectionné';
$string['bench_sensitivity'] = 'Sensibilité';
$string['bench_title'] = 'Banc capteurs : {$a}';
$string['bench_transducer'] = 'Transducteur';
$string['block_added'] = 'Bloc {$a} ajouté.';
$string['block_const'] = 'Constante';
$string['block_fuzzy'] = 'Régulateur flou (Fuzzy)';
$string['block_gain'] = 'Gain';
$string['block_pid'] = 'Régulateur PID';
$string['block_plant'] = 'Procédé';
$string['block_ramp'] = 'Rampe';
$string['block_relay'] = 'Régulateur tout-ou-rien (relais)';
$string['block_saturation'] = 'Limiteur';
$string['block_sensor'] = 'Transducteur de mesure';
$string['block_step'] = 'Échelon d\'entrée';
$string['block_sum'] = 'Sommateur';
$string['blockid'] = 'Bloc';
$string['blockparams'] = 'Paramètres';
$string['blocks'] = 'Blocs du système';
$string['blocktype'] = 'Type';
$string['cannot_delete'] = 'Ce bloc est verrouillé et ne peut pas être supprimé.';
$string['classification'] = 'Classification :';
$string['classify_choose'] = '-- choisir --';
$string['classify_domain'] = 'Domaine';
$string['classify_domain_analog'] = 'Analogique';
$string['classify_domain_digital'] = 'Numérique';
$string['classify_loop'] = 'Structure de boucle';
$string['classify_loop_closed'] = 'Boucle fermée (avec rétroaction)';
$string['classify_loop_open'] = 'Boucle ouverte (sans rétroaction)';
$string['classify_signal'] = 'Forme du signal';
$string['classify_signal_binary'] = 'Deux positions (binaire)';
$string['classify_signal_continuous'] = 'Continu';
$string['classify_signal_discrete'] = 'Discret';
$string['classlive_broadcast'] = 'Diffuser à la classe';
$string['classlive_btn'] = 'Classe en direct';
$string['classlive_follow'] = 'Suivre l\'enseignant';
$string['classlive_load'] = 'Charger';
$string['classlive_name'] = 'Participant';
$string['classlive_received'] = 'Modèle chargé depuis la diffusion de l\'enseignant.';
$string['classlive_refresh'] = 'Actualiser la classe';
$string['classlive_sent'] = 'Modèle envoyé à la classe.';
$string['classlive_submit'] = 'Envoyer au tableau';
$string['classlive_submitted'] = 'Envoyé au tableau de classe.';
$string['classlive_title'] = 'Tableau de classe en direct';
$string['controllab:broadcast'] = 'Diffuser un modèle ControlLab en direct à la classe';
$string['controllab:sharework'] = 'Partager son propre travail ControlLab avec l\'enseignant';
$string['controllab:viewclasswork'] = 'Voir les travaux ControlLab partagés par les étudiants dans la vue classe';
$string['delete_block'] = 'Supprimer le bloc';
$string['delete_wire'] = 'Supprimer le fil';
$string['diagramlabel'] = 'Schéma-bloc du système de commande';
$string['digital_adc'] = 'Résolution CAN (A/N)';
$string['digital_adc_off'] = 'Idéal (analogique)';
$string['digital_title'] = 'Commande numérique (échantillonnage & CAN)';
$string['digital_ts'] = 'Échantillonnage Ts';
$string['empty'] = 'Ce système ne contient aucun bloc pour le moment.';
$string['fault_drift'] = 'Dérive';
$string['fault_none'] = 'Aucune panne (sain)';
$string['fault_offset'] = 'Décalage du zéro';
$string['fault_open'] = 'Circuit ouvert (fil coupé)';
$string['fault_stuck'] = 'Sortie bloquée';
$string['filtername'] = 'Simulateur d\'automatique ControlLab';
$string['fullscreen_enter'] = 'Plein écran';
$string['fullscreen_exit'] = 'Quitter le plein écran';
$string['fuzzy_hint'] = 'Cliquez sur une cellule pour faire défiler la sortie de règle.';
$string['fuzzy_surface_aria'] = 'Carte de chaleur de la surface de commande floue';
$string['fuzzy_title'] = 'Table de règles floues ({$a})';
$string['ident_btn'] = 'Identifier (K, τ, Tm)';
$string['ident_dead'] = 'Temps mort Tm';
$string['ident_gain'] = 'Gain K';
$string['ident_none'] = 'Variation insuffisante de la réponse indicielle pour identifier un modèle du premier ordre.';
$string['ident_tau'] = 'Constante de temps τ';
$string['ident_title'] = 'Identification du procédé du 1er ordre (méthode des 63,2 %)';
$string['invalid'] = 'Le modèle ControlLab n\'est pas valide : {$a}';
$string['io_copied'] = 'JSON du modèle copié dans le presse-papiers.';
$string['io_copy_json'] = 'Copier le JSON';
$string['io_export_json'] = 'Télécharger le JSON';
$string['io_export_svg_diagram'] = 'Télécharger le schéma SVG';
$string['io_export_svg_scope'] = 'Télécharger l\'oscilloscope SVG';
$string['io_import_error'] = 'Impossible d\'importer le JSON : {$a}';
$string['io_import_json'] = 'Importer le JSON';
$string['io_imported'] = 'Modèle ControlLab importé.';
$string['io_menu'] = 'Exporter / Importer';
$string['locked_block'] = 'Verrouillé';
$string['metric_iae'] = 'IAE';
$string['metric_overshoot'] = 'Dépassement';
$string['metric_risetime'] = 'Temps de montée (10-90 %)';
$string['metric_settling2'] = 'Temps de réponse (2 %)';
$string['metric_sse'] = 'Erreur statique';
$string['palette'] = 'Palette de blocs';
$string['pluginname'] = 'Simulateur ControlLab';
$string['port_in'] = 'Port d\'entrée {$a}';
$string['port_out'] = 'Port de sortie {$a}';
$string['preset'] = 'Exercice';
$string['preset_p01_open_loop'] = 'Boucle ouverte : réponse indicielle d\'un procédé';
$string['preset_p02_closed_p'] = 'Boucle fermée avec régulateur P';
$string['preset_p03_boiler_pid'] = 'Régulation de température avec régulateur PID';
$string['preset_p04_relay'] = 'Régulation de température tout-ou-rien (relais)';
$string['preset_p05_steam_boiler'] = 'Schéma-bloc fonctionnel d\'une chaudière à vapeur';
$string['preset_p06_complete_loop'] = 'Exercice : compléter la boucle fermée';
$string['preset_p07_classify_open'] = 'Exercice : classifier le système de commande';
$string['preset_p08_process_dynamics'] = 'Réponse dynamique d\'un procédé du second ordre';
$string['preset_p09_pid_actions'] = 'Comparer les actions P, PI, PD et PID';
$string['preset_p10_zn_tuning'] = 'Exercice : stabilité et réglage de Ziegler-Nichols';
$string['preset_p11_pt100_bench'] = 'Banc capteurs : caractéristique statique Pt100';
$string['preset_p12_pressure_hysteresis'] = 'Banc capteurs : transmetteur de pression 4-20 mA avec hystérésis';
$string['preset_p13_faulty_sensor'] = 'Exercice : diagnostiquer et remplacer un capteur défectueux';
$string['preset_p14_speed_servo'] = 'Asservissement de vitesse moteur CC avec perturbation de charge';
$string['preset_p15_position_servo'] = 'Asservissement de position moteur CC (bras)';
$string['preset_p16_cascade_servo'] = 'Asservissement de position en cascade avec génératrice tachymétrique';
$string['preset_p17_relay_limit_cycle'] = 'Régulateur relais : hystérésis et cycle limite';
$string['preset_p18_fuzzy_control'] = 'Régulateur à logique floue (table 3×3)';
$string['preset_p19_digital_sampling'] = 'Commande numérique : période d\'échantillonnage et bits CAN';
$string['preset_p20_build_relay'] = 'Exercice : construire un régulateur relais de température';
$string['preset_p21_boiler_temp'] = 'Procédé : régulation de température d\'une enceinte chauffante';
$string['preset_p22_tank_level'] = 'Procédé : régulation de niveau d\'un réservoir';
$string['preset_p23_pressure_ctrl'] = 'Procédé : régulation de pression d\'une cuve';
$string['preset_p24_lighting_ctrl'] = 'Procédé : régulation d\'éclairage d\'un poste de travail';
$string['preset_p25_wiring_4_20ma'] = 'Exercice : câbler une chaîne de mesure 4-20 mA';
$string['preset_p26_bug_positive_fb'] = 'Trouver la panne : mauvais signe de rétroaction';
$string['preset_p27_bug_missing_i'] = 'Trouver la panne : action intégrale manquante';
$string['preset_p28_bug_saturated'] = 'Trouver la panne : actionneur saturé';
$string['preset_p29_bug_sensor_offset'] = 'Trouver la panne : capteur défectueux en boucle fermée';
$string['presetgroup_advanced'] = 'Commande relais, floue et numérique';
$string['presetgroup_diagnostics'] = 'Recherche de pannes';
$string['presetgroup_exercises'] = 'Exercices de schémas-blocs';
$string['presetgroup_processes'] = 'Scènes de procédés et câblage';
$string['presetgroup_regulation'] = 'Boucles de régulation';
$string['presetgroup_sensors'] = 'Transducteurs de mesure';
$string['presetgroup_servos'] = 'Systèmes asservis';
$string['presetgroup_structure'] = 'Structure d\'un système';
$string['privacy:metadata:live'] = 'Stocke la diffusion en direct active de l\'enseignant pour un exercice ControlLab.';
$string['privacy:metadata:live:contextid'] = 'Le contexte de la page contenant l\'exercice.';
$string['privacy:metadata:live:state'] = 'Le modèle de système de commande diffusé (JSON).';
$string['privacy:metadata:live:timemodified'] = 'Date de dernière mise à jour de la diffusion.';
$string['privacy:metadata:live:userid'] = 'L\'identifiant de l\'enseignant qui diffuse.';
$string['privacy:metadata:work'] = 'Stocke la dernière copie d\'un exercice ControlLab partagée par un étudiant pour la vue classe.';
$string['privacy:metadata:work:contextid'] = 'Le contexte de la page contenant l\'exercice.';
$string['privacy:metadata:work:state'] = 'Le modèle de système de commande de l\'étudiant (JSON).';
$string['privacy:metadata:work:timemodified'] = 'Date de dernière sauvegarde de la copie.';
$string['privacy:metadata:work:userid'] = 'L\'identifiant de l\'étudiant.';
$string['privacy:path'] = 'Travaux partagés ControlLab';
$string['privacy:pathlive'] = 'Diffusions en direct ControlLab';
$string['readonlynote'] = 'Vue en lecture seule.';
$string['redo'] = 'Rétablir';
$string['report_btn'] = 'Compte rendu';
$string['report_conclusion'] = 'Conclusion de l\'étudiant';
$string['report_copied'] = 'Résumé copié dans le presse-papiers.';
$string['report_copy_text'] = 'Copier le résumé texte';
$string['report_export_html'] = 'Exporter le rapport HTML';
$string['report_exported'] = 'Rapport HTML téléchargé.';
$string['report_metrics'] = 'Métriques de la réponse indicielle';
$string['report_placeholder'] = 'Rédigez vos observations et votre conclusion sur la réponse du système...';
$string['report_title'] = 'Compte rendu de travaux pratiques';
$string['restore_original'] = 'Restaurer l\'original';
$string['restored'] = 'Modèle d\'origine restauré.';
$string['scene_boiler_title'] = 'Scène enceinte chauffante / chaudière';
$string['scene_disturbance_active'] = 'Perturbation active';
$string['scene_flow_title'] = 'Scène conduite de débit';
$string['scene_humidity_title'] = 'Scène chambre d\'humidité';
$string['scene_lighting_title'] = 'Scène d\'éclairage';
$string['scene_load_active'] = 'Couple de charge actif';
$string['scene_pause'] = 'Pause';
$string['scene_play'] = 'Lecture';
$string['scene_position_aria'] = 'Cadran du bras du servomoteur de position';
$string['scene_position_title'] = 'Scène servomoteur de position';
$string['scene_pressure_title'] = 'Scène cuve sous pression';
$string['scene_speed_aria'] = 'Rotor et jauge du servomoteur de vitesse';
$string['scene_speed_title'] = 'Scène servomoteur de vitesse';
$string['scene_tank_title'] = 'Scène niveau de réservoir';
$string['scope_aria'] = 'Oscilloscope affichant consigne, sortie du procédé et signal de commande';
$string['scope_show_u'] = 'Afficher u(t)';
$string['scope_title'] = 'Oscilloscope';
$string['sensor_encoder'] = 'Codeur incrémental';
$string['sensor_flow'] = 'Transducteur de débit (4-20 mA)';
$string['sensor_level'] = 'Transducteur de niveau (4-20 mA)';
$string['sensor_linear'] = 'Transducteur linéaire';
$string['sensor_ntc'] = 'Thermistance NTC 10k';
$string['sensor_potentiometer'] = 'Potentiomètre rotatif';
$string['sensor_pressure'] = 'Transmetteur de pression (4-20 mA)';
$string['sensor_pt100'] = 'Sonde Pt100';
$string['sensor_tachogenerator'] = 'Génératrice tachymétrique CC';
$string['sensor_thermocouple'] = 'Thermocouple type K';
$string['signal_label'] = 'Libellé du signal';
$string['signal_placeholder'] = 'ex. e(t)';
$string['sum_signs'] = 'Signes (+ / -)';
$string['taskcleanupwork'] = 'Nettoyer les anciens travaux ControlLab et les diffusions expirées';
$string['theme_dark'] = 'Thème sombre';
$string['theme_light'] = 'Thème clair';
$string['toolbar'] = 'Barre d\'outils ControlLab';
$string['topology_closed'] = 'Boucle fermée (rétroaction)';
$string['topology_open'] = 'Boucle ouverte';
$string['trace_sp'] = 'Consigne w(t)';
$string['trace_u'] = 'Commande u(t)';
$string['trace_y'] = 'Sortie y(t)';
$string['tuner_form_isa'] = 'ISA (Kp, Ti, Td)';
$string['tuner_form_parallel'] = 'Parallèle (Kp, Ki, Kd)';
$string['tuner_title'] = 'Réglage PID ({$a})';
$string['undo'] = 'Annuler';
$string['wire_connected'] = 'Connexion ajoutée.';
$string['wire_error'] = 'Connexion impossible : {$a}';
$string['wire_pick_in'] = 'Sélectionnez un port d\'entrée pour terminer la connexion ou appuyez sur Échap pour annuler.';
$string['wire_pick_out'] = 'Sélectionnez un port de sortie pour terminer la connexion ou appuyez sur Échap pour annuler.';
$string['wire_selected'] = 'Fil : {$a}';
$string['wiring_amp'] = 'Amplificateur';
$string['wiring_aria'] = 'Schéma de câblage de la chaîne de mesure';
$string['wiring_clear'] = 'Effacer les fils';
$string['wiring_ctrl'] = 'Entrée AI régulateur';
$string['wiring_issue_missing_power'] = 'L\'alimentation + n\'est pas reliée au transducteur +.';
$string['wiring_issue_open_loop'] = 'La boucle de signal est incomplète (fil manquant).';
$string['wiring_issue_range_mismatch'] = 'La plage d\'entrée du régulateur ne correspond pas au signal du transducteur.';
$string['wiring_issue_reversed_polarity'] = 'Inversion de polarité détectée (+ relié à -).';
$string['wiring_issue_short_circuit'] = 'Court-circuit aux bornes de l\'alimentation (+ vers -).';
$string['wiring_ok'] = 'La chaîne de mesure est correctement câblée et la plage correspond.';
$string['wiring_psu'] = 'Alim. 24 V CC';
$string['wiring_range'] = 'Plage AI régulateur :';
$string['wiring_title'] = 'Câblage de la chaîne de mesure ({$a})';
$string['wiring_tx'] = 'Transducteur';
