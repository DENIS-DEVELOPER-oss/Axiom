"use client"

import { useState, useEffect } from "react"
import { BookOpen, Clock, DollarSign, GraduationCap, Layers } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"

interface Curso {
  id: string
  title: string
  description: string | null
  category: string | null
  duration: string | null
  price: number | null
  status: string
  level: string | null
  createdAt: string
  totalLecciones?: number
  totalDuration?: number
}

const levelLabels: Record<string, string> = {
  PRINCIPIANTE: "Principiante",
  INTERMEDIO: "Intermedio",
  AVANZADO: "Avanzado",
  TODOS: "Todos los niveles",
}

const levelColors: Record<string, string> = {
  PRINCIPIANTE: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  INTERMEDIO: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  AVANZADO: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  TODOS: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
}

export default function ClienteCursosPage() {
  const [cursos, setCursos] = useState<Curso[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCursos = async () => {
      try {
        const res = await fetch("/api/cursos")
        const data = await res.json()
        setCursos(data.data || [])
      } catch { /* ignore */ }
      setLoading(false)
    }
    fetchCursos()
  }, [])

  const statusColor = (s: string) => {
    const map: Record<string, string> = { BORRADOR: "secondary", PUBLICADO: "default", EN_CURSO: "outline", FINALIZADO: "default" }
    return map[s] || "secondary"
  }

  const formatDuration = (minutes: number) => {
    if (!minutes) return null
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    if (h > 0) return `${h}h ${m > 0 ? `${m}m` : ""}`
    return `${m}m`
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mis Cursos</h1>
        <p className="text-muted-foreground mt-1">Cursos en los que estas inscrito</p>
      </div>

      {cursos.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cursos.map(c => (
            <Card key={c.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <BookOpen className="h-8 w-8 text-primary" />
                  <div className="flex gap-2">
                    {c.level && (
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${levelColors[c.level] || ""}`}>
                        <GraduationCap className="h-3 w-3" />
                        {levelLabels[c.level] || c.level}
                      </span>
                    )}
                    <Badge variant={statusColor(c.status) as "default" | "secondary" | "outline"}>{c.status.replace("_", " ")}</Badge>
                  </div>
                </div>
                <CardTitle className="text-lg mt-2">{c.title}</CardTitle>
                <CardDescription>{c.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {c.category && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline">{c.category}</Badge>
                  </div>
                )}
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                  {(c.totalLecciones != null && c.totalLecciones > 0) && (
                    <div className="flex items-center gap-1">
                      <Layers className="h-4 w-4" /> {c.totalLecciones} {c.totalLecciones === 1 ? "leccion" : "lecciones"}
                    </div>
                  )}
                  {(c.totalDuration != null && c.totalDuration > 0) && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" /> {formatDuration(c.totalDuration)}
                    </div>
                  )}
                  {(!c.totalDuration || c.totalDuration === 0) && c.duration && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" /> {c.duration}
                    </div>
                  )}
                </div>
                {c.price !== null && (
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <DollarSign className="h-4 w-4" /> S/. {c.price}
                  </div>
                )}
                <p className="text-xs text-muted-foreground">Creado: {new Date(c.createdAt).toLocaleDateString()}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="py-12 text-center text-muted-foreground">No estas inscrito en ningun curso</CardContent></Card>
      )}
    </div>
  )
}
