# moodle-filter_controllab

**Website:** [ControlLab on CodeLab Edu](https://codelabedu.com/control-systems-pid-lab-moodle) · [playground](https://codelabedu.com/play-controllab) · [free question packs](https://codelabedu.com/packs)

ControlLab is a control systems simulator for Moodle: block diagrams of open and closed loops, processes, P / PI / PD / PID and
relay controllers, transducers, servo systems and auto-graded questions. This is the filter, the core of the ControlLab family
(`filter_controllab`, `tiny_controllab`, `qtype_controllab`). It follows the subject "Control systems in mechatronics" of the
mechatronics technician programme.

Status: skeleton (0.1.0). It shows a system as a block diagram with a table of its blocks and offers four starter exercises
(open loop, closed loop with a P controller, temperature control with a PID controller, on/off control). The simulation, the
oscilloscope and the diagram editor follow the plan in `docs/moodle-controllab/PLAN-00-controllab.md` of the codelabedu
workspace; the rules of the calculation are drafted in `docs/SEMANTICS.md`.

## Embedding

```html
<div class="controllab-embed" data-controllab="1" data-preset="p02_closed_p"></div>
```

Attributes: `data-preset` (exercise id), `data-program` (controllab-v1 JSON), `data-mode` (`sandbox` or `readonly`),
`data-presets="0"` (hide the exercise menu).

## Numbers

All numbers of a model are decimal strings that become Q16 fixed-point integers (`amd/src/engine/fixed.js`), so the JavaScript
engine and the PHP verifier of `qtype_controllab` give the same result bit for bit. `tests/golden/` holds the cases that both
run; regenerate them with `node --import ./tests/register.mjs tests/golden/make-cases.mjs`.

## Requirements

Moodle 4.5 to 5.3. No server component and no personal data are stored.

License: GNU GPL v3 or later.

## Support the project

This plugin is free and open source, and every feature in it stays free. If it is useful in your teaching, you can support its development:

- [Sponsor on GitHub](https://github.com/sponsors/blagojevicboban)
- [Donate via PayPal](https://paypal.me/blagojevicboban)

A donation is voluntary. It does not unlock features or buy support. Bug reports and ideas are just as welcome in the issue tracker of this repository.
