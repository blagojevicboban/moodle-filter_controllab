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

/**
 * Web services of the ControlLab filter: class view and follow the teacher.
 *
 * @package    filter_controllab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

$functions = [
    'filter_controllab_save_work' => [
        'classname' => \filter_controllab\external\save_work::class,
        'description' => 'Keep the student\'s copy of a control system exercise for the class view of the teacher.',
        'type' => 'write',
        'ajax' => true,
        'capabilities' => 'filter/controllab:sharework',
    ],
    'filter_controllab_get_class_work' => [
        'classname' => \filter_controllab\external\get_class_work::class,
        'description' => 'The copies of a control system exercise the students submitted (class view).',
        'type' => 'read',
        'ajax' => true,
        'capabilities' => 'filter/controllab:viewclasswork',
    ],
    'filter_controllab_live_publish' => [
        'classname' => \filter_controllab\external\live::class,
        'methodname' => 'publish',
        'description' => 'Follow the teacher: publish the teacher\'s control system model for followers, or end it.',
        'type' => 'write',
        'ajax' => true,
        'capabilities' => 'filter/controllab:broadcast',
    ],
    'filter_controllab_live_get' => [
        'classname' => \filter_controllab\external\live::class,
        'methodname' => 'get',
        'description' => 'Follow the teacher: fetch the newest broadcast of an exercise.',
        'type' => 'read',
        'ajax' => true,
    ],
];
