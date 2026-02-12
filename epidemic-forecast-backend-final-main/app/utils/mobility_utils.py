"""
Mobility Utility
Provides location-based mobility index
"""

def get_mobility_factor(location: str) -> float:
    """
    Returns mobility multiplier based on city type.
    """

    location = location.lower()

    # High mobility metro cities
    high_mobility_cities = [
        "delhi", "mumbai", "bangalore",
        "chennai", "kolkata", "hyderabad",
        "new york", "london", "tokyo"
    ]

    # Medium mobility cities
    medium_mobility_cities = [
        "coimbatore", "madurai", "pune",
        "jaipur", "lucknow", "ahmedabad"
    ]

    # High mobility
    for city in high_mobility_cities:
        if city in location:
            return 1.20   # +20%

    # Medium mobility
    for city in medium_mobility_cities:
        if city in location:
            return 1.10   # +10%

    # Default low mobility
    return 1.0
