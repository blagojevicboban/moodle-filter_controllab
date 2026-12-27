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
use core_privacy\tests\provider_testcase;

/**
 * Privacy provider tests for filter_controllab.
 *
 * @package    filter_controllab
 * @copyright  2026 Boban Blagojević
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @covers     \filter_controllab\privacy\provider
 */
final class provider_test extends provider_testcase {
    /**
     * The privacy provider declares both filter_controllab_work and filter_controllab_live tables.
     */
    public function test_get_metadata(): void {
        $collection = new collection('filter_controllab');
        $result = provider::get_metadata($collection);
        $names = array_map(fn($item) => $item->get_name(), $result->get_collection());
        $this->assertSame(['filter_controllab_work', 'filter_controllab_live'], $names);
    }
}
