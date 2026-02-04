"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import {
  Users,
  FolderKanban,
  CreditCard,
  BookOpen,
  ListTodo,
  Clock,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { StatsCard } from "@/components/dashboard/stats-card"

interface DashboardData {
  stats: {
    usuarios: number
    proyectos: number
    cursos: number
    ingresos: number
  }
  recentTasks: Array<{
    id: string
    title: string
    status: string
    priority: string
    project?: { title: string }
  }>
  recentPayments: Array<{
    id: string
    amount: number
    status: string
    description: string
    createdAt: string
  }>
}

export default function AdminDashboard() {
  const { data: session } = useSession()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await fetch("/api/dashboard/admin")
        const json = await res.json()
        setData(json)
      } catch {
        /* ignore */
      }
      setLoading(false)
    }
    fetchDashboard()
  }, [])

  if (loading) {
    return (
      <div className="space-y-8 p-6 md:p-8">
        <div className="space-y-1">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-5 w-64" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[120px] rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Skeleton className="h-[320px] rounded-xl" />
          <Skeleton className="h-[320px] rounded-xl" />
        </div>
      </div>
    )
  }

  const statusColor = (s: string) => {
    const map: Record<string, string> = {
      PENDIENTE: "secondary",
      EN_PROGRESO: "default",
      COMPLETADA: "outline",
      CANCELADA: "destructive",
      PAGADO: "default",
      PENDIENTE_PAGO: "secondary",
      ENVIADO: "secondary",
      EN_PROCESO: "default",
      CONCLUIDO: "success",
    }
    return map[s] || "secondary"
  }

  const priorityColor = (p: string) => {
    switch (p) {
      case "ALTA":
        return "text-red-500"
      case "MEDIA":
        return "text-amber-500"
      case "BAJA":
        return "text-blue-500"
      default:
        return "text-muted-foreground"
    }
  }

  return (
    <div className="space-y-8 p-6 md:p-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-1.5">
          Bienvenido, {session?.user?.name || "Admin"}. Aqui tienes un resumen
          general.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard
          title="Usuarios"
          value={data?.stats?.usuarios || 0}
          icon={Users}
          accent="teal"
        />
        <StatsCard
          title="Proyectos"
          value={data?.stats?.proyectos || 0}
          icon={FolderKanban}
          accent="violet"
        />
        <StatsCard
          title="Cursos"
          value={data?.stats?.cursos || 0}
          icon={BookOpen}
          accent="amber"
        />
        <StatsCard
          title="Ingresos"
          value={`S/. ${(data?.stats?.ingresos || 0).toLocaleString()}`}
          icon={CreditCard}
          accent="teal"
        />
      </div>

      {/* Content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Tasks */}
        <Card className="border-border/50">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
                    <ListTodo className="h-4 w-4 text-violet-600" />
                  </div>
                  Tareas Recientes
                </CardTitle>
                <CardDescription className="mt-1.5">
                  Ultimas tareas registradas en el sistema
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {data?.recentTasks && data.recentTasks.length > 0 ? (
              <div className="space-y-2">
                {data.recentTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-3.5 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors group"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${priorityColor(t.priority).replace("text-", "bg-")}`}
                        />
                        <p className="text-sm font-medium truncate">
                          {t.title}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground pl-3.5">
                        {t.project?.title || "Sin proyecto"}
                      </p>
                    </div>
                    <Badge
                      variant={
                        statusColor(t.status) as
                          | "default"
                          | "secondary"
                          | "destructive"
                          | "outline"
                      }
                      className="shrink-0 ml-3"
                    >
                      {t.status.replace("_", " ")}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <ListTodo className="h-8 w-8 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No hay tareas recientes</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Payments */}
        <Card className="border-border/50">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-base font-semibold">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                    <CreditCard className="h-4 w-4 text-amber-600" />
                  </div>
                  Pagos Recientes
                </CardTitle>
                <CardDescription className="mt-1.5">
                  Ultimos pagos registrados
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {data?.recentPayments && data.recentPayments.length > 0 ? (
              <div className="space-y-2">
                {data.recentPayments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3.5 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors group"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <p className="text-sm font-semibold font-display">
                        S/. {p.amount.toLocaleString()}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {p.description || "Sin descripcion"}
                        </span>
                      </div>
                    </div>
                    <Badge
                      variant={
                        statusColor(p.status) as
                          | "default"
                          | "secondary"
                          | "destructive"
                          | "outline"
                      }
                      className="shrink-0 ml-3"
                    >
                      {p.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <CreditCard className="h-8 w-8 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No hay pagos recientes</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
