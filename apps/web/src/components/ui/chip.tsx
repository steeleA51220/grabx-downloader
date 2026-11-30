import * as React from "react";
import { cn } from "@/lib/utils";

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  tooltip?: string;
  badge?: string;
}

export function Chip({
  children,
  active,
  disabled,
  tooltip,
  badge,
  className,
  ...props
}: ChipProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      title={tooltip}
      className={cn(
        "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 select-none whitespace-nowrap",
        active
          ? "bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-500"
          : "bg-secondary/70 hover:bg-secondary text-secondary-foreground border border-border/60",
        disabled &&
          "opacity-40 cursor-not-allowed hover:bg-secondary/70 shadow-none border-dashed border-border/80",
        className
      )}
      {...props}
    >
      <span>{children}</span>
      {badge && (
        <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-muted text-muted-foreground uppercase font-semibold">
          {badge}
        </span>
      )}
    </button>
  );
}
