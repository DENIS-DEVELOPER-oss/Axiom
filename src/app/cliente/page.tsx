"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { FolderKanban, BookOpen, TrendingUp } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { StatsCard } from "@/components/dashboard/stats-card"

interface DashboardData {
  proyectos: number
  cursosCount: number
  projects: Array<{ id: string; name: string; status: string; type: string; budget: number | null }>
}

export default function ClienteDashboard() {
  const { data: session } = useSession()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await fetch("/api/dashboard/cliente")
        const json = await res.json()
        setData(json)
      } catch { /* ignore */ }
      setLoading(false)
    }
    fetchDashboard()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Bienvenido, {session?.user?.name || "Cliente"}</h1>
        <p className="text-muted-foreground mt-1">Resumen de tus proyectos y actividades</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatsCard title="Mis Proyectos" value={data?.proyectos || 0} icon={FolderKanban} />
        <StatsCard title="Cursos Inscritos" value={data?.cursosCount || 0} icon={BookOpen} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Mis Proyectos</CardTitle>
          <CardDescription>Estado actual de tus proyectos</CardDescription>
        </CardHeader>
        <CardContent>
          {data?.projects && data.projects.length > 0 ? (
            <div className="space-y-4">
              {data.projects.map(p => (
                <div key={p.id} className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="space-y-1">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-sm text-muted-foreground">{p.type.replace("_", " ")}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    {p.budget && <span className="text-sm text-muted-foreground">S/. {p.budget}</span>}
                    <Badge variant={p.status === "COMPLETADO" ? "default" : p.status === "CANCELADO" ? "destructive" : "secondary"}>
                      {p.status.replace("_", " ")}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">No tienes proyectos activos</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
