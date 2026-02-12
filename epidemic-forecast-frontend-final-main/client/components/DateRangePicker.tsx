import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onDateChange: (start: string, end: string) => void;
  startDateId?: string;
  endDateId?: string;
}

export function DateRangePicker({
  startDate,
  endDate,
  onDateChange,
  startDateId = "startDate",
  endDateId = "endDate",
}: DateRangePickerProps) {
  const handleStartChange = (value: string) => {
    onDateChange(value, endDate);
  };

  const handleEndChange = (value: string) => {
    onDateChange(startDate, value);
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <Label htmlFor={startDateId} className="mb-2 block">
          Start Date
        </Label>
        <Input
          id={startDateId}
          type="text"
          placeholder="DD-MM-YYYY"
          value={startDate}
          onChange={(e) => handleStartChange(e.target.value)}
          aria-label="Start date for forecast"
          aria-required="true"
        />
        <p className="mt-1 text-xs text-slate-500">Format: DD-MM-YYYY</p>
      </div>

      <div>
        <Label htmlFor={endDateId} className="mb-2 block">
          End Date
        </Label>
        <Input
          id={endDateId}
          type="text"
          placeholder="DD-MM-YYYY"
          value={endDate}
          onChange={(e) => handleEndChange(e.target.value)}
          aria-label="End date for forecast"
          aria-required="true"
        />
        <p className="mt-1 text-xs text-slate-500">Format: DD-MM-YYYY</p>
      </div>
    </div>
  );
}
