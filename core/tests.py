from datetime import datetime, timezone as dt_timezone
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
    UK_TZ,
    build_christmas_context,
    build_new_year_context,
    get_uk_now,
    is_uk_christmas_day,
    is_uk_date_in_new_year_window,
    is_uk_new_years_eve,
)


class NewYearFireworksUKLogicTests(TestCase):
    def test_christmas_fires_only_on_december_25_uk_time(self):
        self.assertFalse(is_uk_christmas_day(datetime(2026, 12, 24, 23, 59, 59, tzinfo=UK_TZ)))
        self.assertTrue(is_uk_christmas_day(datetime(2026, 12, 25, 0, 0, 0, tzinfo=UK_TZ)))
        self.assertTrue(is_uk_christmas_day(datetime(2026, 12, 25, 23, 59, 59, tzinfo=UK_TZ)))
        self.assertFalse(is_uk_christmas_day(datetime(2026, 12, 26, 0, 0, 0, tzinfo=UK_TZ)))
        self.assertFalse(is_uk_christmas_day(datetime(2026, 12, 31, 18, 0, 0, tzinfo=UK_TZ)))
        self.assertFalse(is_uk_christmas_day(datetime(2027, 1, 1, 0, 0, 0, tzinfo=UK_TZ)))
        # Works every year
        self.assertTrue(is_uk_christmas_day(datetime(2027, 12, 25, 12, 0, 0, tzinfo=UK_TZ)))

        xmas_ctx = build_christmas_context(datetime(2026, 12, 25, 10, 0, tzinfo=UK_TZ))
        self.assertTrue(xmas_ctx['is_christmas_season'])
        self.assertEqual(xmas_ctx['festive_phase'], 'christmas')

        dec31_ctx = build_christmas_context(datetime(2026, 12, 31, 19, 0, tzinfo=UK_TZ))
        self.assertFalse(dec31_ctx['is_christmas_season'])

        preview_on = build_christmas_context(datetime(2026, 12, 31, 19, 0, tzinfo=UK_TZ), override='on')
        self.assertTrue(preview_on['is_christmas_season'])
        self.assertTrue(preview_on['festive_force'])

        preview_off = build_christmas_context(datetime(2026, 12, 25, 12, 0, tzinfo=UK_TZ), override='off')
        self.assertFalse(preview_off['is_christmas_season'])
    def test_uk_time_window_boundaries(self):
        self.assertFalse(is_uk_date_in_new_year_window(datetime(2026, 12, 24, 12, 0, tzinfo=UK_TZ)))
        self.assertFalse(is_uk_date_in_new_year_window(datetime(2026, 12, 31, 23, 59, 59, tzinfo=UK_TZ)))
        self.assertTrue(is_uk_new_years_eve(datetime(2026, 12, 31, 23, 59, 59, tzinfo=UK_TZ)))

        # Strictly UK time: 2027-01-01 00:30 UTC+1 is still Dec 31 23:30 UK
        wat_midnight_plus_30 = datetime(2026, 12, 31, 23, 30, 0, tzinfo=dt_timezone.utc)
        uk_dt = get_uk_now(wat_midnight_plus_30)
        self.assertFalse(is_uk_date_in_new_year_window(uk_dt))
        self.assertTrue(is_uk_new_years_eve(uk_dt))

        # Active Jan 1 00:00 UK through Jan 15 23:59:59 UK
        self.assertTrue(is_uk_date_in_new_year_window(datetime(2027, 1, 1, 0, 0, 0, tzinfo=UK_TZ)))
        self.assertTrue(is_uk_date_in_new_year_window(datetime(2027, 1, 15, 23, 59, 59, tzinfo=UK_TZ)))
        self.assertFalse(is_uk_date_in_new_year_window(datetime(2027, 1, 16, 0, 0, 0, tzinfo=UK_TZ)))
        self.assertFalse(is_uk_date_in_new_year_window(datetime(2027, 7, 4, 12, 0, 0, tzinfo=UK_TZ)))

    def test_context_states_and_overrides(self):
        eve_ctx = build_new_year_context(datetime(2026, 12, 31, 23, 0, tzinfo=UK_TZ))
        self.assertFalse(eve_ctx['is_new_year_fireworks'])
        self.assertTrue(eve_ctx['is_new_year_eve_armed'])
        self.assertTrue(eve_ctx['load_new_year_fireworks'])
        self.assertEqual(eve_ctx['new_year_fireworks_year'], 2027)

        ny_ctx = build_new_year_context(datetime(2027, 1, 1, 0, 0, tzinfo=UK_TZ))
        self.assertTrue(ny_ctx['is_new_year_fireworks'])
        self.assertFalse(ny_ctx['is_new_year_eve_armed'])
        self.assertTrue(ny_ctx['load_new_year_fireworks'])
        self.assertEqual(ny_ctx['new_year_fireworks_year'], 2027)

        off_ctx = build_new_year_context(datetime(2027, 1, 1, 12, 0, tzinfo=UK_TZ), override='off')
        self.assertFalse(off_ctx['load_new_year_fireworks'])

        on_ctx = build_new_year_context(datetime(2027, 6, 15, 12, 0, tzinfo=UK_TZ), override='on')
        self.assertTrue(on_ctx['is_new_year_fireworks'])
        self.assertTrue(on_ctx['new_year_fireworks_force'])
        self.assertTrue(on_ctx['load_new_year_fireworks'])


@override_settings(STATICFILES_STORAGE='django.contrib.staticfiles.storage.StaticFilesStorage')
class SiteTemplateRenderingTests(TestCase):
    @patch('core.context_processors.get_uk_now', return_value=datetime(2026, 12, 25, 12, 0, tzinfo=UK_TZ))
    def test_christmas_elements_render_only_on_dec_25_uk_without_fireworks(self, _mock_now):
        for route in ('index', 'about'):
            resp = self.client.get(reverse(route))
            self.assertEqual(resp.status_code, 200)
            self.assertContains(resp, 'xmasSnowCanvas')
            self.assertContains(resp, 'xmasBlessingModal')
            self.assertContains(resp, 'christmas.css')
            self.assertContains(resp, 'christmas.js')
            self.assertNotContains(resp, 'nyFireworksCanvas')
            self.assertNotContains(resp, 'newyear-fireworks.js')

    @patch('core.context_processors.get_uk_now', return_value=datetime(2026, 12, 26, 0, 0, tzinfo=UK_TZ))
    def test_christmas_elements_disappear_on_dec_26_uk(self, _mock_now):
        resp = self.client.get(reverse('index'))
        self.assertEqual(resp.status_code, 200)
        for removed in ('xmasSnowCanvas', 'xmasBlessingModal', 'xmasRibbon', 'xmas-hero-badge', 'christmas.css', 'christmas.js'):
            self.assertNotContains(resp, removed)

    @patch('core.context_processors.get_uk_now', return_value=datetime(2027, 1, 1, 0, 1, tzinfo=UK_TZ))
    def test_christmas_removed_and_new_year_fireworks_render_on_jan_1_uk(self, _mock_now):
        for route in ('index', 'about', 'forty_days'):
            resp = self.client.get(reverse(route))
            self.assertEqual(resp.status_code, 200)
            # All Christmas elements removed
            for removed in ('xmasSnowCanvas', 'xmasBlessingModal', 'xmasRibbon', 'xmas-hero-badge', 'christmas.css', 'christmas.js'):
                self.assertNotContains(resp, removed)
            # New Year fireworks rendered
            self.assertContains(resp, 'id="nyFireworksCanvas"')
            self.assertContains(resp, 'newyear-fireworks.css')
            self.assertContains(resp, 'newyear-fireworks.js')
            self.assertContains(resp, 'Happy New Year')
            self.assertContains(resp, '2027')

    @patch('core.context_processors.get_uk_now', return_value=datetime(2026, 12, 31, 22, 0, tzinfo=UK_TZ))
    def test_fireworks_armed_on_dec_31_uk_and_supports_preview_param(self, _mock_now):
        resp = self.client.get(reverse('index'))
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, 'id="nyFireworksCanvas"')
        self.assertNotContains(resp, 'data-fireworks-force="true"')

        preview = self.client.get(reverse('index') + '?fireworks=on')
        self.assertEqual(preview.status_code, 200)
        self.assertContains(preview, 'data-fireworks-force="true"')

    @patch('core.context_processors.get_uk_now', return_value=datetime(2027, 1, 16, 0, 0, tzinfo=UK_TZ))
    def test_fireworks_disappear_after_jan_15_uk(self, _mock_now):
        for route in ('index', 'about'):
            resp = self.client.get(reverse(route))
            self.assertEqual(resp.status_code, 200)
            self.assertNotContains(resp, 'nyFireworksCanvas')
            self.assertNotContains(resp, 'newyear-fireworks.js')

    @patch('core.context_processors.get_uk_now', return_value=datetime(2027, 1, 1, 12, 0, tzinfo=UK_TZ))
    def test_fireworks_off_query_param_disables_effect(self, _mock_now):
        resp = self.client.get(reverse('index') + '?fireworks=off')
        self.assertEqual(resp.status_code, 200)
        self.assertNotContains(resp, 'nyFireworksCanvas')
        self.assertNotContains(resp, 'newyear-fireworks.js')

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
        for route in ('index', 'forty_days'):
            resp = self.client.get(reverse(route))
            self.assertEqual(resp.status_code, 200)
            self.assertContains(resp, 'id="fortyDaysCountdown"')
            self.assertContains(resp, 'js/script.js')
            self.assertNotContains(resp, 'new Date(2026')
            self.assertContains(resp, '40 Days Prayer &amp; Fasting')
            self.assertContains(resp, 'href="/40-days/"')
            self.assertNotContains(resp, 'href="/manchester/"')
            self.assertNotContains(resp, 'Manchester Conference')
            self.assertNotContains(resp, 'MANCHESTER Conference')

    def test_legacy_manchester_url_redirects_to_forty_days_and_all_pages_link_to_forty_days(self):
        redirect_resp = self.client.get('/manchester/')
        self.assertRedirects(redirect_resp, '/40-days/', status_code=301, target_status_code=200)

        for route in ('index', 'about', 'events', 'sermons', 'testimonies', 'test', 'newsletter_signup', 'forty_days', 'regular', 'contact', 'appointment', 'donate'):
            resp = self.client.get(reverse(route))
            self.assertEqual(resp.status_code, 200)
            self.assertContains(resp, 'href="/40-days/"')
            self.assertNotContains(resp, 'href="/manchester/"')

    def test_forty_days_page_replaces_map_with_devotional_flipbook(self):
        resp = self.client.get(reverse('forty_days'))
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


@skipUnless(shutil.which('node'), 'Node.js is required to execute JS New Year fireworks tests')
class NewYearFireworksClientUKTests(TestCase):
    def test_client_fireworks_logic_uses_uk_time(self):
        script_path = Path(settings.BASE_DIR) / 'static' / 'js' / 'newyear-fireworks.js'
        stamps = [
            ('2026-12-30T23:59:59Z', False),  # Dec 30 UK -> off
            ('2026-12-31T23:30:00Z', False),  # Dec 31 23:30 UK (already Jan 1 in UTC+1) -> armed, NOT active
            ('2026-12-31T23:59:59Z', False),  # 1s before UK midnight -> armed, NOT active
            ('2027-01-01T00:00:00Z', False),  # UK midnight Jan 1 -> active!
            ('2027-01-15T23:59:59Z', False),  # End of Jan 15 UK -> active!
            ('2027-01-16T00:00:00Z', False),  # Jan 16 UK -> off!
            ('2026-12-31T19:00:00Z', True),   # Forced preview -> active!
        ]
        js_harness = (
            "const fs = require('fs');"
            "const vm = require('vm');"
            f"const code = fs.readFileSync({json.dumps(str(script_path))}, 'utf8');"
            "const sandbox = { Date, Intl, Number, Math, setTimeout, clearTimeout, setInterval, clearInterval };"
            "vm.createContext(sandbox);"
            "vm.runInContext(code, sandbox);"
            f"const cases = {json.dumps(stamps)};"
            "const out = cases.map(([ts, forced]) => sandbox.getNewYearFireworksState(Date.parse(ts), forced));"
            "process.stdout.write(JSON.stringify(out));"
        )
        proc = subprocess.run(['node', '-e', js_harness], check=True, capture_output=True, text=True)
        res = json.loads(proc.stdout)

        self.assertFalse(res[0]['active'])
        self.assertFalse(res[0]['armed'])

        # Dec 31 23:30 UK & 23:59:59 UK -> armed for 2027, not active early
        for idx in (1, 2):
            self.assertFalse(res[idx]['active'])
            self.assertTrue(res[idx]['armed'])
            self.assertEqual(res[idx]['year'], 2027)

        # Jan 1 00:00 UK & Jan 15 23:59:59 UK -> active for 2027
        for idx in (3, 4):
            self.assertTrue(res[idx]['active'])
            self.assertFalse(res[idx]['armed'])
            self.assertEqual(res[idx]['year'], 2027)

        # Jan 16 00:00 UK -> off
        self.assertFalse(res[5]['active'])
        self.assertFalse(res[5]['armed'])

        # Forced preview on Dec 31 -> active for 2027
        self.assertTrue(res[6]['active'])
        self.assertEqual(res[6]['year'], 2027)

    def test_client_christmas_guard_only_fires_on_dec_25_uk(self):
        script_path = Path(settings.BASE_DIR) / 'static' / 'js' / 'christmas.js'
        stamps = [
            '2026-12-24T23:59:59Z',  # 1s before Dec 25 UK -> False
            '2026-12-25T00:00:00Z',  # Start of Dec 25 UK -> True
            '2026-12-25T23:59:59Z',  # End of Dec 25 UK -> True
            '2026-12-26T00:00:00Z',  # Start of Dec 26 UK -> False
            '2026-12-31T19:00:00Z',  # Dec 31 UK -> False
            '2027-01-01T00:00:00Z',  # Jan 1 UK -> False
            '2027-12-25T15:00:00Z',  # Next year's Dec 25 UK -> True
        ]
        js_harness = (
            "const fs = require('fs');"
            "const vm = require('vm');"
            f"const code = fs.readFileSync({json.dumps(str(script_path))}, 'utf8');"
            "const sandbox = { Date, Intl, Number };"
            "vm.createContext(sandbox);"
            "vm.runInContext(code, sandbox);"
            f"const stamps = {json.dumps(stamps)};"
            "const out = stamps.map((ts) => sandbox.isClientChristmasDayUK(Date.parse(ts)));"
            "process.stdout.write(JSON.stringify(out));"
        )
        proc = subprocess.run(['node', '-e', js_harness], check=True, capture_output=True, text=True)
        res = json.loads(proc.stdout)
        self.assertEqual(res, [False, True, True, False, False, False, True])





