# ControlLab semantics (draft, phase 0)

This file is the single source of truth for how a controllab-v1 model is calculated. The JavaScript engine
(`amd/src/engine`) and the PHP engine of `qtype_controllab` must both follow it, and every golden case runs through both.
Settle a doubt here before writing code.

## Status

Phase 0 has the arithmetic (`fixed.js`) and the validation (`model.js`) only. The rules below for the simulation are the plan
for phase B and are changed when the engine proves them wrong.

## Numbers

- Every value is a Q16 integer: the real number times 65536, limited to +-2147483647 (about +-32767.99998). A result outside
  the range saturates; it never wraps.
- A model gives numbers as decimal strings: an optional minus, at most 5 integer digits, at most 6 fraction digits ("1.5",
  "-0.25"). Extra digits are truncated toward zero when converted. No exponents, no plus sign.
- Multiplication and division truncate toward zero. Division by zero is a model error, not a value.
- Times are integer milliseconds (0 to 600000). The step `meta.dtMs` is 1 to 100 ms; `meta.durationMs` is the length of one run.

## Time and the step

The process is continuous, the calculation is discrete: one step every `dtMs` of virtual time, explicit (forward) Euler
integration. Wall-clock time never affects a result. Animation only draws what is already calculated.

A first-order lag with time constant tau is stable and meaningful only when `tauMs >= 5 * dtMs`; every `tauMs`, `tau1Ms` and
`tau2Ms` is checked against that when the model is validated. Dead time `deadMs` is a whole number of steps (a multiple of
`dtMs`), implemented as a delay line.

## Order of calculation in one step (phase B)

1. Source blocks (step, ramp, const) give their value for the time of the step.
2. Blocks are calculated in the order of the signal flow from the sources to the plant input (a topological order).
3. The plant takes its input and advances by one step; its output is the value the next step sees.

The plant is the only block with memory in the loop, so a loop is allowed only when it passes through the plant. A loop
made of blocks only is an algebraic loop and the model is rejected ("algebraic loop").

## Blocks

| Block | Meaning |
|---|---|
| `step`, `ramp`, `const` | Sources: a jump at `atMs`, a straight rise from `atMs` for `durMs`, a constant. |
| `sum` | Adds its inputs with the signs of `signs` ("+-" is input 1 minus input 2); inputs are `sum.1`, `sum.2`, ... |
| `gain` | Multiplies by `k`. |
| `saturation` | Limits to [`lo`, `hi`]. |
| `pid` | ISA form: `kp * (e + (1/ti) * integral(e) + td * de/dt)`. `ti = 0` switches the integral off, `td = 0` the derivative. Optional `limits` and `antiWindup`. |
| `relay` | Two-position controller with hysteresis: switches to `high` when the input reaches `on` and to `low` when it falls to `off`. |
| `sensor` | Measuring transducer; `kind` selects its characteristic (only `linear` for now). |

Open decisions for phase B: derivative filtering, the discrete form of the integral (rectangle rule), anti-windup by
clamping, the first step of the derivative term, the definition of overshoot, rise time (10 to 90 %), settling time (2 % and
5 % bands) and steady-state error, and the initial state of the plant.
