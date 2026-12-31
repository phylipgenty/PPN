from datetime import date
import json
from pathlib import Path
import shutil
import subprocess
from unittest import skipUnless
from unittest.mock import patch

from django.conf import settings
from django.test import TestCase, override_settings
from django.urls import reverse

from core.context_processors import (
    build_festive_context,
    get_festive_phase,
    is_date_in_festive_season,
)


class ChristmasSeasonLogicTests(TestCase):
    def test_date_window_boundaries(self):
        self.assertFalse(is_date_in_festive_season(date(2026, 11, 30)))
        self.assertTrue(is_date_in_festive_season(date(2026, 12, 1)))
        self.assertTrue(is_date_in_festive_season(date(2026, 12, 25)))
        self.assertTrue(is_date_in_festive_season(date(2026, 12, 31)))
        self.assertTrue(is_date_in_festive_season(date(2027, 1, 1)))
        self.assertTrue(is_date_in_festive_season(date(2027, 1, 15)))
        self.assertFalse(is_date_in_festive_season(date(2027, 1, 16)))
        self.assertFalse(is_date_in_festive_season(date(2027, 7, 4)))

    def test_seasonal_phases_and_year_rollover(self):
        self.assertEqual(get_festive_phase(date(2026, 12, 23)), 'christmas')
        self.assertEqual(get_festive_phase(date(2026, 12, 26)), 'christmas')
        self.assertEqual(get_festive_phase(date(2026, 12, 27)), 'eve')
        self.assertEqual(get_festive_phase(date(2027, 1, 1)), 'newyear')
        self.assertEqual(get_festive_phase(date(2027, 1, 15)), 'newyear')
        self.assertEqual(get_festive_phase(date(2027, 1, 16)), '')

        eve_ctx = build_festive_context(date(2026, 12, 29))
        self.assertTrue(eve_ctx['is_christmas_season'])
        self.assertEqual(eve_ctx['festive_year'], 2027)
        self.assertIn('2027', eve_ctx['festive_banner_text'])

        ny_ctx = build_festive_context(date(2027, 1, 10))
        self.assertTrue(ny_ctx['is_christmas_season'])
        self.assertEqual(ny_ctx['festive_phase'], 'newyear')
        self.assertEqual(ny_ctx['festive_year'], 2027)
        self.assertIn('Happy New Year 2027', ny_ctx['festive_banner_text'])

    def test_preview_overrides(self):
        off_ctx = build_festive_context(date(2026, 12, 25), override='off')
        self.assertFalse(off_ctx['is_christmas_season'])

        on_ctx = build_festive_context(date(2027, 6, 15), override='on')
        self.assertTrue(on_ctx['is_christmas_season'])
        self.assertTrue(on_ctx['festive_force'])
        self.assertEqual(on_ctx['festive_phase'], 'christmas')


@override_settings(STATICFILES_STORAGE='django.contrib.staticfiles.storage.StaticFilesStorage')
class ChristmasTemplateRenderingTests(TestCase):
    @patch('core.context_processors.timezone.localdate', return_value=date(2026, 12, 24))
    def test_festive_elements_render_in_december(self, _mock_date):
        for route in ('index', 'about'):
            resp = self.client.get(reverse(route))
            self.assertEqual(resp.status_code, 200)
            self.assertContains(resp, 'xmasSnowCanvas')
            self.assertContains(resp, 'xmasBlessingModal')
            self.assertContains(resp, 'christmas.css')
            self.assertContains(resp, 'christmas.js')
            self.assertContains(resp, 'Merry Christmas from Prayer Power Network')

    @patch('core.context_processors.timezone.localdate', return_value=date(2027, 1, 15))
    def test_festive_elements_still_render_on_january_15(self, _mock_date):
        resp = self.client.get(reverse('index'))
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, 'xmasSnowCanvas')
        self.assertContains(resp, 'Happy New Year 2027')

    @patch('core.context_processors.timezone.localdate', return_value=date(2027, 1, 16))
    def test_festive_elements_disappear_on_january_16(self, _mock_date):
        for route in ('index', 'about'):
            resp = self.client.get(reverse(route))
            self.assertEqual(resp.status_code, 200)
            self.assertNotContains(resp, 'xmasSnowCanvas')
            self.assertNotContains(resp, 'xmasBlessingModal')
            self.assertNotContains(resp, 'christmas.css')
            self.assertNotContains(resp, 'christmas.js')

    @patch('core.context_processors.timezone.localdate', return_value=date(2026, 12, 24))
    def test_festive_off_preview_query_param(self, _mock_date):
        resp = self.client.get(reverse('index') + '?festive=off')
        self.assertEqual(resp.status_code, 200)
        self.assertNotContains(resp, 'xmasSnowCanvas')
        self.assertNotContains(resp, 'christmas.js')

    def test_hero_carousel_renders_all_slides_and_controls(self):
        resp = self.client.get(reverse('index'))
        self.assertEqual(resp.status_code, 200)
        for img in ('rep_pastor.jpeg', '40dyz.jpeg', 'GDD_2.jpeg', '2027_slogan.jpeg'):
            self.assertContains(resp, img)
        self.assertContains(resp, 'id="heroPrevBtn"')
        self.assertContains(resp, 'id="heroNextBtn"')
        self.assertContains(resp, 'id="heroDots"')

    def test_four_action_cards_and_pastor_message_render(self):
        resp = self.client.get(reverse('index'))
        self.assertEqual(resp.status_code, 200)
        for card_id in ('id="joinCard"', 'id="liveCard"', 'id="prayerCard"', 'id="pastorMessageCard"'):
            self.assertContains(resp, card_id)
        self.assertContains(resp, 'pastor_message_2027.jpeg')
        self.assertContains(resp, 'id="pastorMessageModal"')
        self.assertContains(resp, 'Beloved Family,')
        self.assertContains(resp, 'May the joy of Christ fill your hearts')
        self.assertContains(resp, 'JESUS CHRIST')
        self.assertContains(resp, 'MERRY CHRISTMAS &amp; A BLESSED NEW YEAR')
        self.assertContains(resp, 'Henry &amp; Joy Onyirioha')
        self.assertContains(resp, 'pastor-card-mobile-cta')

    def test_event_countdown_renders_without_conflicting_inline_dates(self):
        for route in ('index', 'manchester'):
            resp = self.client.get(reverse(route))
            self.assertEqual(resp.status_code, 200)
            self.assertContains(resp, 'id="manchesterCountdown"')
            self.assertContains(resp, 'js/script.js')
            self.assertNotContains(resp, 'new Date(2026')
            self.assertContains(resp, '40 Days Prayer &amp; Fasting')
            self.assertNotContains(resp, 'Manchester Conference')
            self.assertNotContains(resp, 'MANCHESTER Conference')

    def test_manchester_page_replaces_map_with_devotional_flipbook(self):
        resp = self.client.get(reverse('manchester'))
        self.assertEqual(resp.status_code, 200)
        self.assertNotContains(resp, 'maps/embed')
        self.assertNotContains(resp, 'Event Location')
        self.assertContains(resp, 'id="devotionalBookShell"')
        self.assertContains(resp, 'docs/40-days-of-divine-mercy-devotional.pdf')
        self.assertContains(resp, 'js/devotional-book.js')
        self.assertContains(resp, 'css/devotional-book.css')
        self.assertTrue(
            (Path(settings.BASE_DIR) / 'static' / 'docs' / '40-days-of-divine-mercy-devotional.pdf').is_file()
        )

    def test_explore_section_has_six_cards_including_youtube(self):
        resp = self.client.get(reverse('index'))
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, 'class="explore-card"', count=6)
        self.assertContains(resp, '<h3>YouTube Channel</h3>')
        self.assertContains(
            resp,
            'href="https://www.youtube.com/channel/UCS1lJ8S-1KBpQavhqSiwehQ" target="_blank" rel="noopener noreferrer"',
        )


@skipUnless(shutil.which('node'), 'Node.js is required to execute JS countdown tests')
class PrayerProgrammeDayCounterTests(TestCase):
    def _eval_countdown_states(self, iso_timestamps):
        script_path = Path(settings.BASE_DIR) / 'static' / 'js' / 'script.js'
        js_harness = (
            "const fs = require('fs');"
            "const vm = require('vm');"
            f"const code = fs.readFileSync({json.dumps(str(script_path))}, 'utf8');"
            "const sandbox = {"
            "  Date, Math, setTimeout, clearTimeout, setInterval, clearInterval,"
            "  document: { addEventListener() {}, getElementById() { return null; }, querySelectorAll() { return []; } },"
            "  window: { addEventListener() {}, open() {} },"
            "};"
            "vm.createContext(sandbox);"
            "vm.runInContext(code, sandbox);"
            f"const stamps = {json.dumps(iso_timestamps)};"
            "const results = stamps.map((ts) => sandbox.getEventCountdownState(Date.parse(ts)));"
            "process.stdout.write(JSON.stringify(results));"
        )
        proc = subprocess.run(
            ['node', '-e', js_harness],
            check=True,
            capture_output=True,
            text=True,
        )
        return json.loads(proc.stdout)

    def test_counts_upwards_from_day_1_jan_5_to_day_40_feb_13_grand_finale(self):
        stamps = [
            '2027-01-04T23:59:59Z',  # 1 second before Day 1
            '2027-01-05T00:00:00Z',  # Start of Day 1 (Jan 5)
            '2027-01-05T14:00:00Z',  # Midday on Jan 5 (still Day 1)
            '2027-01-06T00:00:00Z',  # Start of Day 2 (Jan 6)
            '2027-01-06T18:30:00Z',  # Evening of Jan 6 (Day 2)
            '2027-01-14T09:00:00Z',  # Jan 14 (Day 10)
            '2027-01-31T12:00:00Z',  # Jan 31 (Day 27)
            '2027-02-01T00:00:00Z',  # Feb 1 (Day 28)
            '2027-02-12T23:59:59Z',  # End of Feb 12 (Day 39)
            '2027-02-13T00:00:00Z',  # Start of Feb 13 (Day 40 - Grand Finale)
            '2027-02-13T23:59:59Z',  # End of Feb 13 (Day 40 - Grand Finale)
            '2027-02-14T00:00:00Z',  # After programme concludes
        ]
        results = self._eval_countdown_states(stamps)

        # Before Jan 5
        self.assertEqual(results[0]['phase'], 'upcoming')
        self.assertEqual(results[0]['timerText'], '0d 0h 0m 1s')
        self.assertFalse(results[0]['done'])

        # Jan 5 -> DAY 1: 5th January 2027 (all day)
        for idx in (1, 2):
            self.assertEqual(results[idx]['phase'], 'ongoing')
            self.assertEqual(results[idx]['dayNumber'], 1)
            self.assertEqual(results[idx]['timerText'], 'DAY 1: 5th January 2027')
            self.assertFalse(results[idx]['isGrandFinale'])

        # Jan 6 -> DAY 2: 6th January 2027 (all day)
        for idx in (3, 4):
            self.assertEqual(results[idx]['phase'], 'ongoing')
            self.assertEqual(results[idx]['dayNumber'], 2)
            self.assertEqual(results[idx]['timerText'], 'DAY 2: 6th January 2027')
            self.assertFalse(results[idx]['isGrandFinale'])

        # Jan 14 -> DAY 10: 14th January 2027
        self.assertEqual(results[5]['timerText'], 'DAY 10: 14th January 2027')

        # Jan 31 -> DAY 27: 31st January 2027, Feb 1 -> DAY 28: 1st February 2027, Feb 12 -> DAY 39: 12th February 2027
        self.assertEqual(results[6]['timerText'], 'DAY 27: 31st January 2027')
        self.assertEqual(results[7]['timerText'], 'DAY 28: 1st February 2027')
        self.assertEqual(results[8]['timerText'], 'DAY 39: 12th February 2027')

        # Feb 13 -> DAY 40: 13th February 2027 (Grand Finale)
        for idx in (9, 10):
            self.assertEqual(results[idx]['phase'], 'ongoing')
            self.assertEqual(results[idx]['dayNumber'], 40)
            self.assertEqual(results[idx]['timerText'], 'DAY 40: 13th February 2027')
            self.assertTrue(results[idx]['isGrandFinale'])
            self.assertIn('GRAND FINALE', results[idx]['metaText'])

        # Feb 14 -> Concluded
        self.assertEqual(results[11]['phase'], 'concluded')
        self.assertTrue(results[11]['done'])




