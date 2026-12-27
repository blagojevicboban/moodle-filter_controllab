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

namespace filter_controllab\privacy;

use core_privacy\local\metadata\collection;
use core_privacy\local\request\approved_contextlist;
use core_privacy\local\request\approved_userlist;
use core_privacy\local\request\contextlist;
use core_privacy\local\request\transform;
use core_privacy\local\request\userlist;
use core_privacy\local\request\writer;

/**
 * Privacy provider for filter_controllab class view and live broadcast data.
 *
 * @package    filter_controllab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class provider implements
    \core_privacy\local\metadata\provider,
    \core_privacy\local\request\core_userlist_provider,
    \core_privacy\local\request\plugin\provider {
    /**
     * Describe the personal data stored by filter_controllab.
     *
     * @param collection $collection
     * @return collection
     */
    public static function get_metadata(collection $collection): collection {
        $collection->add_database_table('filter_controllab_work', [
            'contextid' => 'privacy:metadata:work:contextid',
            'userid' => 'privacy:metadata:work:userid',
            'state' => 'privacy:metadata:work:state',
            'timemodified' => 'privacy:metadata:work:timemodified',
        ], 'privacy:metadata:work');
        $collection->add_database_table('filter_controllab_live', [
            'contextid' => 'privacy:metadata:live:contextid',
            'userid' => 'privacy:metadata:live:userid',
            'state' => 'privacy:metadata:live:state',
            'timemodified' => 'privacy:metadata:live:timemodified',
        ], 'privacy:metadata:live');
        return $collection;
    }

    /**
     * Contexts containing data for a user.
     *
     * @param int $userid
     * @return contextlist
     */
    public static function get_contexts_for_userid(int $userid): contextlist {
        $contextlist = new contextlist();
        $contextlist->add_from_sql(
            'SELECT DISTINCT contextid FROM {filter_controllab_work} WHERE userid = :userid',
            ['userid' => $userid]
        );
        $contextlist->add_from_sql(
            'SELECT DISTINCT contextid FROM {filter_controllab_live} WHERE userid = :userid',
            ['userid' => $userid]
        );
        return $contextlist;
    }

    /**
     * Users who have data in a context.
     *
     * @param userlist $userlist
     */
    public static function get_users_in_context(userlist $userlist) {
        $userlist->add_from_sql(
            'userid',
            'SELECT userid FROM {filter_controllab_work} WHERE contextid = :contextid',
            ['contextid' => $userlist->get_context()->id]
        );
        $userlist->add_from_sql(
            'userid',
            'SELECT userid FROM {filter_controllab_live} WHERE contextid = :contextid',
            ['contextid' => $userlist->get_context()->id]
        );
    }

    /**
     * Export user data for the approved contexts.
     *
     * @param approved_contextlist $contextlist
     */
    public static function export_user_data(approved_contextlist $contextlist) {
        global $DB;
        $userid = $contextlist->get_user()->id;
        foreach ($contextlist->get_contexts() as $context) {
            $records = $DB->get_records(
                'filter_controllab_work',
                ['contextid' => $context->id, 'userid' => $userid],
                'timemodified ASC'
            );
            if ($records) {
                $copies = array_map(fn($r) => (object) [
                    'exercise' => $r->workkey,
                    'state' => $r->state,
                    'timemodified' => transform::datetime($r->timemodified),
                ], array_values($records));
                writer::with_context($context)->export_data(
                    [get_string('privacy:path', 'filter_controllab')],
                    (object) ['copies' => $copies]
                );
            }
            $live = $DB->get_records('filter_controllab_live', ['contextid' => $context->id, 'userid' => $userid]);
            if ($live) {
                $broadcasts = array_map(fn($r) => (object) [
                    'exercise' => $r->workkey,
                    'state' => $r->state,
                    'timemodified' => transform::datetime($r->timemodified),
                ], array_values($live));
                writer::with_context($context)->export_data(
                    [get_string('privacy:pathlive', 'filter_controllab')],
                    (object) ['broadcasts' => $broadcasts]
                );
            }
        }
    }

    /**
     * Delete all data in a context.
     *
     * @param \context $context
     */
    public static function delete_data_for_all_users_in_context(\context $context) {
        global $DB;
        $DB->delete_records('filter_controllab_work', ['contextid' => $context->id]);
        $DB->delete_records('filter_controllab_live', ['contextid' => $context->id]);
    }

    /**
     * Delete a user's data across approved contexts.
     *
     * @param approved_contextlist $contextlist
     */
    public static function delete_data_for_user(approved_contextlist $contextlist) {
        global $DB;
        $userid = $contextlist->get_user()->id;
        foreach ($contextlist->get_contexts() as $context) {
            $DB->delete_records('filter_controllab_work', ['contextid' => $context->id, 'userid' => $userid]);
            $DB->delete_records('filter_controllab_live', ['contextid' => $context->id, 'userid' => $userid]);
        }
    }

    /**
     * Delete data for selected users in a context.
     *
     * @param approved_userlist $userlist
     */
    public static function delete_data_for_users(approved_userlist $userlist) {
        global $DB;
        $userids = $userlist->get_userids();
        if (!$userids) {
            return;
        }
        [$insql, $params] = $DB->get_in_or_equal($userids, SQL_PARAMS_NAMED);
        $params['contextid'] = $userlist->get_context()->id;
        $DB->delete_records_select('filter_controllab_work', "contextid = :contextid AND userid {$insql}", $params);
        $DB->delete_records_select('filter_controllab_live', "contextid = :contextid AND userid {$insql}", $params);
    }
}
