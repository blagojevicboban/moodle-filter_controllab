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
 * Interactive SVG process scenes for ControlLab (phase D: position servo arm and speed servo rotor).
 *
 * Animation only renders precomputed Q16 samples from engine/sim.js; wall-clock time never affects the simulation.
 *
 * @module     filter_controllab/ui/scene-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {formatQ, ONE} from '../engine/fixed-lazy';
import {downsample} from '../engine/sim-lazy';
import {t} from './strings-lazy';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Create an SVG element.
 *
 * @param {string} name tag
 * @param {object} [attrs] attributes
 * @returns {Element}
 */
function svgEl(name, attrs = {}) {
    const el = document.createElementNS(SVG_NS, name);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, String(value)));
    return el;
}

/**
 * Build the position servo SVG (protractor dial, target ray, rotating arm).
 *
 * @param {object} sample {tMs, sp, y, u}
 * @param {boolean} loadActive true when load torque is active
 * @returns {SVGElement}
 */
function positionSvg(sample, loadActive) {
    const svg = svgEl('svg', {
        viewBox: '0 0 280 170', width: 280, height: 170,
        'class': 'controllab-scene-svg', role: 'img', 'aria-label': t('scene_position_aria'),
    });
    const cx = 140;
    const cy = 135;
    const r = 95;
    // Semi-circle protractor arc (0 deg right, 90 deg up, 180 deg left).
    svg.appendChild(svgEl('path', {
        d: `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`,
        'class': 'controllab-scene-arc',
    }));
    [0, 45, 90, 135, 180].forEach((deg) => {
        const rad = (deg * Math.PI) / 180;
        const tx = cx + (r + 14) * Math.cos(rad);
        const ty = cy - (r + 14) * Math.sin(rad);
        const lbl = svgEl('text', {
            x: tx.toFixed(1), y: (ty + 4).toFixed(1), 'text-anchor': 'middle', 'class': 'controllab-scope-axis',
        });
        lbl.textContent = deg + '°';
        svg.appendChild(lbl);
    });
    const spDeg = sample.sp / ONE;
    const yDeg = sample.y / ONE;
    const spRad = (spDeg * Math.PI) / 180;
    const yRad = (yDeg * Math.PI) / 180;
    svg.appendChild(svgEl('line', {
        x1: cx, y1: cy,
        x2: (cx + r * Math.cos(spRad)).toFixed(1),
        y2: (cy - r * Math.sin(spRad)).toFixed(1),
        'class': 'controllab-scene-target',
    }));
    svg.appendChild(svgEl('line', {
        x1: cx, y1: cy,
        x2: (cx + (r - 8) * Math.cos(yRad)).toFixed(1),
        y2: (cy - (r - 8) * Math.sin(yRad)).toFixed(1),
        'class': 'controllab-scene-arm',
    }));
    svg.appendChild(svgEl('circle', {cx, cy, r: 9, 'class': 'controllab-scene-hub'}));
    if (loadActive) {
        const badge = svgEl('text', {x: 10, y: 20, 'class': 'controllab-scene-load'});
        badge.textContent = t('scene_load_active');
        svg.appendChild(badge);
    }
    return svg;
}

/**
 * Build the speed servo SVG (rotating rotor + speed gauge bar with target marker).
 *
 * @param {object} sample {tMs, sp, y, u}
 * @param {number} rotorDeg accumulated rotor angle for display
 * @param {number} maxSpeed maximum speed scale
 * @param {boolean} loadActive true when load torque is active
 * @returns {SVGElement}
 */
function speedSvg(sample, rotorDeg, maxSpeed, loadActive) {
    const svg = svgEl('svg', {
        viewBox: '0 0 320 150', width: 320, height: 150,
        'class': 'controllab-scene-svg', role: 'img', 'aria-label': t('scene_speed_aria'),
    });
    const cx = 75;
    const cy = 78;
    const r = 46;
    svg.appendChild(svgEl('circle', {cx, cy, r: r + 6, 'class': 'controllab-scene-arc'}));
    const rotor = svgEl('g', {transform: `rotate(${rotorDeg.toFixed(1)} ${cx} ${cy})`});
    for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        rotor.appendChild(svgEl('line', {
            x1: cx, y1: cy,
            x2: (cx + r * Math.cos(a)).toFixed(1),
            y2: (cy + r * Math.sin(a)).toFixed(1),
            'class': 'controllab-scene-arm',
        }));
    }
    svg.appendChild(rotor);
    svg.appendChild(svgEl('circle', {cx, cy, r: 8, 'class': 'controllab-scene-hub'}));

    // Speed gauge bar.
    const gx = 150;
    const gy = 62;
    const gw = 150;
    const gh = 26;
    svg.appendChild(svgEl('rect', {x: gx, y: gy, width: gw, height: gh, rx: 4, 'class': 'controllab-scope-bg'}));
    const scale = Math.max(1, maxSpeed);
    const yRatio = Math.max(0, Math.min(1, Math.abs(sample.y / ONE) / scale));
    const spRatio = Math.max(0, Math.min(1, Math.abs(sample.sp / ONE) / scale));
    svg.appendChild(svgEl('rect', {
        x: gx, y: gy, width: (gw * yRatio).toFixed(1), height: gh, rx: 4, 'class': 'controllab-scene-bar',
    }));
    const spX = (gx + gw * spRatio).toFixed(1);
    svg.appendChild(svgEl('line', {x1: spX, y1: gy - 6, x2: spX, y2: gy + gh + 6, 'class': 'controllab-scene-target'}));
    if (loadActive) {
        const badge = svgEl('text', {x: gx, y: 34, 'class': 'controllab-scene-load'});
        badge.textContent = t('scene_load_active');
        svg.appendChild(badge);
    }
    return svg;
}

const PROCESS_UNITS = {
    boiler: '°C',
    tank: '%',
    flow: 'L/min',
    pressure: 'bar',
    humidity: '% RH',
    lighting: 'lx',
};

/**
 * Draw a compact process SVG scene (boiler, tank, flow, pressure, humidity, lighting).
 *
 * @param {string} kind process scene kind
 * @param {object} sample {tMs, sp, y, u}
 * @param {number} maxVal scale max
 * @param {boolean} loadActive true when disturbance is active
 * @returns {SVGElement}
 */
function processSvg(kind, sample, maxVal, loadActive) {
    const svg = svgEl('svg', {
        viewBox: '0 0 320 150', width: 320, height: 150,
        'class': 'controllab-scene-svg controllab-scene-' + kind, role: 'img', 'aria-label': t('scene_' + kind + '_title'),
    });
    const scale = Math.max(1, maxVal);
    const yRatio = Math.max(0, Math.min(1, (sample.y / ONE) / scale));
    const spRatio = Math.max(0, Math.min(1, (sample.sp / ONE) / scale));
    const uRatio = Math.max(0, Math.min(1, Math.abs(sample.u / ONE) / 100));

    // Left graphic: vessel / dial / lamp representing the physical process.
    if (kind === 'pressure') {
        const cx = 80;
        const cy = 84;
        const r = 48;
        svg.appendChild(svgEl('circle', {cx, cy, r, 'class': 'controllab-scene-arc'}));
        const spA = (-135 + spRatio * 270) * Math.PI / 180;
        const yA = (-135 + yRatio * 270) * Math.PI / 180;
        svg.appendChild(svgEl('line', {
            x1: cx, y1: cy, x2: (cx + r * Math.sin(spA)).toFixed(1), y2: (cy - r * Math.cos(spA)).toFixed(1),
            'class': 'controllab-scene-target',
        }));
        svg.appendChild(svgEl('line', {
            x1: cx, y1: cy, x2: (cx + (r - 6) * Math.sin(yA)).toFixed(1), y2: (cy - (r - 6) * Math.cos(yA)).toFixed(1),
            'class': 'controllab-scene-arm',
        }));
        svg.appendChild(svgEl('circle', {cx, cy, r: 7, 'class': 'controllab-scene-hub'}));
    } else if (kind === 'lighting') {
        svg.appendChild(svgEl('circle', {
            cx: 80, cy: 70, r: 34, fill: '#ffd43b', 'fill-opacity': (0.15 + 0.85 * yRatio).toFixed(2),
            stroke: '#f08c00', 'stroke-width': 2,
        }));
        svg.appendChild(svgEl('rect', {x: 68, y: 104, width: 24, height: 14, rx: 3, 'class': 'controllab-scene-hub'}));
    } else {
        // Vessel / chamber / pipe with dynamic fill and actuator glow bar.
        const vx = 38;
        const vy = 24;
        const vw = 84;
        const vh = 96;
        svg.appendChild(svgEl('rect', {x: vx, y: vy, width: vw, height: vh, rx: 8, 'class': 'controllab-scope-bg'}));
        const fillH = Math.round(vh * yRatio);
        const fillMap = {boiler: 'controllab-scene-heat', humidity: 'controllab-scene-humid'};
        const fillClass = fillMap[kind] || 'controllab-scene-bar';
        svg.appendChild(svgEl('rect', {
            x: vx + 2, y: vy + vh - fillH, width: vw - 4, height: Math.max(0, fillH - 2), rx: 4, 'class': fillClass,
        }));
        const spY = (vy + vh - vh * spRatio).toFixed(1);
        svg.appendChild(svgEl('line', {x1: vx - 6, y1: spY, x2: vx + vw + 6, y2: spY, 'class': 'controllab-scene-target'}));
        // Actuator drive bar beneath vessel.
        svg.appendChild(svgEl('rect', {
            x: vx, y: vy + vh + 8, width: (vw * uRatio).toFixed(1), height: 8, rx: 3, 'class': 'controllab-scene-drive',
        }));
    }

    // Right side: process value bar + setpoint marker + actuator bar.
    const gx = 152;
    const gy = 54;
    const gw = 148;
    const gh = 22;
    svg.appendChild(svgEl('rect', {x: gx, y: gy, width: gw, height: gh, rx: 4, 'class': 'controllab-scope-bg'}));
    svg.appendChild(svgEl('rect', {
        x: gx, y: gy, width: (gw * yRatio).toFixed(1), height: gh, rx: 4, 'class': 'controllab-scene-bar',
    }));
    const spX = (gx + gw * spRatio).toFixed(1);
    svg.appendChild(svgEl('line', {x1: spX, y1: gy - 6, x2: spX, y2: gy + gh + 6, 'class': 'controllab-scene-target'}));
    if (loadActive) {
        const badge = svgEl('text', {x: gx, y: 30, 'class': 'controllab-scene-load'});
        badge.textContent = t('scene_disturbance_active');
        svg.appendChild(badge);
    }
    return svg;
}

/**
 * Render an interactive scene panel for servo or process plants.
 *
 * @param {Element} container mount element
 * @param {object} model controllab-v1 model
 * @param {{samples: object[], metrics: object}} simResult precomputed simulation output
 * @returns {Function} cleanup function (stops playback interval)
 */
export function renderScene(container, model, simResult) {
    const noop = () => {
        // Nothing to clean up.
    };
    if (!container || !model || !simResult || !simResult.samples.length) {
        return noop;
    }
    const ptype = model.plant.type;
    const sceneKind = (model.meta && model.meta.scene)
        || (ptype === 'dc_position' || ptype === 'dc_speed' ? ptype : null);
    if (!sceneKind) {
        container.replaceChildren();
        container.classList.add('d-none');
        return noop;
    }
    const frames = downsample(simResult.samples, 150);
    const maxVal = Math.max(10, ...frames.map((f) => Math.max(Math.abs(f.sp / ONE), Math.abs(f.y / ONE)))) * 1.15;
    const loadAt = model.plant.load ? model.plant.load.atMs : null;

    let idx = frames.length - 1;
    let timer = null;

    const head = document.createElement('div');
    head.className = 'controllab-scene-head';
    const title = document.createElement('strong');
    const titleMap = {'dc_position': 'scene_position_title', 'dc_speed': 'scene_speed_title'};
    title.textContent = t(titleMap[sceneKind] || 'scene_' + sceneKind + '_title');
    const readout = document.createElement('span');
    readout.className = 'controllab-scene-readout';
    readout.dataset.region = 'scene-readout';
    head.append(title, readout);

    const svgWrap = document.createElement('div');
    svgWrap.className = 'controllab-scene-wrap';

    const bar = document.createElement('div');
    bar.className = 'controllab-scene-controls';
    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'btn btn-sm btn-outline-primary';
    playBtn.dataset.action = 'scene-play';
    playBtn.textContent = t('scene_play');

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'form-range controllab-scene-slider';
    slider.min = '0';
    slider.max = String(frames.length - 1);
    slider.value = String(idx);
    slider.dataset.sceneScrub = '1';

    const drawFrame = () => {
        const s = frames[idx];
        const loadActive = loadAt !== null && s.tMs >= loadAt;
        if (sceneKind === 'dc_position') {
            svgWrap.replaceChildren(positionSvg(s, loadActive));
            readout.textContent = `t=${(s.tMs / 1000).toFixed(2)} s | θ=${formatQ(s.y, 1)}° | w=${formatQ(s.sp, 1)}°`;
        } else if (sceneKind === 'dc_speed') {
            let deg = 0;
            for (let i = 1; i <= idx; i++) {
                const dt = (frames[i].tMs - frames[i - 1].tMs) / 1000;
                deg += (frames[i].y / ONE) * dt * 6;
            }
            svgWrap.replaceChildren(speedSvg(s, deg % 360, maxVal, loadActive));
            readout.textContent = `t=${(s.tMs / 1000).toFixed(2)} s | ω=${formatQ(s.y, 1)} | w=${formatQ(s.sp, 1)}`;
        } else {
            const unit = PROCESS_UNITS[sceneKind] || '';
            svgWrap.replaceChildren(processSvg(sceneKind, s, maxVal, loadActive));
            const tSec = (s.tMs / 1000).toFixed(2);
            readout.textContent = `t=${tSec} s | y=${formatQ(s.y, 1)} ${unit} | w=${formatQ(s.sp, 1)} ${unit}`;
        }
        slider.value = String(idx);
    };

    const stop = () => {
        if (timer !== null) {
            window.clearInterval(timer);
            timer = null;
            playBtn.textContent = t('scene_play');
        }
    };

    playBtn.addEventListener('click', () => {
        if (timer !== null) {
            stop();
            return;
        }
        if (idx >= frames.length - 1) {
            idx = 0;
        }
        playBtn.textContent = t('scene_pause');
        timer = window.setInterval(() => {
            idx++;
            drawFrame();
            if (idx >= frames.length - 1) {
                stop();
            }
        }, 40);
    });
    slider.addEventListener('input', () => {
        stop();
        idx = Number(slider.value);
        drawFrame();
    });

    bar.append(playBtn, slider);
    container.replaceChildren(head, svgWrap, bar);
    container.classList.remove('d-none');
    drawFrame();
    return stop;
}
