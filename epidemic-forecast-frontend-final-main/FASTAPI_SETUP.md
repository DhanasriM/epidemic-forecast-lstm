# FastAPI Backend Integration Guide

## CORS Configuration (CRITICAL)

Your FastAPI backend **MUST** enable CORS (Cross-Origin Resource Sharing) to allow requests from the frontend. Without this, the browser will block the requests.

### Add CORS to your FastAPI app

In your `app/main.py` or main FastAPI file, add:

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",      # Frontend dev server
        "http://127.0.0.1:8080",      # Frontend dev server (alternative)
    ],
    allow_credentials=True,
    allow_methods=["*"],
    expose_headers=["*"],
    allow_headers=["*"],
)

# Your routes here...
@app.post("/api/predict")
async def predict(dataset: UploadFile, start_date: str, end_date: str):
    # Your LSTM prediction logic here
    pass
```

### For Production Deployment

When you deploy to production (e.g., Render, Railway), update the `allow_origins` list:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://your-frontend-domain.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    expose_headers=["*"],
    allow_headers=["*"],
)
```

## Expected Request Format

The frontend sends a `multipart/form-data` POST request:

```
POST http://127.0.0.1:8000/api/predict

Fields:
- dataset (file): CSV file containing date and cases columns
- start_date (string): DD-MM-YYYY format
- end_date (string): DD-MM-YYYY format
```

## Expected Response Format

Your endpoint should return JSON in this format:

```json
{
  "status": "ok",
  "metrics": {
    "rmse": 12.3,
    "last_trained": "14-12-2025",
    "horizon_days": 14
  },
  "predictions": [
    {"date": "15-12-2025", "predicted_count": 185},
    {"date": "16-12-2025", "predicted_count": 190},
    ...
  ],
  "history_sample": [
    {"date": "01-12-2025", "cases": 150},
    ...
  ]
}
```

### On Error

```json
{
  "status": "error",
  "message": "Error description here"
}
```

## Frontend Configuration

The frontend automatically uses:

- **Local Development**: `http://127.0.0.1:8000/api/predict`
- **Environment Variable**: Set `VITE_BACKEND_URL` in `.env.local`

### Changing the Backend URL

Edit `.env.local`:

```env
# For local development (default)
VITE_BACKEND_URL=http://127.0.0.1:8000

# For production
# VITE_BACKEND_URL=https://your-backend-api.com
```

## Testing the Connection

1. Start your FastAPI backend:

   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

2. Start the frontend dev server (should already be running on port 8080)

3. Open the frontend and:
   - Log in with any username/password
   - Upload a CSV file with `date` and `cases` columns (format: DD-MM-YYYY)
   - Select a date range
   - Click **Predict**

If you see errors in the browser console about CORS, check your FastAPI CORS configuration.

## CSV Format

Your CSV file should have headers and dates in DD-MM-YYYY format:

```csv
date,cases
01-01-2024,150
02-01-2024,155
03-01-2024,160
...
```

## Troubleshooting

| Error                                           | Cause                       | Solution                             |
| ----------------------------------------------- | --------------------------- | ------------------------------------ |
| "CORS policy: No 'Access-Control-Allow-Origin'" | CORS not enabled in FastAPI | Add the CORS middleware to your app  |
| Connection refused (127.0.0.1:8000)             | Backend not running         | Start FastAPI with `uvicorn` command |
| 422 Unprocessable Entity                        | Request format incorrect    | Check field names match exactly      |
| CSV parsing error                               | Wrong date format           | Use DD-MM-YYYY format in CSV         |
