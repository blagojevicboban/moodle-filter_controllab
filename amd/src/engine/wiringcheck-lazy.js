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
 * Deterministic measuring-chain wiring validator for ControlLab (phase F).
 *
 * Verifies polarity, power supply, range setting (4-20 mA vs 0-10 V) and signal path continuity.
 * The PHP twin lives in qtype_controllab\local\verifier.
 *
 * @module     filter_controllab/engine/wiringcheck-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

const REQUIRED = {
    '4-20mA': [
        ['psu.+', 'tx.+'],
        ['tx.-', 'ctrl.in+'],
        ['ctrl.in-', 'psu.-'],
    ],
    '0-10V': [
        ['psu.+', 'tx.+'],
        ['psu.-', 'tx.-'],
        ['tx.out', 'amp.in+'],
        ['amp.in-', 'psu.-'],
        ['amp.out+', 'ctrl.in+'],
        ['amp.out-', 'ctrl.in-'],
    ],
};

const REVERSED = [
    ['psu.+', 'tx.-'],
    ['psu.+', 'ctrl.in-'],
    ['psu.-', 'tx.+'],
    ['amp.out+', 'ctrl.in-'],
    ['amp.out-', 'ctrl.in+'],
];

/**
 * Canonical undirected edge key.
 *
 * @param {string} a terminal A
 * @param {string} b terminal B
 * @returns {string}
 */
function edgeKey(a, b) {
    return a < b ? a + '|' + b : b + '|' + a;
}

/**
 * Validate a measuring-chain wiring object.
 *
 * @param {object} wiring {standard, supplyV, selectedRange, connections}
 * @returns {{ok: boolean, issues: string[]}}
 */
export function checkWiring(wiring) {
    const issues = [];
    const conns = new Set((wiring.connections || []).map(([a, b]) => edgeKey(a, b)));
    if (conns.has(edgeKey('psu.+', 'psu.-'))) {
        issues.push('short_circuit');
    }
    if (REVERSED.some(([a, b]) => conns.has(edgeKey(a, b)))) {
        issues.push('reversed_polarity');
    }
    if (wiring.selectedRange !== wiring.standard) {
        issues.push('range_mismatch');
    }
    if (!conns.has(edgeKey('psu.+', 'tx.+'))) {
        issues.push('missing_power');
    }
    const req = REQUIRED[wiring.standard] || [];
    if (req.some(([a, b]) => !conns.has(edgeKey(a, b)))) {
        issues.push('open_loop');
    }
    return {ok: issues.length === 0, issues};
}
