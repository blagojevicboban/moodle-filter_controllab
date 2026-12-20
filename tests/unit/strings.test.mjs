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

/**
 * Every JavaScript string exists in the three language files and the other way round for the preset texts.
 *
 * @module     filter_controllab/tests/strings.test
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {STR} from '../../amd/src/ui/strings-lazy.js';

const lang = (code) => {
    const text = fs.readFileSync(fileURLToPath(new URL('../../lang/' + code + '/filter_controllab.php', import.meta.url)), 'utf8');
    return [...text.matchAll(/\$string\['([^']+)'\]/g)].map((m) => m[1]);
};

test('every JavaScript string is in en, sr_lt and sr_cr', () => {
    for (const code of ['en', 'sr_lt', 'sr_cr']) {
        const keys = new Set(lang(code));
        for (const key of Object.keys(STR)) {
            assert.ok(keys.has(key), code + ' lacks ' + key);
        }
    }
});

test('the three language files have the same keys in alphabetical order', () => {
    const en = lang('en');
    assert.deepEqual(en, [...en].sort());
    assert.deepEqual(lang('sr_lt'), en);
    assert.deepEqual(lang('sr_cr'), en);
});
