<?php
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

namespace filter_controllab\task;

/**
 * Daily cleanup: class-view copies whose context no longer exists and stale teacher broadcasts.
 *
 * @package    filter_controllab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class cleanup_work extends \core\task\scheduled_task {
    /**
     * Name of the task.
     *
     * @return string
     */
    public function get_name(): string {
        return get_string('taskcleanupwork', 'filter_controllab');
    }

    /**
     * Delete orphaned copies and expired broadcasts.
     */
    public function execute(): void {
        global $DB;
        $DB->delete_records_select(
            'filter_controllab_work',
            'NOT EXISTS (SELECT 1 FROM {context} c WHERE c.id = {filter_controllab_work}.contextid)'
        );
        $DB->delete_records_select(
            'filter_controllab_live',
            'timemodified < :before',
            ['before' => time() - \filter_controllab\external\live::ALIVE]
        );
    }
}
