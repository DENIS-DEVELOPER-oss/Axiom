import { type LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface StatsCardProps {
  title: string
  value: number | string
  icon: LucideIcon
  description?: string
  trend?: string
  accent?: "teal" | "amber" | "blue" | "violet" | "emerald"
}

const accentStyles = {
  teal: "bg-teal-500/10 text-teal-600 border-teal-500/20",
  amber: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  blue: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  violet: "bg-violet-500/10 text-violet-600 border-violet-500/20",
  emerald: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  accent = "teal",
}: StatsCardProps) {
  return (
    <Card className="card-elevated border-border/50 bg-card group">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground tracking-wide">
              {title}
            </p>
            <p className="text-3xl font-display font-bold tracking-tight text-foreground">
              {value}
            </p>
            {description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
            {trend && (
              <p className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  className="shrink-0"
                >
                  <path
                    d="M6 2.5L9.5 6H7.5V9.5H4.5V6H2.5L6 2.5Z"
                    fill="currentColor"
                  />
                </svg>
                {trend}
              </p>
            )}
          </div>
          <div
            className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 transition-transform duration-300 group-hover:scale-105",
              accentStyles[accent]
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
