from datetime import timezone as dt_timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from django.utils import timezone

# New Year fireworks window in UK time (Europe/London):
# - Active: January 1 (00:00 UK) through January 15 (23:59:59 UK) every year.
# - Armed on December 31 (UK) so visitors already on the site at UK midnight
#   experience the fireworks automatically the second Jan 1 begins in the UK.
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


def is_uk_date_in_new_year_window(uk_dt):
    """Return True when UK datetime falls in Jan 1–Jan 15 (inclusive)."""
    return uk_dt.month == NEW_YEAR_MONTH and NEW_YEAR_START_DAY <= uk_dt.day <= NEW_YEAR_END_DAY


def is_uk_new_years_eve(uk_dt):
    """Return True on December 31 UK time (arms midnight UK auto-trigger)."""
    return uk_dt.month == 12 and uk_dt.day == 31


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


def new_year_fireworks(request):
    """Django context processor injecting UK-time New Year fireworks flags."""
    uk_now = get_uk_now()
    override = request.GET.get('fireworks', '') if request else ''
    return build_new_year_context(uk_dt=uk_now, override=override)
