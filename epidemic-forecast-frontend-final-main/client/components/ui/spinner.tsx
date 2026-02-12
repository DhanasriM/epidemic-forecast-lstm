import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SpinnerProps extends React.HTMLAttributes<SVGElement> {}

const Spinner = React.forwardRef<SVGElement, SpinnerProps>(
  ({ className, ...props }, ref) => (
    <Loader2
      ref={ref as React.Ref<SVGSVGElement>}
      className={cn("h-4 w-4 animate-spin", className)}
      {...props}
    />
  ),
);

Spinner.displayName = "Spinner";

export { Spinner };
