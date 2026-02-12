/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

export interface PredictionMetrics {
  rmse: number;
  last_trained: string; // DD-MM-YYYY format
  horizon_days: number;
}

export interface PredictionPoint {
  date: string; // DD-MM-YYYY format
  predicted_count: number;
}

export interface HistoryPoint {
  date: string; // DD-MM-YYYY format
  cases: number;
}

export interface PredictResponse {
  status: "ok" | "error";
  message?: string;
  metrics?: PredictionMetrics;
  predictions?: PredictionPoint[];
  history_sample?: HistoryPoint[];
}
