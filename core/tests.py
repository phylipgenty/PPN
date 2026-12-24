from datetime import date
from unittest.mock import patch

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
        for img in ('LOL.jpeg', 'GDD_1.jpeg', 'GDD_2.jpeg', '2027_slogan.jpeg'):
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

    def test_explore_section_has_six_cards_including_youtube(self):
        resp = self.client.get(reverse('index'))
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, 'class="explore-card"', count=6)
        self.assertContains(resp, '<h3>YouTube Channel</h3>')
        self.assertContains(
            resp,
            'href="https://www.youtube.com/channel/UCS1lJ8S-1KBpQavhqSiwehQ" target="_blank" rel="noopener noreferrer"',
        )



