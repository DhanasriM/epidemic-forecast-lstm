"""Main FastAPI application."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import predict

app = FastAPI(
    title="Epidemic Forecast API",
    description="Real-Time Epidemic Outbreak Forecasting Using LSTM Time Series Analysis",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(predict.router, prefix="/api", tags=["predictions"])


@app.get("/")
async def root():
    return {
        "message": "Epidemic Forecast API",
        "version": "1.0.0",
        "endpoints": {
            "predict": "/api/predict"
        }
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
