import * as React from "react"
import { cn } from "@/lib/utils"

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number
  max?: number
  showLabel?: boolean
}

function Progress({ value, max = 100, showLabel = false, className, ...props }: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  const barColor =
    percentage >= 100
      ? "bg-emerald-500"
      : percentage >= 60
        ? "bg-teal-500"
        : percentage >= 30
          ? "bg-amber-500"
          : "bg-red-500"

  return (
    <div className={cn("flex items-center gap-2", className)} {...props}>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn("h-full rounded-full transition-all duration-500", barColor)}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  )
}

export { Progress }
