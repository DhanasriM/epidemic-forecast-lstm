"""Prediction route handlers."""

from fastapi import APIRouter, UploadFile, File, Form
from datetime import datetime
from app.services.lstm_service import LSTMForecastService
from app.utils.csv_utils import parse_csv
from app.utils.date_utils import parse_date, format_date
from app.utils.realtime_utils import get_weather_factor
from app.utils.mobility_utils import get_mobility_factor
from app.utils.disease_season_map import get_dominant_season
from app.utils.season_utils import get_final_season

router = APIRouter()


@router.post("/predict")
async def predict_epidemic(
    dataset: UploadFile = File(...),
    start_date: str = Form(...),
    end_date: str = Form(...),
    location: str = Form(...),
    disease_name: str = Form(...)
):
    try:

        # ✅ Parse dates
        start_dt = parse_date(start_date)
        end_dt = parse_date(end_date)

        if start_dt is None:
            return {
                "status": "error",
                "message": f"Invalid start_date format: {start_date}"
            }

        if end_dt is None:
            return {
                "status": "error",
                "message": f"Invalid end_date format: {end_date}"
            }

        if start_dt >= end_dt:
            return {
                "status": "error",
                "message": "start_date must be before end_date"
            }

        # ✅ Read CSV
        file_content = await dataset.read()
        df, error = parse_csv(file_content)

        if df is None:
            return {
                "status": "error",
                "message": error or "Failed to parse CSV"
            }

        max_date = df['date'].max()

        if start_dt <= max_date:
            return {
                "status": "error",
                "message": f"start_date must be after last training date ({format_date(max_date)})"
            }

        horizon_days = (end_dt - start_dt).days + 1

        # ✅ Fetch Weather Data (temperature + weather factor)
        weather_data = get_weather_factor(location)
        weather_factor = weather_data["weather_factor"]
        temperature = weather_data["temperature"]

        # ✅ Detect Season (month + temperature combined)
        current_season = get_final_season(start_dt.month, temperature)

        # ✅ Get dominant season of disease
        dominant_season = get_dominant_season(disease_name)

        # ✅ Season matching logic
        season_factor = 1.0

        if dominant_season != "unknown":
            if dominant_season == current_season:
                season_factor = 1.20
            else:
                season_factor = 0.95

        # ✅ Mobility factor
        mobility_factor = get_mobility_factor(location)

        # ✅ Train LSTM
        lstm_service = LSTMForecastService(window_size=7)
        metrics = lstm_service.train_model(df)

        # ✅ Base predictions
        predictions = lstm_service.predict_future(df, start_dt, end_dt)

        # ✅ Final Hybrid Adjustment
        adjusted_predictions = []

        for item in predictions:
            adjusted_value = int(
                item["predicted_count"]
                * weather_factor
                * mobility_factor
                * season_factor
            )

            adjusted_predictions.append({
                "date": item["date"],
                "predicted_count": adjusted_value
            })

        history_sample = lstm_service.get_history_sample(df, sample_size=5)

        return {
            "status": "ok",
            "metrics": {
                "rmse": round(metrics['rmse'], 2),
                "last_trained": metrics['last_trained'],
                "horizon_days": horizon_days
            },
            "disease_name": disease_name,
            "temperature": temperature,
            "current_season": current_season,
            "dominant_season": dominant_season,
            "season_factor": season_factor,
            "weather_factor": weather_factor,
            "mobility_factor": mobility_factor,
            "predictions": adjusted_predictions,
            "history_sample": history_sample
        }

    except Exception as e:
        return {
            "status": "error",
            "message": f"Internal server error: {str(e)}"
        }
