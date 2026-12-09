# ControlLab TODO

Plan: `docs/moodle-controllab/PLAN-00-controllab.md` in the codelabedu workspace. A finished item is deleted here and written to
CHANGELOG. Code, README and CHANGELOG are English; every new string goes to `en`, `sr_lt` and `sr_cr`.

## Next: phase B (0.3.0)

- Simulation engine (`engine/sim.js`, `engine/plants.js`, `engine/blocks.js`) and PHP twin in `qtype_controllab`, with golden
  cases for first-order, first-order + dead time, integrator, second-order plants and P/PI/PD/PID controllers.
- Oscilloscope (`ui/scope.js`) with step-response metrics (overshoot, rise time 10-90%, settling time 2%/5%, steady-state error,
  IAE) and live parameter tuner (`ui/tuner.js`, Kp/Ti/Td sliders).
- qtype checks `step_response`, `stable` and `tune`.
