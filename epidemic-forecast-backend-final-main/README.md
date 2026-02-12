# Epidemic Forecast Backend

Real-Time Epidemic Outbreak Forecasting Using LSTM Time Series Analysis - Backend API

## Features

- FastAPI-based REST API
- LSTM neural network for time series forecasting
- Automatic CSV parsing and validation
- Multi-format date support (DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD)
- RMSE calculation on validation set
- Recursive multi-day forecasting

## Project Structure

```
/app
  /models      # Data models (if needed)
  /routes      # API route handlers
  /services    # Business logic (LSTM service)
  /utils       # Utility functions
  main.py      # FastAPI application entry point
```

## Installation

### Local Development

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

### Docker

1. Build the Docker image:
```bash
docker build -t epidemic-forecast-backend .
```

2. Run the container:
```bash
docker run -p 8000:8000 epidemic-forecast-backend
```

## API Endpoints

### POST /api/predict

Predict epidemic spreading counts for a date range.

**Request:**
- `dataset`: CSV file (multipart/form-data)
  - Must contain `date` and `cases` columns
- `start_date`: String in DD-MM-YYYY format
- `end_date`: String in DD-MM-YYYY format

**Response (Success):**
```json
{
  "status": "ok",
  "metrics": {
    "rmse": 12.3,
    "last_trained": "01-12-2025",
    "horizon_days": 14
  },
  "predictions": [
    {"date": "13-12-2025", "predicted_count": 185},
    {"date": "14-12-2025", "predicted_count": 200}
  ],
  "history_sample": [
    {"date": "30-11-2025", "cases": 165}
  ]
}
```

**Response (Error):**
```json
{
  "status": "error",
  "message": "explanation here"
}
```

### GET /

Root endpoint with API information.

### GET /health

Health check endpoint.

## CSV Format

The CSV file must contain:
- A `date` column (or similar: dates, time, timestamp)
- A `cases` column (or similar: case, count, counts, value, values)

Supported date formats in CSV:
- DD-MM-YYYY
- DD/MM/YYYY
- YYYY-MM-DD
- YYYY/MM/DD

## LSTM Model Architecture

- **Window Size**: 7 days
- **Layers**:
  - LSTM(64, return_sequences=True)
  - LSTM(32)
  - Dense(1)
- **Training**: 30 epochs
- **Optimizer**: Adam
- **Loss**: MAE (Mean Absolute Error)
- **Scaling**: MinMaxScaler

## CORS

CORS is enabled for:
- `http://localhost:3000` (React development)
- `https://builder.io`
- `*` (for testing)

## Example Usage

Using curl:
```bash
curl -X POST "http://localhost:8000/api/predict" \
  -F "dataset=@data.csv" \
  -F "start_date=13-12-2025" \
  -F "end_date=26-12-2025"
```

Using Python requests:
```python
import requests

url = "http://localhost:8000/api/predict"
files = {"dataset": open("data.csv", "rb")}
data = {
    "start_date": "13-12-2025",
    "end_date": "26-12-2025"
}
response = requests.post(url, files=files, data=data)
print(response.json())
```


