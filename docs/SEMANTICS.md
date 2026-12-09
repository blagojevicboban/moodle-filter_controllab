# ControlLab semantics (phase A)

This file is the single source of truth for how a `controllab-v1` model is validated, analysed and calculated. The JavaScript
engine (`amd/src/engine`) and the PHP engine of `qtype_controllab` must both follow it, and every golden case runs through
both. Settle a doubt here before writing code.

## Status

- Phase 0: Q16 arithmetic (`fixed.js` / `fixed.php`) and core model validation (`model.js` / `program.php`).
- Phase A: signal labels on links, optional layout coordinates, technical documentation (`meta.description`), system
  classification (`classification`), editing constraints (`constraints`), structural topology analysis (`analyzeTopology`),
  and server-side `topology` and `classify` checks in `qtype_controllab`.
- Phase B (planned): time-domain simulation (`sim.js` / `simulator.php`) and step-response metrics.

## Numbers

- Every value is a Q16 integer: the real number times 65536, limited to +-2147483647 (about +-32767.99998). A result outside
  the range saturates; it never wraps.
- A model gives numbers as decimal strings: an optional minus, at most 5 integer digits, at most 6 fraction digits ("1.5",
  "-0.25"). Extra digits are truncated toward zero when converted. No exponents, no plus sign.
- Multiplication and division truncate toward zero. Division by zero is a model error, not a value.
- Times are integer milliseconds (0 to 600000). The step `meta.dtMs` is 1 to 100 ms; `meta.durationMs` is the length of one run.

## Model structure (`controllab-v1`)

- `schema`: must be `"controllab-v1"`.
- `meta`: object with integer `dtMs` (1..100), integer `durationMs` (`dtMs`..600000), optional string `title`, optional string
  `description` (technical documentation shown alongside the diagram).
- `plant`: object with `type` in `{first_order, first_order_dead, second_order, integrator}`, type-specific Q16/ms parameters,
  and optional non-negative integer coordinates `x`, `y`.
- `blocks`: array of block objects, each with unique `id` (`/^[A-Za-z][A-Za-z0-9_]*$/`, never `"plant"`), `type`,
  type-specific parameters, optional non-negative integer coordinates `x`, `y`, and optional string `label`.
- `links`: array of `[from, to]` or `[from, to, label]`. `from` is a node id (no port suffix). `to` is `"id"` or `"id.port"`
  (port `1..4`; required when the target is a `sum` block). Optional `label` is a signal name string (at most 32 characters,
  for example `"w(t)"`, `"e(t)"`, `"u(t)"`, `"y(t)"`). Duplicate target inputs and algebraic loops (a directed cycle not
  passing through `plant`) are rejected.
- `classification` (optional object): student or author classification of the system:
  - `loop`: `"open"` or `"closed"`
  - `domain`: `"analog"` or `"digital"`
  - `signal`: `"continuous"`, `"discrete"`, or `"binary"`
- `constraints` (optional object):
  - `locked`: array of node ids (block ids or `"plant"`) that cannot be edited or deleted in the editor.
  - `mode`: `"sandbox"`, `"readonly"`, or `"classify"`.
  - `hideAnalysis`: boolean; when true, hides the automatic open/closed badge in the UI.

## Topology analysis (phase A)

Given a valid `controllab-v1` model, the directed graph has vertices `blocks ∪ {plant}` and one directed edge per link
`from -> to`.

- **Closed loop (`closedLoop`)**: true iff there is a non-empty directed path from `plant` back to `plant`. Otherwise the
  system is open-loop (`closedLoop = false`).
- **Negative feedback (`negativeFeedback`)**: true iff there exists a `sum` block `S` and an input port `p` of `S` with sign
  `'-'` such that there is a directed path from `plant` into `S.p` (not passing through `plant` in between) and a directed
  path from `S` to `plant`.
- **Connected source (`hasSourceToPlant`)**: true iff at least one source block (`step`, `ramp`, `const`) has a directed path
  to `plant`.

## Grading checks in `qtype_controllab` (phase A)

Each question has a JSON array of weighted checks. Each check has `type`, optional `weight` (positive number, default `1`),
and optional `label`. The total score fraction is `sum(passed_i * weight_i) / sum(weight_i)` (or `0` when the array is empty).

### `topology` check

All specified criteria must hold:

- `closedLoop` (optional bool): matches `analyzeTopology(model).closedLoop`.
- `negativeFeedback` (optional bool): matches `analyzeTopology(model).negativeFeedback`.
- `connectedToPlant` (optional bool): matches `analyzeTopology(model).hasSourceToPlant`.
- `requiredTypes` (optional array): each entry is either a block type string (requires at least 1 block of that type) or an
  object `{type, min?, max?}` constraining the count of blocks of that type.
- `requiredLinks` (optional array of `[fromSpec, toSpec]`): each pair must match at least one link in the model. An endpoint
  spec is either an exact node id (`"plant"`, `"sp"`, `"sum.2"`) or `"@<type>"` / `"@<type>.<port>"` matching any block of
  that type (allowing equivalent topologies regardless of student-chosen block IDs).
- `lockedIntact` (optional bool, default `true` when the starting model has `constraints.locked`): every locked node in the
  starting model must still exist in the submitted model with the same `type` and parameters.

### `classify` check

- `expected` (required non-empty object): subset of `{loop, domain, signal}` with valid classification values.
- Passes iff for every key in `expected`, `model.classification[key] === expected[key]`.

## Time and the step (phase B)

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
