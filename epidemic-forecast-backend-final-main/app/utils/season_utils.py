"""
Smart Season Detection Utility
70% Date Based + 30% Weather Based Logic
"""


def get_date_based_season(month: int) -> str:
    """
    Determine season purely based on month (India logic)
    """

    # March–June → Summer
    if month in [3, 4, 5, 6]:
        return "summer"

    # July–September → Rainy
    elif month in [7, 8, 9]:
        return "rainy"

    # October–February → Winter
    else:
        return "winter"


def adjust_season_with_temperature(date_season: str, temperature: float) -> str:
    """
    Adjust season slightly using temperature (30% logic)
    """

    # If temperature very high → behave like summer
    if temperature >= 32:
        return "summer"

    # If temperature very low → behave like winter
    if temperature <= 10:
        return "winter"

    # Otherwise keep original date-based season
    return date_season


def get_final_season(month: int, temperature: float) -> str:
    """
    Combine 70% date + 30% temperature logic
    """

    date_season = get_date_based_season(month)
    final_season = adjust_season_with_temperature(date_season, temperature)

    return final_season
