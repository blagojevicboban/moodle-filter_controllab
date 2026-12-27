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

namespace filter_controllab;

use filter_controllab\external\get_class_work;
use filter_controllab\external\live;
use filter_controllab\external\save_work;
use filter_controllab\task\cleanup_work;

/**
 * Tests for filter_controllab server-side Class view and Follow the teacher services.
 *
 * @package    filter_controllab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers     \filter_controllab\external\save_work
 * @covers     \filter_controllab\external\get_class_work
 * @covers     \filter_controllab\external\live
 * @covers     \filter_controllab\task\cleanup_work
 */
final class external_test extends \advanced_testcase {
    /**
     * Minimal valid controllab-v1 JSON payload.
     *
     * @return string
     */
    private function sample_state(): string {
        return json_encode([
            'schema' => 'controllab-v1',
            'meta' => ['dtMs' => 10, 'durationMs' => 10000],
            'plant' => ['type' => 'integrator', 'gain' => '1'],
            'blocks' => [['id' => 'b1', 'type' => 'gain', 'k' => '2']],
            'links' => [],
        ]);
    }

    /**
     * Students can share work and teachers can read it via get_class_work.
     */
    public function test_save_and_get_class_work(): void {
        $this->resetAfterTest();
        $course = $this->getDataGenerator()->create_course();
        $context = \context_course::instance($course->id);
        $student = $this->getDataGenerator()->create_and_enrol($course, 'student');
        $teacher = $this->getDataGenerator()->create_and_enrol($course, 'editingteacher');

        $this->setUser($student);
        $state = $this->sample_state();
        $res = save_work::execute($context->id, 'ex1', $state);
        $this->assertTrue($res['saved']);

        $this->setUser($teacher);
        $class = get_class_work::execute($context->id, 'ex1');
        $this->assertCount(1, $class['copies']);
        $this->assertSame((int) $student->id, $class['copies'][0]['userid']);
        $this->assertSame($state, $class['copies'][0]['state']);

        $this->setUser($student);
        $removed = save_work::execute($context->id, 'ex1', '');
        $this->assertFalse($removed['saved']);
    }

    /**
     * Teacher broadcasts via live::publish and students poll via live::get.
     */
    public function test_live_broadcast_and_cleanup(): void {
        global $DB;
        $this->resetAfterTest();
        $course = $this->getDataGenerator()->create_course();
        $context = \context_course::instance($course->id);
        $student = $this->getDataGenerator()->create_and_enrol($course, 'student');
        $teacher = $this->getDataGenerator()->create_and_enrol($course, 'editingteacher');

        $this->setUser($teacher);
        $state = $this->sample_state();
        $pub = live::publish($context->id, 'ex1', $state);
        $this->assertSame(1, $pub['seq']);

        $this->setUser($student);
        $got = live::get($context->id, 'ex1', 0, true);
        $this->assertTrue($got['live']);
        $this->assertFalse($got['unchanged']);
        $this->assertSame(1, $got['seq']);
        $this->assertSame($state, $got['state']);

        $same = live::get($context->id, 'ex1', 1, true);
        $this->assertTrue($same['live']);
        $this->assertTrue($same['unchanged']);

        // Expire broadcast and verify cleanup_work removes it.
        $DB->set_field('filter_controllab_live', 'timemodified', time() - live::ALIVE - 60);
        (new cleanup_work())->execute();
        $this->assertSame(0, $DB->count_records('filter_controllab_live'));
    }
}
