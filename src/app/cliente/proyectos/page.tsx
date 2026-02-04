"use client"

import { useState, useEffect } from "react"
import { FolderKanban, Search, Award } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"

interface Project {
  id: string
  name: string
  description: string | null
  type: string
  status: string
  budget: number | null
  paidSum: number
  startDate: string | null
  endDate: string | null
}

export default function ClienteProyectosPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetch("/api/proyectos?limit=100")
        const data = await res.json()
        setProjects(data.data || [])
      } catch { /* ignore */ }
      setLoading(false)
    }
    fetchProjects()
  }, [])

  const filtered = projects.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))

  const statusColor = (s: string) => {
    const map: Record<string, string> = { ENVIADO: "secondary", EN_PROCESO: "default", CONCLUIDO: "success" }
    return map[s] || "secondary"
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-48" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Mis Proyectos</h1>
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar proyecto..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map(p => (
            <Card key={p.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <FolderKanban className="h-5 w-5 text-primary" />
                    <CardTitle className="text-lg">{p.name}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    {p.status === "CONCLUIDO" && (
                      <Badge variant="success" className="gap-1">
                        <Award className="h-3 w-3" /> Certificado disponible
                      </Badge>
                    )}
                    <Badge variant={statusColor(p.status) as "default" | "secondary" | "destructive" | "outline" | "success"}>
                      {p.status.replace(/_/g, " ")}
                    </Badge>
                  </div>
                </div>
                <CardDescription>{p.type.replace(/_/g, " ")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {p.description && <p className="text-sm text-muted-foreground">{p.description}</p>}
                {p.budget ? (
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Progreso de pago</span>
                      <span className="text-muted-foreground">S/. {p.paidSum.toLocaleString()} / S/. {p.budget.toLocaleString()}</span>
                    </div>
                    <Progress value={p.paidSum} max={p.budget} showLabel />
                  </div>
                ) : (
                  p.budget !== null && <p className="text-sm font-medium">Presupuesto: S/. {p.budget}</p>
                )}
                {(p.startDate || p.endDate) && (
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{p.startDate ? `Inicio: ${new Date(p.startDate).toLocaleDateString()}` : ""}</span>
                    <span>{p.endDate ? `Fin: ${new Date(p.endDate).toLocaleDateString()}` : ""}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="py-12 text-center text-muted-foreground">No tienes proyectos asignados</CardContent></Card>
      )}
    </div>
  )
}
