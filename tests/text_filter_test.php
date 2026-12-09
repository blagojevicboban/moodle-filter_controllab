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

/**
 * Unit tests for the ControlLab filter.
 *
 * @package    filter_controllab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers     \filter_controllab\text_filter
 */
final class text_filter_test extends \advanced_testcase {
    /**
     * Run the filter on a text in a fresh page.
     *
     * @param string $text
     * @return array [filtered text, JavaScript the page requires]
     */
    private function filter_text(string $text): array {
        global $PAGE;
        $this->resetAfterTest();
        $PAGE = new \moodle_page();
        $PAGE->set_url('/');
        $PAGE->set_context(\context_system::instance());
        $filter = new text_filter(\context_system::instance(), []);
        $filtered = $filter->filter($text);
        return [$filtered, $PAGE->requires->get_end_code()];
    }

    /**
     * Text without a ControlLab program is left untouched and loads no JavaScript.
     */
    public function test_plain_text(): void {
        [$filtered, $js] = $this->filter_text('<p>No program here.</p>');
        $this->assertSame('<p>No program here.</p>', $filtered);
        $this->assertStringNotContainsString('filter_controllab/viewer', $js);
    }

    /**
     * Text containing data-controllab keeps its markup and loads filter_controllab/viewer.
     */
    public function test_program_loads_viewer(): void {
        $text = '<div class="controllab-embed" data-controllab="1" data-preset="p01_start_stop"></div>';
        [$filtered, $js] = $this->filter_text($text);
        $this->assertSame($text, $filtered);
        $this->assertStringContainsString('filter_controllab/viewer', $js);
    }
}
