import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PredictionPoint } from "@shared/api";
import { Download } from "lucide-react";

interface ForecastTableProps {
  predictions: PredictionPoint[];
  fileName?: string;
}

const ITEMS_PER_PAGE = 10;

export function ForecastTable({ predictions, fileName }: ForecastTableProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(predictions.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentData = predictions.slice(startIndex, endIndex);

  // Handle CSV download
  const handleDownloadCSV = () => {
    const headers = ["Date", "Predicted Count"];
    const rows = predictions.map((p) => [p.date, p.predicted_count.toString()]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `forecast_${new Date().getTime()}.csv`,
    );
    link.style.visibility = "hidden";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="flex flex-col items-start justify-between sm:flex-row sm:items-center">
        <div>
          <CardTitle>Forecast Results</CardTitle>
          <CardDescription>
            {predictions.length} predicted dates
          </CardDescription>
        </div>
        <Button
          onClick={handleDownloadCSV}
          variant="outline"
          size="sm"
          className="mt-4 sm:mt-0"
          id="downloadCsvBtn"
        >
          <Download className="mr-2 h-4 w-4" />
          Download CSV
        </Button>
      </CardHeader>
      <CardContent>
        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table id="predTable" className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="border-b border-slate-200 px-4 py-3 text-left font-semibold text-slate-700">
                  Date
                </th>
                <th className="border-b border-slate-200 px-4 py-3 text-right font-semibold text-slate-700">
                  Predicted Count
                </th>
              </tr>
            </thead>
            <tbody>
              {currentData.map((prediction, index) => (
                <tr
                  key={index}
                  className="border-b border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-4 py-3 text-slate-900">{prediction.date}</td>
                  <td className="px-4 py-3 text-right font-medium text-slate-900">
                    {prediction.predicted_count}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Showing {startIndex + 1} to {Math.min(endIndex, predictions.length)}{" "}
              of {predictions.length} results
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`h-8 w-8 rounded text-sm font-medium transition-colors ${
                        page === currentPage
                          ? "bg-blue-600 text-white"
                          : "border border-slate-200 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
