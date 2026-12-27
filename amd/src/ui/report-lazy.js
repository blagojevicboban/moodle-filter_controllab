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
 * Lab report builder and exporter for ControlLab (phase G): builds a standalone printable HTML document or plain-text
 * summary containing the model parameters, Q16 step-response metrics, embedded SVGs and student conclusion.
 *
 * @module     filter_controllab/ui/report-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {formatQ} from '../engine/fixed-lazy';
import {describe} from '../engine/model-lazy';
import {simulate} from '../engine/sim-lazy';
import {t} from './strings-lazy';

/**
 * Escape HTML special characters.
 *
 * @param {string} text raw string
 * @returns {string}
 */
function esc(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

/**
 * Build a plain-text summary of a model, its Q16 metrics and student conclusion.
 *
 * @param {object} model valid controllab-v1 model
 * @returns {string}
 */
export function buildTextReport(model) {
    const m = simulate(model).metrics;
    const title = (model.meta && model.meta.title) || 'ControlLab';
    const lines = [
        title,
        '='.repeat(title.length),
        '',
        t('metric_overshoot') + ': ' + formatQ(m.overshootPct, 1) + ' %',
        t('metric_risetime') + ': ' + (m.riseTimeMs === null ? '-' : (m.riseTimeMs / 1000).toFixed(2) + ' s'),
        t('metric_settling2') + ': ' + (m.settling2Ms === null ? '-' : (m.settling2Ms / 1000).toFixed(2) + ' s'),
        t('metric_sse') + ': ' + formatQ(m.steadyStateError, 2),
        t('metric_iae') + ': ' + formatQ(m.iae, 1),
        '',
        t('blocks') + ':',
    ];
    describe(model).forEach((row) => {
        lines.push('- ' + row.id + ' (' + row.type + '): ' + row.params);
    });
    const concl = model.report && model.report.conclusion ? model.report.conclusion : '';
    if (concl) {
        lines.push('', t('report_conclusion') + ':', concl);
    }
    return lines.join('\n');
}

/**
 * Build a printable standalone HTML lab report with embedded diagram and oscilloscope SVGs.
 *
 * @param {object} model valid controllab-v1 model
 * @param {string} diagramSvg serialized block diagram SVG
 * @param {string} scopeSvg serialized oscilloscope SVG
 * @returns {string} HTML document string
 */
export function buildHtmlReport(model, diagramSvg, scopeSvg) {
    const m = simulate(model).metrics;
    const title = esc((model.meta && model.meta.title) || 'ControlLab');
    const desc = esc((model.meta && model.meta.description) || '');
    const concl = esc((model.report && model.report.conclusion) || '');
    const rows = describe(model)
        .map((r) => '<tr><td>' + esc(r.id) + '</td><td>' + esc(r.type) + '</td><td>' + esc(r.params) + '</td></tr>')
        .join('');
    const parts = [
        '<!DOCTYPE html>',
        '<html lang="en"><head><meta charset="utf-8"><title>' + title + '</title>',
        '<style>body{font-family:system-ui,sans-serif;max-width:860px;margin:2rem auto;padding:0 1rem;color:#212529;}',
        'table{border-collapse:collapse;width:100%;margin:1rem 0;}td,th{border:1px solid #ced4da;padding:6px 8px;text-align:left;}',
        'svg{max-width:100%;height:auto;border:1px solid #dee2e6;margin:0.5rem 0;}</style></head><body>',
        '<h1>' + title + '</h1>',
        desc ? '<p>' + desc + '</p>' : '',
        diagramSvg || '',
        scopeSvg || '',
        '<h2>' + esc(t('report_metrics')) + '</h2><ul>',
        '<li>' + esc(t('metric_overshoot')) + ': ' + formatQ(m.overshootPct, 1) + ' %</li>',
        '<li>' + esc(t('metric_risetime')) + ': '
            + (m.riseTimeMs === null ? '-' : (m.riseTimeMs / 1000).toFixed(2) + ' s') + '</li>',
        '<li>' + esc(t('metric_settling2')) + ': '
            + (m.settling2Ms === null ? '-' : (m.settling2Ms / 1000).toFixed(2) + ' s') + '</li>',
        '<li>' + esc(t('metric_sse')) + ': ' + formatQ(m.steadyStateError, 2) + '</li>',
        '<li>' + esc(t('metric_iae')) + ': ' + formatQ(m.iae, 1) + '</li></ul>',
        '<h2>' + esc(t('blocks')) + '</h2><table><thead><tr><th>' + esc(t('blockid')) + '</th><th>' + esc(t('blocktype'))
            + '</th><th>' + esc(t('blockparams')) + '</th></tr></thead><tbody>' + rows + '</tbody></table>',
        concl ? '<h2>' + esc(t('report_conclusion')) + '</h2><p>' + concl.replace(/\n/g, '<br>') + '</p>' : '',
        '</body></html>',
    ];
    return parts.join('\n');
}

/**
 * Render the Lab Report drawer inside the workspace.
 *
 * @param {Element} container mount element
 * @param {object} model current model
 * @param {boolean} readOnly disable editing conclusion
 * @param {object} actions {onConclusionChange, getDiagramSvg, getScopeSvg, onStatus}
 */
export function renderReportPanel(container, model, readOnly, actions) {
    if (!container || !model) {
        return;
    }
    const title = document.createElement('strong');
    title.textContent = t('report_title');

    const lbl = document.createElement('label');
    lbl.className = 'controllab-report-label';
    const span = document.createElement('span');
    span.textContent = t('report_conclusion');
    const area = document.createElement('textarea');
    area.className = 'form-control form-control-sm';
    area.rows = 3;
    area.disabled = readOnly;
    area.value = (model.report && model.report.conclusion) || '';
    area.placeholder = t('report_placeholder');
    area.dataset.reportConclusion = '1';
    area.addEventListener('change', () => actions.onConclusionChange(area.value));
    lbl.append(span, area);

    const btns = document.createElement('div');
    btns.className = 'controllab-report-actions';

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'btn btn-sm btn-primary';
    dlBtn.textContent = t('report_export_html');
    dlBtn.dataset.action = 'report-export';
    dlBtn.addEventListener('click', () => {
        const html = buildHtmlReport(model, actions.getDiagramSvg(), actions.getScopeSvg());
        const blob = new Blob([html], {type: 'text/html;charset=utf-8'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'controllab-report.html';
        a.click();
        URL.revokeObjectURL(url);
        actions.onStatus(t('report_exported'));
    });

    const cpBtn = document.createElement('button');
    cpBtn.type = 'button';
    cpBtn.className = 'btn btn-sm btn-outline-secondary';
    cpBtn.textContent = t('report_copy_text');
    cpBtn.dataset.action = 'report-copy';
    cpBtn.addEventListener('click', () => {
        const txt = buildTextReport(model);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(() => actions.onStatus(t('report_copied'))).catch(() => {
                actions.onStatus(t('report_copied'));
            });
        } else {
            actions.onStatus(t('report_copied'));
        }
    });

    btns.append(dlBtn, cpBtn);
    container.replaceChildren(title, lbl, btns);
}
