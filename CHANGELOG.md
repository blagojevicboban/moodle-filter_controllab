# Changelog

## 1.2.0 - 2027-01-01

- Optional Lab Tutor: with the plugin `local_labtutor` installed and switched on, a tutor character beside an exercise gives three levels of hints, never the solution. Without that plugin nothing changes.

## 1.1.0 - 2026-12-28
- Performance: converted core engine and workspace modules (`model-lazy`, `sim-lazy`, `wiringcheck-lazy`, `workspace-lazy`) to true lazy loading and dynamically load optional panels (`presets`, `scene`, `sensorbench`, `wiring`, `fuzzyui`, `report`, `classlive`, `io`, `ident`) on demand, reducing Moodle `first.js` footprint by ~55 KB.
- Server-side Class view and Follow the teacher: added `filter_controllab_work` and `filter_controllab_live` tables, capabilities, AJAX web services with separate-groups support, daily cleanup task, and full Moodle Privacy API support (retaining `BroadcastChannel` fallback outside Moodle). A refused broadcast or submission shows the error of the server.
- PID tuner: added synced numeric inputs for exact parameter entry and an ISA (`Kp, Ti, Td`) / Parallel (`Kp, Ki, Kd`) toggle; in the parallel form a new `Kp` keeps `Ki` and `Kd`.
- Toolbar Export / Import menu: download or copy `controllab-v1` JSON, import validated JSON in sandbox mode, and download diagram or oscilloscope SVGs.
- Process identification: added first-order step-response identification (`K`, `τ`, `T_m` via the 63.2% method) directly in the oscilloscope.
- UX and polish: added `showReport`/`showClassLive` options (hidden in quizzes/assignments), automatic Moodle dark theme (`data-bs-theme="dark"` / `prefers-color-scheme`) detection, responsive mobile CSS (`@media (max-width: 768px)`), and per-page `js_call_amd` deduplication in `text_filter`.

## 1.0.2 - 2026-12-27
- Fixed: the parameter table and the lab report show the time and the value of a load disturbance instead of `[object Object]`.
- Fixed: process scenes such as the heating chamber show "Disturbance active" instead of "Load torque active".

## 1.0.1 - 2026-12-20

- Faster pages on the whole site: the internal modules are no longer part of the JavaScript that Moodle loads on every page (first.js). They are loaded only on pages that use the plugin.

## 1.0.0 - 2026-12-10 (stable)
- First stable release (`MATURITY_STABLE`) for Moodle 4.5 to 5.3: 29 built-in exercises across block diagrams, PID control,
  10 measuring transducers and Sensorbench, DC motor speed/position servos, relay and 3x3/5x5 fuzzy controllers, digital
  ZOH/ADC sampling, 6 process SVG scenes, 4-20 mA / 0-10 V measuring-chain wiring, fault-finding exercises, printable HTML
  lab reports, BroadcastChannel class live mode, fullscreen, dark/light theme toggle and restore-original button.
- Updated `description.html`, `README.md`, and `docs/SEMANTICS.md` for 1.0.0.

## 0.8.0 - 2026-12-10 (alpha, phase G)
- Four fault-finding exercises (`p26_bug_positive_fb`, `p27_bug_missing_i`, `p28_bug_saturated`, `p29_bug_sensor_offset`)
  covering reversed feedback polarity, missing integral action, saturated actuator and offset sensor fault.
- Lab exercise report builder (`ui/report.js`): student conclusion field (`model.report.conclusion`), standalone printable
  HTML export with embedded diagram and oscilloscope SVGs, and plain-text summary copy.
- Teacher broadcast and class live board (`ui/classlive.js`) using `BroadcastChannel` for live classroom demos and student
  result comparison, plus EN/SR strings.

## 0.7.0 - 2026-12-10 (alpha, phase F)
- Six interactive SVG process scenes (`meta.scene`: `boiler`, `tank`, `flow`, `pressure`, `humidity`, `lighting`) in
  `ui/scene.js`, driven strictly by the precomputed Q16 simulation trace with load-disturbance indicators.
- Measuring-chain wiring workbench (`engine/wiringcheck.js`, `ui/wiring.js`) for block-teaching exercises: 24 V DC PSU,
  transducer, amplifier and controller analogue input (`4-20 mA` / `0-10 V`) with live polarity, short-circuit, range and
  continuity diagnostics.
- Phase F presets (`p21_boiler_temp`, `p22_tank_level`, `p23_pressure_ctrl`, `p24_lighting_ctrl`, `p25_wiring_4_20ma`) and
  EN/SR strings.

## 0.6.0 - 2026-12-10 (alpha, phase E)
- Fuzzy logic controller block (`fuzzy`) in Q16 with 3x3 or 5x5 rule table, triangular membership functions and
  weighted-average defuzzification, plus interactive rule table editor and 9x9 SVG control surface heatmap (`ui/fuzzyui.js`).
- Digital control support (`meta.digital`: zero-order hold sampling period `sampleMs` and uniform A/D converter quantization
  `adcBits`), with live Ts and A/D resolution controls.
- Phase E presets (`p17_relay_limit_cycle`, `p18_fuzzy_control`, `p19_digital_sampling`, `p20_build_relay`), extended golden
  simulation cases (`fuzzy_3x3`, `digital_zoh_adc`), and EN/SR strings.

## 0.5.0 - 2026-12-09 (alpha, phase D)
- DC motor servo plants in Q16 (`dc_speed` and `dc_position`) with armature saturation (`uMax`), step load-torque
  disturbance (`load: {atMs, value}`), and inner-loop tachogenerator velocity feedback (`kv`).
- Interactive SVG servo scenes (`ui/scene.js`): position servo arm dial and speed servo rotor + gauge bar with Play/Pause
  and time scrubber driven solely by the precomputed simulation trace.
- Phase D presets (`p14_speed_servo`, `p15_position_servo`, `p16_cascade_servo`), extended golden simulation cases, and
  EN/SR strings.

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
