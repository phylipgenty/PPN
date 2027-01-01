from datetime import timezone as dt_timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from django.utils import timezone

# Seasonal schedules in UK time (Europe/London):
# 1. Christmas theme: active ONLY on December 25 (00:00 – 23:59:59 UK) every year.
# 2. New Year fireworks:
#    - Armed on December 31 (UK) so visitors already on the site at UK midnight
#      experience the fireworks automatically the second Jan 1 begins in the UK.
#    - Active on every page open from January 1 (00:00 UK) through January 15 (23:59:59 UK).
CHRISTMAS_MONTH = 12
CHRISTMAS_DAY = 25

NEW_YEAR_MONTH = 1
NEW_YEAR_START_DAY = 1
NEW_YEAR_END_DAY = 15

try:
    UK_TZ = ZoneInfo('Europe/London')
except ZoneInfoNotFoundError:  # pragma: no cover - fallback if tzdata missing
    UK_TZ = dt_timezone.utc


def get_uk_now(now=None):
    """Return the current timezone-aware datetime in UK time (Europe/London)."""
    current = now if now is not None else timezone.now()
    if timezone.is_naive(current):
        current = current.replace(tzinfo=dt_timezone.utc)
    return current.astimezone(UK_TZ)


def is_uk_christmas_day(uk_dt):
    """Return True ONLY when UK datetime falls on December 25."""
    return uk_dt.month == CHRISTMAS_MONTH and uk_dt.day == CHRISTMAS_DAY


def is_uk_date_in_new_year_window(uk_dt):
    """Return True when UK datetime falls in Jan 1–Jan 15 (inclusive)."""
    return uk_dt.month == NEW_YEAR_MONTH and NEW_YEAR_START_DAY <= uk_dt.day <= NEW_YEAR_END_DAY


def is_uk_new_years_eve(uk_dt):
    """Return True on December 31 UK time (arms midnight UK auto-trigger)."""
    return uk_dt.month == 12 and uk_dt.day == 31


def build_christmas_context(uk_dt, override=''):
    """Build Christmas Day template context for a UK datetime and optional preview override."""
    override = (override or '').strip().lower()
    festive_force = False

    if override in ('off', '0', 'false', 'none'):
        is_active = False
    elif override in ('on', '1', 'true', 'christmas', 'force', 'preview'):
        is_active = True
        festive_force = True
    else:
        is_active = is_uk_christmas_day(uk_dt)

    celebration_year = uk_dt.year + 1 if uk_dt.month == 12 else uk_dt.year

    return {
        'is_christmas_season': is_active,
        'festive_phase': 'christmas' if is_active else '',
        'festive_force': festive_force,
        'festive_banner_text': (
            "Merry Christmas from Prayer Power Network! "
            "Wishing you Peace, Joy & God's Abundant Blessings — "
            '"For unto us a Child is born" (Isaiah 9:6)'
        ) if is_active else '',
        'festive_hero_badge': 'Season of Joy & Light' if is_active else '',
        'festive_year': celebration_year,
    }


def build_new_year_context(uk_dt, override=''):
    """Build New Year fireworks template context for a UK datetime and optional preview override."""
    override = (override or '').strip().lower()
    fireworks_force = False

    if override in ('off', '0', 'false', 'none'):
        is_active = False
        is_armed = False
    elif override in ('on', '1', 'true', 'force', 'preview'):
        is_active = True
        is_armed = False
        fireworks_force = True
    else:
        is_active = is_uk_date_in_new_year_window(uk_dt)
        is_armed = (not is_active) and is_uk_new_years_eve(uk_dt)

    # On Dec 31 UK, the upcoming New Year is year + 1; in Jan (or any other month), current UK year.
    celebration_year = uk_dt.year + 1 if uk_dt.month == 12 else uk_dt.year

    return {
        'is_new_year_fireworks': is_active,
        'is_new_year_eve_armed': is_armed,
        'load_new_year_fireworks': is_active or is_armed,
        'new_year_fireworks_force': fireworks_force,
        'new_year_fireworks_year': celebration_year,
    }


def seasonal_celebrations(request):
    """Django context processor injecting UK-time Christmas Day (Dec 25) and New Year fireworks flags."""
    uk_now = get_uk_now()
    christmas_override = ''
    fireworks_override = ''
    if request:
        christmas_override = request.GET.get('christmas') or request.GET.get('festive') or ''
        fireworks_override = request.GET.get('fireworks') or ''

    ctx = build_christmas_context(uk_dt=uk_now, override=christmas_override)
    ctx.update(build_new_year_context(uk_dt=uk_now, override=fireworks_override))
    return ctx


# Backwards-compatible alias
new_year_fireworks = seasonal_celebrations
