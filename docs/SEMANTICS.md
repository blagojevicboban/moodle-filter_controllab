# ControlLab semantics (1.0.0 stable)

This file is the single source of truth for how a `controllab-v1` model is validated, analysed and simulated. The JavaScript
engine (`amd/src/engine`) and the PHP engine of `qtype_controllab` must both follow it, and every golden case runs through
both. Settle a doubt here before writing code.

## Status

- Phase 0: Q16 arithmetic (`fixed.js` / `fixed.php`) and core model validation (`model.js` / `program.php`).
- Phase A: signal labels, optional layout coordinates, technical documentation, classification, constraints, structural
  topology analysis, and server-side `topology` and `classify` checks.
- Phase B: deterministic Q16 time-domain simulation (`sim.js` / `simulator.php`), step-response metrics, oscilloscope, live
  PID tuner, and server-side `step_response`, `stable` and `tune` checks.

## Numbers

- Every value is a Q16 integer: the real number times 65536 (`ONE = 65536`), limited to `+-2147483647` (`SAT`, about
  `+-32767.99998`). Results outside the range saturate; they never wrap.
- A model gives numbers as decimal strings: an optional minus, at most 5 integer digits, at most 6 fraction digits (`"1.5"`,
  `"-0.25"`). Extra digits are truncated toward zero when converted. No exponents, no plus sign.
- Multiplication (`mulq`) and division (`divq`) truncate toward zero. Division by zero is a model error, not a value.
- `ratioQ(num, den)` computes `sat(trunc(num * 65536 / den))` in 64-bit integer / `BigInt` arithmetic so `dtMs / tauMs` and
  `dtMs / 1000` have no intermediate rounding error.
- Times are integer milliseconds (`0` to `600000`). `meta.dtMs` is `1` to `100` ms; `meta.durationMs` is the run length.

## Model structure (`controllab-v1`)

- `schema`: must be `"controllab-v1"`.
- `meta`: object with integer `dtMs` (`1..100`), integer `durationMs` (`dtMs..600000`), optional string `title`, optional
  string `description`.
- `plant`: object with `type` in `{first_order, first_order_dead, second_order, integrator}`, type-specific Q16/ms parameters,
  and optional non-negative integer coordinates `x`, `y`.
- `blocks`: array of block objects, each with unique `id` (`/^[A-Za-z][A-Za-z0-9_]*$/`, never `"plant"`), `type`,
  type-specific parameters, optional non-negative integer coordinates `x`, `y`.
- `links`: array of `[from, to]` or `[from, to, label]`. `from` is a node id (no port suffix). `to` is `"id"` or `"id.port"`
  (port `1..4`; required when the target is a `sum` block). Optional `label` is a signal name string (at most 32 characters).
  Duplicate target inputs and algebraic loops (a directed cycle not passing through `plant`) are rejected.
- `classification` (optional object): `loop` (`"open"` | `"closed"`), `domain` (`"analog"` | `"digital"`), `signal`
  (`"continuous"` | `"discrete"` | `"binary"`).
- `constraints` (optional object): `locked` (array of node ids), `mode` (`"sandbox"` | `"readonly"` | `"classify"`),
  `hideAnalysis` (bool).

## Time and simulation step (phase B)

The process is continuous, the calculation is discrete: one step every `dtMs` of virtual time, explicit (forward) Euler
integration. Wall-clock time never affects a result.

- Number of steps: `N = trunc(durationMs / dtMs)`, evaluated at `k = 0, 1, ..., N` (`tMs = k * dtMs`, `N + 1` samples).
- `dtSecQ = ratioQ(dtMs, 1000)`.
- Initial state at `k = 0`: plant states `x1 = 0`, `x2 = 0`, delay buffer filled with `0`s; PID integral `I = 0`, `prevE = 0`,
  filtered derivative `D = 0`; relay state `parseQ(block.low)`.

### Order of calculation in step `k`

1. Read the current plant output `y` (at `k = 0`, `y = 0`).
2. Evaluate all blocks in deterministic topological order (breaking loops at `plant`; ties broken by `model.blocks` order):
   - `const`: `parseQ(value)`.
   - `step`: `tMs >= atMs ? parseQ(to) : parseQ(from)`.
   - `ramp`: `fromQ` for `tMs <= atMs`; `toQ` for `durMs === 0` or `tMs >= atMs + durMs`; otherwise
     `addq(fromQ, mulq(subq(toQ, fromQ), ratioQ(tMs - atMs, durMs)))`.
   - `sum`: start at `0`; for each port `p = 1..len(signs)`, add or subtract the connected input (`0` if unconnected).
   - `gain`: `mulq(in, parseQ(k))`.
   - `saturation`: `clampq(in, parseQ(lo), parseQ(hi))`.
   - `sensor`: for `kind === "linear"` (default), pass-through `in`.
   - `relay`: if `in >= onQ` set `state = highQ`; else if `in <= offQ` set `state = lowQ`; output `state`.
   - `pid` (ISA form `kp * (e + (1/ti) * integral(e) + td * de/dt)`):
     - `e = in`.
     - Derivative term with first-order filter (`N = 10`, `Tf = td / 10`): at `k = 0` or `tdQ <= 0`, `D = 0`. For `k > 0`
       and `tdQ > 0`: `de = divq(subq(e, prevE), dtSecQ)`, `rawD = mulq(tdQ, de)`,
       `alphaD = divq(dtSecQ, addq(divq(tdQ, 10 * ONE), dtSecQ))`, `D = addq(D, mulq(alphaD, subq(rawD, D)))`.
     - Integral term (forward rectangle rule): if `tiQ > 0`, `dI = divq(mulq(e, dtSecQ), tiQ)` else `dI = 0`;
       `nextI = addq(I, dI)`.
     - Trial output: `uRaw = mulq(kpQ, addq(addq(e, nextI), D))`.
     - If `limits` (`[loQ, hiQ]`) is set: `uOut = clampq(uRaw, loQ, hiQ)`. When `antiWindup !== false` and `uRaw !== uOut`
       and `((uRaw > hiQ && e > 0) || (uRaw < loQ && e < 0))`, keep previous `I` and recompute
       `uOut = clampq(mulq(kpQ, addq(addq(e, I), D)), loQ, hiQ)`; otherwise accept `I = nextI`.
     - Store `prevE = e`, output `uOut`.
3. Record sample `{tMs, sp, y, u}` (`u` is the plant input, `0` if unconnected; `sp` is the first source block's value, `0`
   if no source block exists).
4. If `k < N`, advance the plant by one explicit Euler step using `u`:
   - `integrator`: `x1 = addq(x1, mulq(mulq(gainQ, u), dtSecQ))`; output `x1`.
   - `first_order`: `x1 = addq(x1, mulq(subq(mulq(gainQ, u), x1), ratioQ(dtMs, tauMs)))`; output `x1`.
   - `first_order_dead`: delay line of `d = deadMs / dtMs` steps; when `d > 0`, `uDel = buf[head]; buf[head] = u;
     head = (head + 1) % d`, else `uDel = u`; then `first_order` update with `uDel`.
   - `second_order`: `dx1 = mulq(subq(mulq(gainQ, u), x1), ratioQ(dtMs, tau1Ms))`,
     `dx2 = mulq(subq(x1, x2), ratioQ(dtMs, tau2Ms))`, `x1 = addq(x1, dx1)`, `x2 = addq(x2, dx2)`; output `x2`.

## Step-response metrics (phase B)

Reference window starts at `t0`: `step.atMs` of the first `step` block (if any), else `0`. `y0` is `y` at `t0`, `finalY` is
`y` at `k = N`, `spFinal` is `sp` at `k = N`.

- `finalY` (Q16): output value at the end of the run.
- `peakY` (Q16) and `peakTimeMs` (int ms): extreme `y` in the direction of `finalY - y0` (or `spFinal - y0` when `finalY === y0`)
  for `tMs >= t0`.
- `steadyStateError` (Q16): `abs(subq(spFinal, finalY))`.
- `overshootPct` (Q16 percent): when `delta = finalY - y0` is non-zero, `excess = delta > 0 ? max(0, peakY - finalY) :
  max(0, finalY - peakY)`, `divq(mulq(excess, 100 * ONE), abs(delta))`; `0` when `delta === 0`.
- `riseTimeMs` (int ms or `null`): time from first crossing 10% of `delta` (`y0 + 0.1 * delta`) to first crossing 90% of
  `delta` (`y0 + 0.9 * delta`) for `tMs >= t0`. `null` if either threshold is never crossed or `delta === 0`.
- `settling2Ms` / `settling5Ms` (int ms or `null`): `tLast - t0 + dtMs` where `tLast` is the last sample (`tMs >= t0`)
  strictly outside the 2% (`|y - finalY| > 0.02 * |delta|`) or 5% band, or `0` if always inside; `null` if the final sample
  is outside (impossible by definition of `finalY`) or if `tLast === durationMs` or `delta === 0`.
- `iae` (Q16): integral of absolute error accumulated over `tMs >= t0`: `addq(iae, mulq(abs(subq(sp, y)), dtSecQ))`.
- `maxAbsY` (Q16), `maxAbsU` (Q16): peak absolute values of `y` and `u` across the run.
- `tailBand` (Q16): `max(y) - min(y)` over the last 20% of samples (`k >= trunc(N * 4 / 5)`).

## Grading checks in `qtype_controllab`

Each check has `type`, optional `weight` (positive number, default `1`), and optional `label`. Total score fraction is
`sum(passed_i * weight_i) / sum(weight_i)`.

- `topology` (phase A): `closedLoop`, `negativeFeedback`, `connectedToPlant`, `requiredTypes`, `requiredLinks`, `lockedIntact`.
- `classify` (phase A): `expected` subset of `{loop, domain, signal}`.
- `step_response` (phase B): checks simulation metrics against thresholds: `maxOvershootPct`, `maxRiseTimeMs`,
  `maxSettling2Ms`, `maxSettling5Ms`, `maxSteadyStateError`, `maxIae`, `minFinalY`, `maxFinalY`, `maxControl`.
- `stable` (phase B): checks `maxAbsY <= maxAbs` (default `"10000"`) and `tailBand <= maxTailBand` (default `"2"`), and that
  `y` never hits Q16 saturation (`SAT`).
- `tune` (phase B): combines `lockedIntact` (against `startprogram.constraints.locked`) with `step_response` thresholds.
- `characteristic` (phase C): checks student-recorded Sensorbench points (`model.sensorbench.samples`) against the transducer's
  Q16 model within Q16 `tolerance`, minimum point count (`minPoints`), input range span (`minSpanPct`), optional
  `checkSensitivity` / `checkHysteresis`, and optional catalog selection (`expectedKind`).
- `fault_id` (phase C): checks student's fault diagnosis (`model.sensorbench.faultGuess === expectedFault`) and optionally
  `requireReplaced` (student replaced the faulty sensor with a healthy one).
- `servo_target` (phase D): checks that for every sample with `tMs >= atMs`, `|y(t) - target| <= window`, and optionally
  checks `maxOvershootPct`, `maxOscillation` (peak-to-peak `y` for `tMs >= atMs`), and `lockedIntact`.

## DC motor servosystems (phase D)

- `dc_speed` (`gain`, `tauMs`, optional `load: {atMs, value}`, optional `uMax`): DC motor angular speed plant. When
  `tMs >= load.atMs`, `load.value` is subtracted from `gain * uEff` before Euler stepping.
- `dc_position` (`gain`, `tauMs`, optional `kv`, optional `uMax`, optional `load: {atMs, value}`): DC motor position servo
  with internal speed state `x1` and shaft angle `x2 = integral(x1) dt`. Optional `kv` applies inner-loop tachogenerator
  velocity feedback `uEff = u - kv * x1` before armature saturation `uMax`. Output is `x2`.

## Fuzzy logic and digital control (phase E)

- `fuzzy` block (`eMax`, `deMax`, `uMax` positive Q16 strings; `size` = `3` or `5`; `rules` = array of `size * size`
  integers in `[-L..L]` where `L = (size - 1) / 2`):
  - Triangular membership functions equally spaced on `[-1, 1]` with half-width `W = 1 / L` (`mu_i(x) = max(0, 1 - |x - c_i| / W)`).
  - Normalized error `eNorm = clamp(e / eMax, -1, 1)` and error rate `deNorm = clamp(de / deMax, -1, 1)` (`de = 0` at `k = 0`).
  - Mamdani min firing strength `w = min(muE[i], muDE[j])`, weighted-average singleton defuzzification:
    `u = sum(w * (rule / L) * uMax) / sum(w)` (`0` when `sum(w) == 0`).
- `meta.digital` (optional object):
  - `sampleMs` (int, multiple of `dtMs`, `dtMs..10000`): zero-order hold sampling period. Blocks are evaluated only when
    `tMs % sampleMs === 0`; between samples, the plant input `u` is held constant while the continuous plant steps every `dtMs`.
  - `adcBits` (optional int, `0` or `2..16`), `adcMin` / `adcMax` (optional Q16 strings, default `"0"` / `"100"`): quantizes
    the sampled plant output `y` to `(1 << adcBits) - 1` uniform steps before feeding it to the blocks.

## Process scenes and measuring-chain wiring (phase F)

- `meta.scene` (optional string): one of `boiler`, `tank`, `flow`, `pressure`, `humidity`, `lighting`. Renders an SVG
  process scene driven solely by the precomputed Q16 simulation trace.
- `wiring` (optional object) and `constraints.mode = "wiring"`:
  - `standard`: `"4-20mA"` or `"0-10V"`.
  - `supplyV`: `12` or `24`.
  - `selectedRange` (optional): `"4-20mA"` or `"0-10V"` (controller analogue input range setting).
  - `connections`: array of `[termA, termB]` pairs over terminals `psu.+`, `psu.-`, `tx.+`, `tx.-`, `tx.out`, `amp.in+`,
    `amp.in-`, `amp.out+`, `amp.out-`, `ctrl.in+`, `ctrl.in-`.
  - Diagnostic rules (`wiring` check in `qtype_controllab`): detects `short_circuit`, `reversed_polarity`, `range_mismatch`,
    `missing_power`, and `open_loop`. Passes iff all required connections for `standard` are present with zero faults.

## Lab report and fault-finding (phase G)

- `report` (optional object): `{conclusion?: string}` (at most 4000 characters) storing the student's lab conclusion
  alongside the model. Exported with the block-diagram SVG, oscilloscope SVG, parameters and Q16 metrics as a standalone
  printable HTML report.

## Measuring transducers and Sensorbench (phase C)

`sensor.kind` supports 10 transducers: `linear`, `pt100`, `ntc`, `thermocouple`, `potentiometer`, `encoder`, `tachogenerator`,
`pressure`, `level`, `flow`. Optional parameters on a `sensor` block: `offset` (Q16 string), `hysteresis` (non-negative Q16
string; `-h/2` on rising input, `+h/2` on falling input), `drift` (Q16 string per step/reading index), and `fault`
(`{type: "none"|"offset"|"drift"|"stuck"|"open", value?: Q16String}`). Student bench measurements and diagnoses are stored in
the optional `model.sensorbench` object.
