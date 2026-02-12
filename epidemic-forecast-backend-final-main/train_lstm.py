import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler
from sklearn.metrics import mean_squared_error
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout, Input
from tensorflow.keras.callbacks import EarlyStopping
import math

print("TRAINING SCRIPT STARTED")

# -----------------------------
# Load dataset
# -----------------------------
df = pd.read_csv("Covid-Afganisthan.csv")

print("CSV LOADED")
print(df.head())
print("Total rows:", len(df))
print("Columns:", df.columns)

# Standardize column names
df.columns = ["date", "cases"]

# Use only cases column
data = df["cases"].values.reshape(-1, 1)

# -----------------------------
# Scaling
# -----------------------------
scaler = MinMaxScaler(feature_range=(0, 1))
data_scaled = scaler.fit_transform(data)

# -----------------------------
# Create sequences
# -----------------------------
WINDOW_SIZE = 7   # ✅ BEST for small dataset

X, y = [], []
for i in range(len(data_scaled) - WINDOW_SIZE):
    X.append(data_scaled[i:i + WINDOW_SIZE])
    y.append(data_scaled[i + WINDOW_SIZE])

X = np.array(X)
y = np.array(y)

print("Training samples:", X.shape)

# -----------------------------
# Train-test split
# -----------------------------
train_size = int(len(X) * 0.8)
X_train, X_test = X[:train_size], X[train_size:]
y_train, y_test = y[:train_size], y[train_size:]

# -----------------------------
# Improved LSTM model
# -----------------------------
model = Sequential()
model.add(Input(shape=(WINDOW_SIZE, 1)))
model.add(LSTM(32))
model.add(Dropout(0.3))
model.add(Dense(1))

model.compile(optimizer="adam", loss="mse")

# -----------------------------
# Early stopping
# -----------------------------
early_stop = EarlyStopping(
    monitor="val_loss",
    patience=5,
    restore_best_weights=True
)

# -----------------------------
# Training
# -----------------------------
history = model.fit(
    X_train,
    y_train,
    validation_split=0.2,
    epochs=100,
    batch_size=4,
    callbacks=[early_stop],
    verbose=1
)

# -----------------------------
# Evaluation
# -----------------------------
predictions = model.predict(X_test)
predictions = scaler.inverse_transform(predictions)
y_test_actual = scaler.inverse_transform(y_test.reshape(-1, 1))

rmse = math.sqrt(mean_squared_error(y_test_actual, predictions))
print("FINAL RMSE:", rmse)

# -----------------------------
# Save model
# -----------------------------
model.save("lstm_model.h5")
print("Model saved as lstm_model.h5")
