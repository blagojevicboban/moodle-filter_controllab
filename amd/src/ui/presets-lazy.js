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
 * The built-in exercises of ControlLab. Each preset is a controllab-v1 model; the group and the title come from the
 * strings (presetgroup_* and preset_<id>).
 *
 * @module     filter_controllab/ui/presets-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

export const PRESETS = [
    {
        id: 'p01_open_loop',
        group: 'structure',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Open loop',
                description: 'Open-loop control: the step input drives the process directly with no feedback path.',
                dtMs: 10,
                durationMs: 30000,
            },
            plant: {type: 'first_order', gain: '2', tauMs: 5000},
            blocks: [{id: 'sp', type: 'step', from: '0', to: '1', atMs: 1000}],
            links: [['sp', 'plant', 'u(t)']],
            classification: {loop: 'open', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p02_closed_p',
        group: 'regulation',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Closed loop, P',
                description: 'Closed-loop system with negative feedback and a proportional (P) controller.',
                dtMs: 10,
                durationMs: 40000,
            },
            plant: {type: 'first_order', gain: '1.5', tauMs: 8000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '50', atMs: 1000},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '2', ti: '0', td: '0'},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            classification: {loop: 'closed', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p03_boiler_pid',
        group: 'regulation',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Temperature, PID',
                description: 'Temperature control of a thermal process with dead time using a PID controller.',
                dtMs: 10,
                durationMs: 90000,
            },
            plant: {type: 'first_order_dead', gain: '1', tauMs: 10000, deadMs: 2000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '60', atMs: 1000},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '1.2', ti: '6', td: '0.5', limits: ['0', '100'], antiWindup: true},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            classification: {loop: 'closed', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p04_relay',
        group: 'regulation',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'On/off control',
                description: 'Two-position (relay) temperature control with hysteresis around the setpoint.',
                dtMs: 10,
                durationMs: 120000,
            },
            plant: {type: 'first_order', gain: '1', tauMs: 20000},
            blocks: [
                {id: 'sp', type: 'const', value: '50'},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'relay', type: 'relay', low: '0', high: '100', on: '2', off: '-2'},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'relay', 'e(t)'],
                ['relay', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            classification: {loop: 'closed', domain: 'analog', signal: 'binary'},
        },
    },
    {
        id: 'p05_steam_boiler',
        group: 'structure',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Steam boiler functional diagram',
                description: 'Functional block diagram of a steam boiler: setpoint w(t), discriminator (sum), amplifier (amp), ' +
                    'actuator limit (act), boiler process (plant), and measuring transducer (pv) in negative feedback.',
                dtMs: 10,
                durationMs: 60000,
            },
            plant: {type: 'first_order_dead', gain: '1.5', tauMs: 12000, deadMs: 1000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '80', atMs: 1000},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'amp', type: 'gain', k: '2.5'},
                {id: 'act', type: 'saturation', lo: '0', hi: '100'},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'amp', 'e(t)'],
                ['amp', 'act', 'u1(t)'],
                ['act', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            classification: {loop: 'closed', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p06_complete_loop',
        group: 'exercises',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Complete the closed loop',
                description: 'Add a summing point, a gain or controller, and a measuring transducer to close the negative ' +
                    'feedback loop between sp and plant.',
                dtMs: 10,
                durationMs: 30000,
            },
            plant: {type: 'first_order', gain: '2', tauMs: 6000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '40', atMs: 1000},
            ],
            links: [],
            constraints: {locked: ['sp', 'plant']},
        },
    },
    {
        id: 'p07_classify_open',
        group: 'exercises',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Classify the control system',
                description: 'Inspect the block diagram and classify the system by loop structure, domain and signal type.',
                dtMs: 10,
                durationMs: 20000,
            },
            plant: {type: 'first_order', gain: '1.5', tauMs: 5000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '10', atMs: 1000},
                {id: 'amp', type: 'gain', k: '2'},
            ],
            links: [
                ['sp', 'amp', 'w(t)'],
                ['amp', 'plant', 'u(t)'],
            ],
            constraints: {mode: 'classify', hideAnalysis: true},
        },
    },
    {
        id: 'p08_process_dynamics',
        group: 'regulation',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Second-order process dynamics',
                description: 'Open-loop step response of a second-order lag process (two time constants tau1 and tau2). ' +
                    'Observe the S-shaped response curve and settling time.',
                dtMs: 20,
                durationMs: 40000,
            },
            plant: {type: 'second_order', gain: '2', tau1Ms: 5000, tau2Ms: 3000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '10', atMs: 1000},
            ],
            links: [['sp', 'plant', 'u(t)']],
            classification: {loop: 'open', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p09_pid_actions',
        group: 'regulation',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Compare P, PI, PD and PID actions',
                description: 'Switch between P, PI, PD and PID modes in the tuner below and compare steady-state error, ' +
                    'overshoot and settling time on a thermal process with dead time.',
                dtMs: 20,
                durationMs: 60000,
            },
            plant: {type: 'first_order_dead', gain: '1', tauMs: 8000, deadMs: 1200},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '50', atMs: 1000},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '2', ti: '0', td: '0', limits: ['0', '100'], antiWindup: true},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            classification: {loop: 'closed', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p10_zn_tuning',
        group: 'exercises',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Ziegler-Nichols PID tuning',
                description: 'Start in P mode (Ti=0, Td=0) and raise Kp until sustained oscillations appear to find Ku and Tu, ' +
                    'then compute and enter PID parameters to achieve fast settling with low overshoot.',
                dtMs: 20,
                durationMs: 60000,
            },
            plant: {type: 'first_order_dead', gain: '1.5', tauMs: 6000, deadMs: 1000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '40', atMs: 1000},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '1', ti: '0', td: '0', limits: ['0', '100'], antiWindup: true},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            constraints: {locked: ['sp', 'sum', 'pv', 'plant']},
            classification: {loop: 'closed', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p11_pt100_bench',
        group: 'sensors',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Pt100 static characteristic',
                description: 'Vary temperature from -50 to 300 C on the Sensorbench, record points, plot the static ' +
                    'characteristic and compute the sensitivity (Ohm/C).',
                dtMs: 20,
                durationMs: 10000,
            },
            plant: {type: 'first_order', gain: '1', tauMs: 2000},
            blocks: [
                {id: 'sp', type: 'const', value: '100'},
                {id: 'pv', type: 'sensor', kind: 'pt100'},
            ],
            links: [['sp', 'plant'], ['plant', 'pv']],
            constraints: {mode: 'sensorbench'},
        },
    },
    {
        id: 'p12_pressure_hysteresis',
        group: 'sensors',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Pressure transmitter with hysteresis',
                description: 'Sweep pressure up from 0 to 10 bar and back down to 0 bar, recording points in both directions ' +
                    'to observe the 4-20 mA characteristic and measure hysteresis.',
                dtMs: 20,
                durationMs: 10000,
            },
            plant: {type: 'first_order', gain: '1', tauMs: 2000},
            blocks: [
                {id: 'sp', type: 'const', value: '5'},
                {id: 'pv', type: 'sensor', kind: 'pressure', hysteresis: '0.8'},
            ],
            links: [['sp', 'plant'], ['plant', 'pv']],
            constraints: {mode: 'sensorbench'},
        },
    },
    {
        id: 'p13_faulty_sensor',
        group: 'sensors',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Diagnose and replace a faulty sensor',
                description: 'Test the 4-20 mA pressure transmitter across its range, identify the fault type, and replace ' +
                    'the faulty transducer.',
                dtMs: 20,
                durationMs: 10000,
            },
            plant: {type: 'first_order', gain: '1', tauMs: 2000},
            blocks: [
                {id: 'sp', type: 'const', value: '5'},
                {id: 'pv', type: 'sensor', kind: 'pressure', fault: {type: 'open'}},
            ],
            links: [['sp', 'plant'], ['plant', 'pv']],
            constraints: {mode: 'sensorbench', hideFault: true, locked: ['sp', 'plant']},
        },
    },
    {
        id: 'p14_speed_servo',
        group: 'servos',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'DC motor speed servo',
                description: 'Closed-loop DC motor speed control with PI controller, armature saturation (+/-24 V) and ' +
                    'a step load-torque disturbance at t = 4 s.',
                dtMs: 20,
                durationMs: 8000,
            },
            plant: {type: 'dc_speed', gain: '10', tauMs: 800, uMax: '24', load: {atMs: 4000, value: '30'}},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '100', atMs: 200},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '0.5', ti: '1', td: '0', limits: ['-24', '24'], antiWindup: true},
                {id: 'tg', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['tg', 'sum.2', 'ωm(t)'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'tg', 'ω(t)'],
            ],
            classification: {loop: 'closed', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p15_position_servo',
        group: 'servos',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'DC motor position servo',
                description: 'Position servo driving a mechanical arm to a 90 deg target with PD/PID control, actuator ' +
                    'saturation and a load disturbance at t = 3 s.',
                dtMs: 20,
                durationMs: 6000,
            },
            plant: {type: 'dc_position', gain: '15', tauMs: 400, uMax: '24', load: {atMs: 3000, value: '10'}},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '90', atMs: 200},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '0.6', ti: '0', td: '0.15', limits: ['-24', '24'], antiWindup: true},
                {id: 'enc', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'θref(t)'],
                ['enc', 'sum.2', 'θm(t)'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'enc', 'θ(t)'],
            ],
            classification: {loop: 'closed', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p16_cascade_servo',
        group: 'servos',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Cascade position servo with tachogenerator',
                description: 'Position servo with inner-loop tachogenerator velocity damping (kv = 0.08) and load torque ' +
                    'at t = 3 s. Tune the PID controller to reach 90 deg cleanly without oscillation.',
                dtMs: 20,
                durationMs: 6000,
            },
            plant: {type: 'dc_position', gain: '15', tauMs: 400, kv: '0.08', uMax: '24', load: {atMs: 3000, value: '12'}},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '90', atMs: 200},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '0.8', ti: '2', td: '0.1', limits: ['-24', '24'], antiWindup: true},
                {id: 'enc', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'θref(t)'],
                ['enc', 'sum.2', 'θm(t)'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'enc', 'θ(t)'],
            ],
            constraints: {locked: ['sp', 'sum', 'enc', 'plant']},
            classification: {loop: 'closed', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p17_relay_limit_cycle',
        group: 'advanced',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Relay controller limit cycle',
                description: 'Two-position (relay) controller with hysteresis on a thermal process with dead time. ' +
                    'Observe the sustained limit-cycle oscillation and compare it with PID control.',
                dtMs: 20,
                durationMs: 60000,
            },
            plant: {type: 'first_order_dead', gain: '1', tauMs: 8000, deadMs: 1200},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '50', atMs: 1000},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'rel', type: 'relay', low: '0', high: '100', on: '3', off: '-3'},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'rel', 'e(t)'],
                ['rel', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            classification: {loop: 'closed', domain: 'analog', signal: 'binary'},
        },
    },
    {
        id: 'p18_fuzzy_control',
        group: 'advanced',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Fuzzy logic controller (3x3 rules)',
                description: 'Fuzzy controller with triangular membership functions and weighted-average defuzzification. ' +
                    'Click any cell in the rule table to edit the control surface and watch the step response update.',
                dtMs: 20,
                durationMs: 30000,
            },
            plant: {type: 'first_order_dead', gain: '1', tauMs: 4000, deadMs: 400},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '50', atMs: 500},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'fuz', type: 'fuzzy', eMax: '50', deMax: '20', uMax: '100', size: 3, rules: [-1, -1, 0, -1, 0, 1, 0, 1, 1]},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'fuz', 'e(t)'],
                ['fuz', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            classification: {loop: 'closed', domain: 'digital', signal: 'continuous'},
        },
    },
    {
        id: 'p19_digital_sampling',
        group: 'advanced',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Digital control: sampling period and A/D bits',
                description: 'Discrete-time PID control with zero-order hold (Ts) and A/D quantization. Increase Ts or ' +
                    'lower A/D bits to observe staircase control and degraded stability.',
                dtMs: 20,
                durationMs: 20000,
                digital: {sampleMs: 400, adcBits: 6, adcMin: '0', adcMax: '100'},
            },
            plant: {type: 'first_order', gain: '1', tauMs: 2500},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '50', atMs: 400},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '2', ti: '3', td: '0', limits: ['0', '100'], antiWindup: true},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            classification: {loop: 'closed', domain: 'digital', signal: 'discrete'},
        },
    },
    {
        id: 'p20_build_relay',
        group: 'exercises',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Exercise: build a relay temperature controller',
                description: 'Add a summing point, a relay controller and a measuring transducer, then wire a negative ' +
                    'feedback loop to regulate the heater temperature around 50 C.',
                dtMs: 20,
                durationMs: 40000,
            },
            plant: {type: 'first_order', gain: '1', tauMs: 8000},
            blocks: [
                {id: 'sp', type: 'const', value: '50'},
            ],
            links: [],
            constraints: {locked: ['sp', 'plant']},
        },
    },
    {
        id: 'p21_boiler_temp',
        group: 'processes',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Heating chamber temperature control',
                description: 'Temperature regulation of a heating chamber (boiler) with dead time and heat-loss disturbance ' +
                    'at t = 30 s.',
                dtMs: 20,
                durationMs: 60000,
                scene: 'boiler',
            },
            plant: {type: 'first_order_dead', gain: '1', tauMs: 8000, deadMs: 1000, load: {atMs: 30000, value: '15'}},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '70', atMs: 1000},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '2', ti: '8', td: '0.5', limits: ['0', '100'], antiWindup: true},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'Tref'],
                ['pv', 'sum.2', 'Tm'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'pv', 'T(t)'],
            ],
            classification: {loop: 'closed', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p22_tank_level',
        group: 'processes',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Tank liquid level control',
                description: 'Liquid level control in a storage tank with an outflow disturbance at t = 20 s.',
                dtMs: 20,
                durationMs: 40000,
                scene: 'tank',
            },
            plant: {type: 'first_order', gain: '1', tauMs: 6000, load: {atMs: 20000, value: '20'}},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '60', atMs: 500},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '2.5', ti: '5', td: '0', limits: ['0', '100'], antiWindup: true},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'href'],
                ['pv', 'sum.2', 'hm'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'pv', 'h(t)'],
            ],
            classification: {loop: 'closed', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p23_pressure_ctrl',
        group: 'processes',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Vessel pressure control',
                description: 'Closed-loop gas pressure control in an industrial vessel with a valve opening disturbance.',
                dtMs: 20,
                durationMs: 20000,
                scene: 'pressure',
            },
            plant: {type: 'first_order', gain: '0.1', tauMs: 2000, load: {atMs: 10000, value: '2'}},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '6', atMs: 400},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '15', ti: '2', td: '0', limits: ['0', '100'], antiWindup: true},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'pref'],
                ['pv', 'sum.2', 'pm'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'pv', 'p(t)'],
            ],
            classification: {loop: 'closed', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p24_lighting_ctrl',
        group: 'processes',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Workbench lighting control',
                description: 'Closed-loop illumination control maintaining 500 lx despite ambient daylight drop at t = 5 s.',
                dtMs: 20,
                durationMs: 10000,
                scene: 'lighting',
            },
            plant: {type: 'first_order', gain: '8', tauMs: 600, load: {atMs: 5000, value: '120'}},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '500', atMs: 200},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '0.2', ti: '0.8', td: '0', limits: ['0', '100'], antiWindup: true},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'Eref'],
                ['pv', 'sum.2', 'Em'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'pv', 'E(t)'],
            ],
            classification: {loop: 'closed', domain: 'analog', signal: 'continuous'},
        },
    },
    {
        id: 'p25_wiring_4_20ma',
        group: 'processes',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Exercise: wire a 4-20 mA measuring chain',
                description: 'Connect the 24 V DC power supply, 2-wire 4-20 mA transducer and controller analogue input ' +
                    'with correct polarity and select the matching controller input range.',
                dtMs: 20,
                durationMs: 10000,
            },
            plant: {type: 'first_order', gain: '1', tauMs: 2000},
            blocks: [
                {id: 'sp', type: 'const', value: '50'},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [['sp', 'plant'], ['plant', 'pv']],
            wiring: {standard: '4-20mA', supplyV: 24, connections: []},
            constraints: {mode: 'wiring', locked: ['sp', 'pv', 'plant']},
        },
    },
    {
        id: 'p26_bug_positive_fb',
        group: 'diagnostics',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Find the fault: wrong feedback sign',
                description: 'The temperature runs away instead of stabilizing at 50 C. Inspect the summing point signs ' +
                    'and fix the feedback polarity.',
                dtMs: 20,
                durationMs: 30000,
            },
            plant: {type: 'first_order', gain: '1', tauMs: 5000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '50', atMs: 500},
                {id: 'sum', type: 'sum', signs: '++'},
                {id: 'reg', type: 'pid', kp: '2', ti: '5', td: '0', limits: ['0', '100'], antiWindup: true},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            constraints: {locked: ['sp', 'reg', 'pv', 'plant']},
        },
    },
    {
        id: 'p27_bug_missing_i',
        group: 'diagnostics',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Find the fault: missing integral action',
                description: 'The system is stable but never reaches the 50 C setpoint (large steady-state error). ' +
                    'Enable integral action in the PID controller to eliminate the offset.',
                dtMs: 20,
                durationMs: 40000,
            },
            plant: {type: 'first_order', gain: '1', tauMs: 6000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '50', atMs: 500},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '1.5', ti: '0', td: '0', limits: ['0', '100'], antiWindup: true},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            constraints: {locked: ['sp', 'sum', 'pv', 'plant']},
        },
    },
    {
        id: 'p28_bug_saturated',
        group: 'diagnostics',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Find the fault: saturated actuator',
                description: 'The setpoint is 60, yet the output stalls at 25. Inspect the actuator limiter block and ' +
                    'raise its upper limit so the actuator can reach the setpoint.',
                dtMs: 20,
                durationMs: 40000,
            },
            plant: {type: 'first_order', gain: '1', tauMs: 5000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '60', atMs: 500},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '2', ti: '4', td: '0'},
                {id: 'act', type: 'saturation', lo: '0', hi: '25'},
                {id: 'pv', type: 'sensor', kind: 'linear'},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'act', 'u1(t)'],
                ['act', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            constraints: {locked: ['sp', 'sum', 'reg', 'pv', 'plant']},
        },
    },
    {
        id: 'p29_bug_sensor_offset',
        group: 'diagnostics',
        program: {
            schema: 'controllab-v1',
            meta: {
                title: 'Find the fault: faulty sensor in closed loop',
                description: 'The loop settles at 35 instead of 50 even with integral action active. Use the Sensorbench ' +
                    'to diagnose the zero offset fault and replace the sensor.',
                dtMs: 20,
                durationMs: 30000,
            },
            plant: {type: 'first_order', gain: '1', tauMs: 4000},
            blocks: [
                {id: 'sp', type: 'step', from: '0', to: '50', atMs: 500},
                {id: 'sum', type: 'sum', signs: '+-'},
                {id: 'reg', type: 'pid', kp: '2', ti: '4', td: '0', limits: ['0', '100'], antiWindup: true},
                {id: 'pv', type: 'sensor', kind: 'linear', fault: {type: 'offset', value: '15'}},
            ],
            links: [
                ['sp', 'sum.1', 'w(t)'],
                ['pv', 'sum.2', 'ym(t)'],
                ['sum', 'reg', 'e(t)'],
                ['reg', 'plant', 'u(t)'],
                ['plant', 'pv', 'y(t)'],
            ],
            constraints: {hideFault: true, locked: ['sp', 'sum', 'reg', 'plant']},
        },
    },
];

/**
 * A preset by id.
 *
 * @param {string} id preset id
 * @returns {(object|undefined)}
 */
export function findPreset(id) {
    return PRESETS.find((preset) => preset.id === id);
}
