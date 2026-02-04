"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FolderOpen, CheckSquare, FileText, Clock, AlertCircle } from "lucide-react"

interface DashboardStats {
  misProyectos: number
  tareasPendientes: number
  documentos: number
}

interface Tarea {
  id: string
  titulo: string
  proyecto: string
  estado: string
  prioridad: string
  fechaLimite: string
}

export default function AsesorDashboard() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [tareasRecientes, setTareasRecientes] = useState<Tarea[]>([])
  const [proximosVencimientos, setProximosVencimientos] = useState<Tarea[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const res = await fetch("/api/dashboard/asesor")
        if (res.ok) {
          const data = await res.json()
          setStats(data.stats)
          setTareasRecientes(data.tareasRecientes || [])
          setProximosVencimientos(data.proximosVencimientos || [])
        }
      } catch (error) {
        console.error("Error al cargar el dashboard:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Cargando dashboard...</p>
      </div>
    )
  }

  const statCards = [
    {
      title: "Mis Proyectos",
      value: stats?.misProyectos ?? 0,
      icon: FolderOpen,
      description: "Proyectos activos asignados",
    },
    {
      title: "Tareas Pendientes",
      value: stats?.tareasPendientes ?? 0,
      icon: CheckSquare,
      description: "Tareas por completar",
    },
    {
      title: "Documentos",
      value: stats?.documentos ?? 0,
      icon: FileText,
      description: "Documentos gestionados",
    },
  ]

  const prioridadColor = (prioridad: string) => {
    switch (prioridad) {
      case "ALTA":
        return "destructive"
      case "MEDIA":
        return "default"
      case "BAJA":
        return "secondary"
      default:
        return "outline"
    }
  }

  const estadoColor = (estado: string) => {
    switch (estado) {
      case "COMPLETADA":
        return "default"
      case "EN_PROGRESO":
        return "secondary"
      case "PENDIENTE":
        return "outline"
      default:
        return "outline"
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Bienvenido, {session?.user?.name || "Asesor"}
        </h1>
        <p className="text-muted-foreground">
          Resumen de tu actividad y tareas pendientes.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {statCards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5" />
              Tareas Recientes
            </CardTitle>
            <CardDescription>Tus ultimas tareas asignadas</CardDescription>
          </CardHeader>
          <CardContent>
            {tareasRecientes.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay tareas recientes.</p>
            ) : (
              <div className="space-y-3">
                {tareasRecientes.map((tarea) => (
                  <div
                    key={tarea.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{tarea.titulo}</p>
                      <p className="text-xs text-muted-foreground">{tarea.proyecto}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={prioridadColor(tarea.prioridad)}>
                        {tarea.prioridad}
                      </Badge>
                      <Badge variant={estadoColor(tarea.estado)}>
                        {tarea.estado.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Proximos Vencimientos
            </CardTitle>
            <CardDescription>Tareas con fecha limite cercana</CardDescription>
          </CardHeader>
          <CardContent>
            {proximosVencimientos.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay vencimientos proximos.</p>
            ) : (
              <div className="space-y-3">
                {proximosVencimientos.map((tarea) => (
                  <div
                    key={tarea.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{tarea.titulo}</p>
                      <p className="text-xs text-muted-foreground">{tarea.proyecto}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-orange-500" />
                      <span className="text-sm text-muted-foreground">
                        {new Date(tarea.fechaLimite).toLocaleDateString("es-MX")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
