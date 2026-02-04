"use client"

import { useState, useEffect } from "react"
import { Search, FolderKanban } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"

interface Project {
  id: string
  name: string
  type: string
  status: string
  budget: number | null
  paidSum: number
  client: { id: string; name: string } | null
}

const projectStatuses = [
  { value: "ENVIADO", label: "Enviado" },
  { value: "EN_PROCESO", label: "En Proceso" },
  { value: "CONCLUIDO", label: "Concluido" },
]

export default function AsesorProyectosPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [editDialog, setEditDialog] = useState(false)
  const [editForm, setEditForm] = useState({ status: "" })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const fetchProjects = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/proyectos?limit=100")
      const data = await res.json()
      setProjects(data.data || [])
    } catch { /* ignore */ }
    setLoading(false)
  }

  useEffect(() => { fetchProjects() }, [])

  const openEdit = (p: Project) => {
    setEditForm({ status: p.status })
    setEditingId(p.id)
    setEditDialog(true)
  }

  const handleUpdate = async () => {
    if (!editingId) return
    setSaving(true)
    try {
      await fetch(`/api/proyectos/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: editForm.status })
      })
      setEditDialog(false)
      fetchProjects()
    } catch { /* ignore */ }
    setSaving(false)
  }

  const filtered = projects.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))

  const statusColor = (s: string) => {
    const map: Record<string, string> = { ENVIADO: "secondary", EN_PROCESO: "default", CONCLUIDO: "success" }
    return map[s] || "secondary"
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mis Proyectos</h1>
        <p className="text-muted-foreground">Proyectos asignados a tu gestion</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <CardTitle className="flex items-center gap-2"><FolderKanban className="h-5 w-5" /> Proyectos</CardTitle>
            <div className="relative ml-auto w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Titulo</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Progreso de pago</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>{p.client?.name || "-"}</TableCell>
                  <TableCell>
                    <Badge variant={statusColor(p.status) as "default" | "secondary" | "destructive" | "outline" | "success"}>
                      {p.status.replace(/_/g, " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="min-w-[160px]">
                    {p.budget ? (
                      <div className="space-y-1">
                        <Progress value={p.paidSum} max={p.budget} showLabel />
                        <p className="text-xs text-muted-foreground">
                          S/. {p.paidSum.toLocaleString()} / S/. {p.budget.toLocaleString()}
                        </p>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(p)}>Actualizar</Button>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No se encontraron proyectos</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={editDialog} onOpenChange={setEditDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Actualizar Proyecto</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Estado</Label>
              <Select value={editForm.status} onValueChange={v => setEditForm({ ...editForm, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{projectStatuses.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(false)}>Cancelar</Button>
            <Button onClick={handleUpdate} disabled={saving} className="gradient-bg border-0 text-white">{saving ? "Guardando..." : "Actualizar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
