import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { FileUploadField } from "@/components/FileUploadField";
import { DateRangePicker } from "@/components/DateRangePicker";
import { TimeSeriesChart } from "@/components/TimeSeriesChart";
import { MetricsPanel } from "@/components/MetricsPanel";
import { ForecastTable } from "@/components/ForecastTable";
import { PredictResponse } from "@shared/api";
import { AlertCircle } from "lucide-react";

export default function Index() {
  // Login state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Upload & prediction state
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<string[][]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dateError, setDateError] = useState("");

  const [location, setLocation] = useState("");
  const [diseaseName, setDiseaseName] = useState("");

  // Prediction results
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<PredictResponse | null>(null);
  const [predictError, setPredictError] = useState("");
  const [activeView, setActiveView] = useState<"graph" | "table">("graph");


  // Handle login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (!username.trim()) {
      setLoginError("Username is required");
      return;
    }
    if (!password.trim()) {
      setLoginError("Password is required");
      return;
    }

    // Simple validation (in production, call a real auth API)
    setIsLoggedIn(true);
    setUsername("");
    setPassword("");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCsvFile(null);
    setCsvPreview([]);
    setStartDate("");
    setEndDate("");
    setResults(null);
    setPredictError("");
    setDateError("");
  };

  // Handle file upload
  const handleFileSelect = (file: File | null) => {
    setCsvFile(file);
    setPredictError("");

    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        const lines = content.split("\n").filter((line) => line.trim());
        const preview = lines.slice(0, 5).map((line) => line.split(","));
        setCsvPreview(preview);
      };
      reader.readAsText(file);
    } else {
      setCsvPreview([]);
    }
  };

  // Helper function to parse DD-MM-YYYY date string
  const parseDate = (dateStr: string): Date | null => {
    const parts = dateStr.split("-");
    if (parts.length !== 3) return null;
    const [day, month, year] = parts;
    const date = new Date(
      parseInt(year, 10),
      parseInt(month, 10) - 1,
      parseInt(day, 10),
    );
    return isNaN(date.getTime()) ? null : date;
  };

  // Handle date range change
  const handleDateChange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
    setDateError("");

    if (start && end) {
      const startDateObj = parseDate(start);
      const endDateObj = parseDate(end);
      if (startDateObj && endDateObj && startDateObj > endDateObj) {
        setDateError("Start date must be before or equal to end date");
      }
    }
  };

  // Validate date format DD-MM-YYYY
  const isValidDateFormat = (date: string): boolean => {
    return /^\d{2}-\d{2}-\d{4}$/.test(date);
  };

  // Handle predict
  const handlePredict = async () => {
    setPredictError("");

    if (!csvFile) {
      setPredictError("Please upload a CSV file first");
      return;
    }

    if (!startDate || !endDate) {
      setPredictError("Please select both start and end dates");
      return;
    }

    if (!isValidDateFormat(startDate) || !isValidDateFormat(endDate)) {
      setPredictError("Date format must be DD-MM-YYYY");
      return;
    }

    const startDateObj = parseDate(startDate);
    const endDateObj = parseDate(endDate);
    if (startDateObj && endDateObj && startDateObj > endDateObj) {
      setPredictError("Start date must be before or equal to end date");
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("dataset", csvFile);
      formData.append("start_date", startDate);
      formData.append("end_date", endDate);
      formData.append("location", location);
      formData.append("disease_name", diseaseName);

      
      // Get the backend URL from environment or use default for local development
      const backendUrl =
        import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000";

      const response = await fetch(`${backendUrl}/api/predict`, {
        method: "POST",
        body: formData,
      });

      const data: PredictResponse = await response.json();

      if (data.status === "error") {
        setPredictError(data.message || "An error occurred");
        setResults(null);
      } else {
        setResults(data);
        setPredictError("");
      }
    } catch (error) {
      setPredictError(
        error instanceof Error ? error.message : "Failed to get predictions",
      );
      setResults(null);
    } finally {
      setIsLoading(false);
    }
  };

  const isDataValid =
  csvFile &&
  startDate &&
  endDate &&
  location &&
  diseaseName &&
  startDate <= endDate;


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-slate-900">
            Epidemic Forecasting - LSTM
          </h1>
          <p className="mt-2 text-lg text-slate-600">
            Upload time-series data and get forecasts for a selected date range.
          </p>
        </div>

        {/* Login Card */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Authentication</CardTitle>
            {isLoggedIn && (
              <CardDescription className="text-green-600">
                ✓ You are logged in
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {!isLoggedIn ? (
              <form onSubmit={handleLogin} className="space-y-4">
                {loginError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{loginError}</AlertDescription>
                  </Alert>
                )}

                <div>
                  <Label htmlFor="login">Username</Label>
                  <Input
                    id="login"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setLoginError("");
                    }}
                    aria-required="true"
                    aria-describedby={loginError ? "login-error" : undefined}
                  />
                </div>

                <div>
                  <Label htmlFor="login-password">Password</Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setLoginError("");
                    }}
                    aria-required="true"
                    aria-describedby={loginError ? "login-error" : undefined}
                  />
                </div>

                <Button type="submit" className="w-full">
                  Login
                </Button>
              </form>
            ) : (
              <Button
                onClick={handleLogout}
                variant="outline"
                className="w-full"
              >
                Logout
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Data Upload & Controls Card */}
        {isLoggedIn && (
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Data Upload & Forecast Settings</CardTitle>
              <CardDescription>
                Upload your time-series CSV and select a date range for
                predictions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* File Upload */}
              <div>
                <Label className="mb-2 block">Upload Dataset (CSV)</Label>
                <FileUploadField
                  onFileSelect={handleFileSelect}
                  accept=".csv"
                  hint="CSV with headers: date (dd/mm/yyyy), cases (numeric)"
                />

                {csvFile && (
                  <div className="mt-3">
                    <p className="text-sm font-medium text-slate-700">
                      File: {csvFile.name}
                    </p>

                    {csvFile && (
  <div className="mt-3 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3">
    <span className="text-green-600 text-xl"></span>
    <div>
      <p className="text-sm font-semibold text-green-700">
        ✓ Dataset uploaded successfully
      </p>
      <p className="text-xs text-green-600">
        {csvFile.name}
      </p>
    </div>
  </div>
)}

                  </div>
                )}
              </div>

              {/* Date Pickers */}
              <div>
                <Label className="mb-3 block">Select Date Range</Label>
                <DateRangePicker
                  startDate={startDate}
                  endDate={endDate}
                  onDateChange={handleDateChange}
                  startDateId="startDate"
                  endDateId="endDate"
                />

                {dateError && (
                  <Alert variant="destructive" className="mt-3">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{dateError}</AlertDescription>
                  </Alert>
                )}
              </div>

              {/* Location Input */}
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                type="text"
                placeholder="Enter location (e.g., Delhi,IN)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            {/* Disease Name Input */}
            <div>
              <Label htmlFor="disease">Disease Name</Label>
              <Input
                id="disease"
                type="text"
                placeholder="Enter disease (e.g., dengue)"
                value={diseaseName}
                onChange={(e) => setDiseaseName(e.target.value)}
              />
            </div>


              {/* Predict Error Alert */}
              {predictError && !isLoading && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{predictError}</AlertDescription>
                </Alert>
              )}

              {/* Predict Button */}
              <div>
                <Button
                  id="predictBtn"
                  onClick={handlePredict}
                  disabled={!isDataValid || isLoading}
                  size="lg"
                  className="w-full"
                >
                  {isLoading ? (
                    <>
                      <Spinner className="mr-2 h-4 w-4" />
                      Analyzing data and running LSTM model...
                    </>
                  ) : (
                    "Predict"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Section */}
        {isLoggedIn && results && results.status === "ok" && (
          <>
          {/* View Switch Buttons */}
<div className="flex justify-center gap-4 mb-6">
  <Button
    variant={activeView === "graph" ? "default" : "outline"}
    onClick={() => setActiveView("graph")}
  >
    Graph View
  </Button>

  <Button
    variant={activeView === "table" ? "default" : "outline"}
    onClick={() => setActiveView("table")}
  >
    Table View
  </Button>
</div>

            {/* GRAPH PAGE */}
{activeView === "graph" && (
  <>
    {results.predictions && (
  <MetricsPanel
    predictions={results.predictions}
    horizonDays={results.predictions.length}
  />
)}


    {results.history_sample && results.predictions && (
      <TimeSeriesChart
        history={results.history_sample}
        predictions={results.predictions}
      />
    )}
  </>
)}

{/* TABLE PAGE */}
{activeView === "table" && results.predictions && (
  <ForecastTable
    predictions={results.predictions}
    fileName={csvFile?.name}
  />
)}


          
          </>
        )}

        {/* Empty State for Logged In Users */}
        {isLoggedIn && !results && !isLoading && (
          <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="text-slate-600">
              Upload a CSV file and select dates to get started with forecasting
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
