# Changelog

## 0.4.0 - 2026-12-09 (alpha, phase C)
- Measuring transducer engine (`engine/sensors.js`) covering 10 transducers in Q16 fixed-point: linear, Pt100, NTC 10k,
  type-K thermocouple, rotary potentiometer, incremental encoder, DC tachogenerator, pressure (4-20 mA), level (4-20 mA),
  and quadratic flow (4-20 mA), plus offset, hysteresis, drift, and faults (offset, drift, stuck, open-circuit).
- Interactive Sensorbench (`ui/sensorbench.js`): stimulus slider with rising/falling direction tracking, live digital meter,
  point recording, SVG static characteristic chart, sensitivity and hysteresis inputs, fault diagnosis and sensor replacement,
  and transducer catalog table.
- Phase C presets (`p11_pt100_bench`, `p12_pressure_hysteresis`, `p13_faulty_sensor`), golden sensor cases
  (`sensor-cases.json`) shared with `qtype_controllab`, and EN/SR strings.

## 0.3.0 - 2026-12-09 (alpha, phase B)
- Deterministic Q16 time-domain simulation engine (`engine/sim.js`) with explicit Euler integration for first-order,
  first-order with dead time, second-order and integrator plants, plus step/ramp/const sources, summing points, gain,
  saturation, relay with hysteresis, and ISA PID with derivative filter and clamping anti-windup.
- Pure SVG oscilloscope (`ui/scope.js`) showing setpoint w(t), process output y(t) and control u(t), 2% settling band, peak
  and settling markers, and live step-response metrics (overshoot, rise time 10-90%, settling time 2%, steady-state error, IAE).
- Live PID parameter tuner (`ui/tuner.js`) with Kp/Ti/Td sliders and P/PI/PD/PID action mode buttons.
- Phase B curriculum presets (`p08_process_dynamics`, `p09_pid_actions`, `p10_zn_tuning`), golden simulation cases
  (`sim-cases.json`) shared with `qtype_controllab`, and EN/SR strings.

## 0.2.0 - 2026-12-09 (alpha, phase A)
- Interactive block diagram editor: block palette, two-click/two-tap and keyboard wiring between ports, pointer dragging on a
  grid, arrow-key nudging, block and wire inspector (parameters, summing-point signs, signal labels), undo/redo history, and
  auto-layout.
- Orthogonal A* wire router (`ui/route.js`) that avoids crossing block bodies and places signal labels cleanly.
- Model extensions (`controllab-v1`): optional signal labels on links, optional node coordinates, technical documentation
  (`meta.description`), system classification (`loop`, `domain`, `signal`), editing constraints (`locked`, `mode`,
  `hideAnalysis`), and structural topology analysis (`analyzeTopology`).
- Module 1 presets: steam boiler functional block diagram (`p05_steam_boiler`), complete-the-loop exercise
  (`p06_complete_loop`), and open-loop classification exercise (`p07_classify_open`), with updated EN/SR strings.

## 0.1.0 - 2026-12-09 (alpha)
- Skeleton of the ControlLab filter: the controllab-v1 model with validation (plant, blocks, links, no algebraic loops), Q16
  fixed-point arithmetic, a read-only workspace (exercise menu, block diagram with feedback wires, table of blocks), four starter
  exercises, English and Serbian (Latin and Cyrillic) strings.
- Golden cases for the arithmetic and the model validation, shared with the PHP verifier of qtype_controllab.
- Draft of the calculation rules in docs/SEMANTICS.md.
