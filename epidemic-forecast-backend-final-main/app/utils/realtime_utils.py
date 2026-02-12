import requests
import random

# 🔐 Replace with your secure API key
OPENWEATHER_API_KEY = "02dd146fc7428507f7a1efe47d649a21"


def get_weather_factor(location: str) -> dict:
    """
    Fetch real-time weather data.

    Returns:
    {
        "weather_factor": float,
        "temperature": float
    }
    """

    try:
        url = (
            f"http://api.openweathermap.org/data/2.5/weather?"
            f"q={location}&appid={OPENWEATHER_API_KEY}&units=metric"
        )

        response = requests.get(url, timeout=5)
        data = response.json()

        if "weather" not in data or "main" not in data:
            return {
                "weather_factor": 1.0,
                "temperature": 25.0
            }

        main_weather = data["weather"][0]["main"].lower()
        temperature = data["main"].get("temp", 25.0)
        humidity = data["main"].get("humidity", 0)

        # 🌧 Rain increases spread
        if "rain" in main_weather:
            weather_factor = 1.20

        # ☁ Cloudy weather
        elif "cloud" in main_weather:
            weather_factor = 1.10

        # 🌫 Haze / Mist
        elif "haze" in main_weather or "mist" in main_weather:
            weather_factor = 1.08

        # 💧 High humidity
        elif humidity > 80:
            weather_factor = 1.12

        # ☀ Clear weather reduces spread
        elif "clear" in main_weather:
            weather_factor = 0.95

        else:
            weather_factor = 1.0

        return {
            "weather_factor": weather_factor,
            "temperature": temperature
        }

    except Exception:
        return {
            "weather_factor": 1.0,
            "temperature": 25.0
        }


def get_mobility_factor(location: str) -> float:
    """
    Simulated mobility factor.
    Later you can connect Google Mobility API.
    """

    mobility_level = random.choice(["low", "medium", "high"])

    if mobility_level == "high":
        return 1.20
    elif mobility_level == "medium":
        return 1.10
    else:
        return 1.0
