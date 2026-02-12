import { RequestHandler } from "express";
import { PredictResponse } from "@shared/api";

export const handlePredict: RequestHandler = async (
  req: any,
  res,
) => {
  try {
    // Get dates from body or query
    const start_date = req.body.start_date || req.query.start_date;
    const end_date = req.body.end_date || req.query.end_date;

    // Validate dates are provided
    if (!start_date || !end_date) {
      const response: PredictResponse = {
        status: "error",
        message: "start_date and end_date are required (DD-MM-YYYY format)",
      };
      return res.status(400).json(response);
    }

    // Validate file was uploaded
    if (!req.file) {
      const response: PredictResponse = {
        status: "error",
        message: "CSV file is required",
      };
      return res.status(400).json(response);
    }

    // Parse CSV content (basic parsing - in production, use a library like csv-parser)
    const fileContent = req.file.buffer.toString("utf-8");
    const lines = fileContent.trim().split("\n");

    if (lines.length < 2) {
      const response: PredictResponse = {
        status: "error",
        message: "CSV file must have at least a header and one data row",
      };
      return res.status(400).json(response);
    }

    // Extract header
    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const dateIndex = headers.indexOf("date");
    const casesIndex = headers.indexOf("cases");

    if (dateIndex === -1 || casesIndex === -1) {
      const response: PredictResponse = {
        status: "error",
        message: "CSV must have 'date' and 'cases' columns",
      };
      return res.status(400).json(response);
    }

    // Parse historical data
    const history_sample = [];
    for (let i = 1; i < Math.min(lines.length, 100); i++) {
      const parts = lines[i].split(",");
      if (parts.length > Math.max(dateIndex, casesIndex)) {
        const date = parts[dateIndex].trim();
        const cases = parseInt(parts[casesIndex].trim(), 10);
        if (!isNaN(cases)) {
          history_sample.push({ date, cases });
        }
      }
    }

    // Generate mock predictions for the date range
    const startDate = parseDate(start_date);
    const endDate = parseDate(end_date);

    if (!startDate || !endDate || startDate > endDate) {
      const response: PredictResponse = {
        status: "error",
        message:
          "Invalid date range. Ensure dates are in DD-MM-YYYY format and start_date <= end_date",
      };
      return res.status(400).json(response);
    }

    const predictions = [];
    let currentDate = new Date(startDate);
    let lastValue = history_sample.length > 0 ? history_sample[history_sample.length - 1].cases : 150;

    while (currentDate <= endDate) {
      // Simple trend with random noise for demo
      lastValue = Math.max(
        50,
        lastValue + (Math.random() - 0.48) * 20,
      );
      predictions.push({
        date: formatDate(currentDate),
        predicted_count: Math.round(lastValue),
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    const response: PredictResponse = {
      status: "ok",
      metrics: {
        rmse: Math.random() * 20 + 8,
        last_trained: formatDate(new Date()),
        horizon_days: predictions.length,
      },
      predictions,
      history_sample: history_sample.slice(-30), // Last 30 points for chart
    };

    res.json(response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    const response: PredictResponse = {
      status: "error",
      message,
    };
    res.status(500).json(response);
  }
};

function parseDate(dateStr: string): Date | null {
  // Expected format: DD-MM-YYYY
  const parts = dateStr.split("-");
  if (parts.length !== 3) return null;
  const [day, month, year] = parts;
  const date = new Date(
    parseInt(year, 10),
    parseInt(month, 10) - 1,
    parseInt(day, 10),
  );
  return isNaN(date.getTime()) ? null : date;
}

function formatDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}
