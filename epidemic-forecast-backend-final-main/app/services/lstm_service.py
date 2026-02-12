"""BiLSTM model service for epidemic forecasting."""
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from sklearn.preprocessing import MinMaxScaler
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout, Bidirectional
from tensorflow.keras.optimizers import Adam
from typing import List, Dict, Tuple
from app.utils.date_utils import format_date


class LSTMForecastService:
    """Service for BiLSTM-based epidemic forecasting."""
    
    def __init__(self, window_size: int = 7):
        self.window_size = window_size
        self.scaler = MinMaxScaler()
        self.model = None
        
    def create_sequences(self, data: np.ndarray, window_size: int) -> Tuple[np.ndarray, np.ndarray]:
        X, y = [], []
        for i in range(len(data) - window_size):
            X.append(data[i:i + window_size])
            y.append(data[i + window_size])
        return np.array(X), np.array(y)
    
    def build_model(self, input_shape: Tuple[int, int]) -> Sequential:
        model = Sequential()

        # First BiLSTM Layer
        model.add(
            Bidirectional(
                LSTM(64, return_sequences=True),
                input_shape=input_shape
            )
        )
        model.add(Dropout(0.2))

        # Second BiLSTM Layer
        model.add(
            Bidirectional(
                LSTM(32)
            )
        )
        model.add(Dropout(0.2))

        # Output Layer
        model.add(Dense(1))

        model.compile(
            optimizer=Adam(learning_rate=0.001),
            loss='mae',
            metrics=['mae']
        )

        return model
    
    def train_model(self, df: pd.DataFrame) -> Dict[str, float]:
        cases = df['cases'].values.reshape(-1, 1)
        cases_scaled = self.scaler.fit_transform(cases)

        X, y = self.create_sequences(cases_scaled.flatten(), self.window_size)
        X = X.reshape((X.shape[0], X.shape[1], 1))

        split_idx = int(len(X) * 0.8)
        X_train, X_val = X[:split_idx], X[split_idx:]
        y_train, y_val = y[:split_idx], y[split_idx:]

        self.model = self.build_model((self.window_size, 1))

        self.model.fit(
            X_train, y_train,
            validation_data=(X_val, y_val),
            epochs=40,
            batch_size=16,
            verbose=0
        )

        y_pred_val = self.model.predict(X_val, verbose=0)
        y_pred_val_original = self.scaler.inverse_transform(y_pred_val)
        y_val_original = self.scaler.inverse_transform(y_val.reshape(-1, 1))

        rmse = np.sqrt(np.mean((y_pred_val_original - y_val_original) ** 2))

        return {
            'rmse': float(rmse),
            'last_trained': format_date(datetime.now())
        }
    
    def predict_future(
        self, 
        df: pd.DataFrame, 
        start_date: datetime, 
        end_date: datetime
    ) -> List[Dict[str, any]]:

        if self.model is None:
            raise ValueError("Model must be trained before prediction")

        cases = df['cases'].values.reshape(-1, 1)
        cases_scaled = self.scaler.transform(cases)

        current_sequence = cases_scaled[-self.window_size:].flatten()

        current_date = start_date
        predictions = []

        while current_date <= end_date:

            X_input = current_sequence.reshape((1, self.window_size, 1))
            pred_scaled = self.model.predict(X_input, verbose=0)

            pred_value = self.scaler.inverse_transform(pred_scaled)[0][0]
            pred_count = max(0, int(round(pred_value)))

            predictions.append({
                'date': format_date(current_date),
                'predicted_count': pred_count
            })

            current_sequence = np.append(current_sequence[1:], pred_scaled[0][0])
            current_date += timedelta(days=1)

        return predictions
    
    def get_history_sample(self, df: pd.DataFrame, sample_size: int = 5) -> List[Dict[str, any]]:
        sample_df = df.tail(sample_size)
        return [
            {
                'date': format_date(row['date']),
                'cases': int(row['cases'])
            }
            for _, row in sample_df.iterrows()
        ]
