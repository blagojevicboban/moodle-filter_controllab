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
 * Export / Import (JSON and SVG) toolbar controller extracted from workspace-lazy.js.
 *
 * @module     filter_controllab/ui/io-lazy
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {validate} from '../engine/model-lazy';
import {t} from './strings-lazy';

/**
 * Trigger a browser download for a text or SVG payload.
 *
 * @param {string} filename target filename
 * @param {string} content text payload
 * @param {string} mime MIME type
 */
function downloadText(filename, content, mime) {
    const blob = new Blob([content], {type: mime});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

/**
 * Build a safe filename slug from a model title.
 *
 * @param {(object|null)} program controllab-v1 model
 * @returns {string}
 */
function modelSlug(program) {
    return (program?.meta?.title || 'controllab')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'controllab';
}

/**
 * Bind Export / Import (JSON and SVG) toolbar menu actions on a workspace root.
 *
 * @param {Element} root workspace root container
 * @param {object} hooks {getProgram, isEditable, loadProgram, setStatus}
 */
export function bindIoMenu(root, hooks) {
    const closeMenu = () => {
        const menu = root.querySelector('[data-region="io-menu"]');
        if (menu) {
            menu.open = false;
        }
    };

    root.querySelector('[data-action="io-export-json"]')?.addEventListener('click', () => {
        closeMenu();
        const prog = hooks.getProgram();
        if (prog) {
            downloadText(modelSlug(prog) + '.json', JSON.stringify(prog, null, 2), 'application/json');
        }
    });

    root.querySelector('[data-action="io-copy-json"]')?.addEventListener('click', () => {
        closeMenu();
        const prog = hooks.getProgram();
        if (prog && navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(JSON.stringify(prog, null, 2))
                .then(() => {
                    hooks.setStatus(t('io_copied'));
                    return undefined;
                })
                .catch(() => undefined);
        }
    });

    root.querySelector('[data-action="io-export-svg-diagram"]')?.addEventListener('click', () => {
        closeMenu();
        const svg = root.querySelector('[data-region="diagram"] svg')?.outerHTML;
        if (svg) {
            downloadText(modelSlug(hooks.getProgram()) + '-diagram.svg', svg, 'image/svg+xml');
        }
    });

    root.querySelector('[data-action="io-export-svg-scope"]')?.addEventListener('click', () => {
        closeMenu();
        const svg = root.querySelector('[data-region="scope-chart"] svg')?.outerHTML;
        if (svg) {
            downloadText(modelSlug(hooks.getProgram()) + '-scope.svg', svg, 'image/svg+xml');
        }
    });

    const fileInput = root.querySelector('[data-region="io-file"]');
    root.querySelector('[data-action="io-import-json"]')?.addEventListener('click', () => {
        closeMenu();
        if (fileInput && hooks.isEditable()) {
            fileInput.value = '';
            fileInput.click();
        }
    });

    fileInput?.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        if (!file) {
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(String(reader.result || ''));
                const err = validate(parsed);
                if (err !== null) {
                    hooks.setStatus(t('io_import_error', err), true);
                    return;
                }
                hooks.loadProgram(parsed);
                hooks.setStatus(t('io_imported'));
            } catch (e) {
                hooks.setStatus(t('io_import_error', 'json'), true);
            }
        };
        reader.readAsText(file);
    });
}
