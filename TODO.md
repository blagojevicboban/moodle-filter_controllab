# ControlLab TODO

Plan: `docs/moodle-controllab/PLAN-00-controllab.md` in the codelabedu workspace. A finished item is deleted here and written to
CHANGELOG. Code, README and CHANGELOG are English; every new string goes to `en`, `sr_lt` and `sr_cr`.

## Next: phase D (0.5.0)

- DC motor plant with tachogenerator and encoder feedback, position and speed servo systems, cascade control (speed loop
  inside position loop), and load-torque disturbance.
- SVG servo scenes: position servo (arm with target angle) and speed servo (fan/conveyor).
- qtype check `servo_target` (position within window at time t without overshoot/oscillation above threshold).
