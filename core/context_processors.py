from django.utils import timezone

# Seasonal window: December 1 through January 15 (inclusive).
# Automatically turns off starting January 16 every year.
FESTIVE_START_MONTH = 12
FESTIVE_START_DAY = 1
FESTIVE_END_MONTH = 1
FESTIVE_END_DAY = 15


def is_date_in_festive_season(today):
    """Return True when `today` falls between Dec 1 and Jan 15 (inclusive)."""
    if today.month == FESTIVE_START_MONTH and today.day >= FESTIVE_START_DAY:
        return True
    if today.month == FESTIVE_END_MONTH and today.day <= FESTIVE_END_DAY:
        return True
    return False


def get_festive_phase(today):
    """Return 'christmas' (Dec 1-26), 'eve' (Dec 27-31), or 'newyear' (Jan 1-15)."""
    if today.month == 12:
        if today.day <= 26:
            return 'christmas'
        return 'eve'
    if today.month == 1 and today.day <= FESTIVE_END_DAY:
        return 'newyear'
    return ''


def build_festive_context(today, override=''):
    """Build seasonal template context for a given date and optional preview override."""
    override = (override or '').strip().lower()
    festive_force = False

    if override in ('off', '0', 'false', 'none'):
        is_active = False
        phase = ''
    elif override in ('on', '1', 'true', 'christmas', 'eve', 'newyear'):
        is_active = True
        festive_force = True
        if override in ('christmas', 'eve', 'newyear'):
            phase = override
        else:
            phase = get_festive_phase(today) or 'christmas'
    else:
        is_active = is_date_in_festive_season(today)
        phase = get_festive_phase(today) if is_active else ''

    # Year displayed for New Year greetings (e.g., Dec 2026 -> 2027, Jan 2027 -> 2027)
    celebration_year = today.year + 1 if today.month == 12 else today.year

    if phase == 'christmas':
        banner_text = (
            "Merry Christmas from Prayer Power Network! "
            "Wishing you Peace, Joy & God's Abundant Blessings — "
            '"For unto us a Child is born" (Isaiah 9:6)'
        )
        hero_badge = "Season of Joy & Light"
    elif phase == 'eve':
        banner_text = (
            f"Season's Greetings & Happy New Year {celebration_year} in Advance! "
            "Step into the New Year in Faith, Hope & Power"
        )
        hero_badge = f"Merry Christmas & Blessed {celebration_year}"
    elif phase == 'newyear':
        banner_text = (
            f"Happy New Year {celebration_year} from Prayer Power Network! "
            "Wishing you a Year of Breakthrough, Peace & Abundant Grace"
        )
        hero_badge = f"Welcome to a Blessed {celebration_year}"
    else:
        banner_text = ""
        hero_badge = ""

    return {
        'is_christmas_season': is_active,
        'festive_phase': phase,
        'festive_force': festive_force,
        'festive_banner_text': banner_text,
        'festive_hero_badge': hero_badge,
        'festive_year': celebration_year,
    }


def christmas_season(request):
    """Django context processor injecting seasonal Christmas & New Year flags."""
    today = timezone.localdate()
    override = request.GET.get('festive', '') if request else ''
    return build_festive_context(today=today, override=override)
