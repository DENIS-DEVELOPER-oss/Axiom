"use client"

import { useState, useEffect } from "react"
import { Plus, Search, Pencil, Trash2, BookOpen, Users, X, Video, FileText, HelpCircle, Eye, ChevronDown, ChevronRight, GripVertical, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"

interface Seccion {
  id: string
  title: string
  position: number
  lecciones: Leccion[]
}

interface Leccion {
  id: string
  title: string
  type: string
  content: string | null
  duration: number | null
  position: number
  isFree: boolean
}

interface Curso {
  id: string
  title: string
  description: string | null
  category: string | null
  duration: string | null
  price: number | null
  status: string
  content: string | null
  image: string | null
  level: string | null
  language: string | null
  objectives: string | null
  requirements: string | null
  targetAudience: string | null
  totalLecciones?: number
  totalDuration?: number
  seccionesCount?: number
  _count?: { cursosUsuario: number }
}

interface UserOption { id: string; name: string; email: string }

interface Enrollment {
  id: string
  userId: string
  progress: number
  completed: boolean
  user: { id: string; name: string; email: string }
}

const cursoStatuses = [
  { value: "BORRADOR", label: "Borrador" },
  { value: "PUBLICADO", label: "Publicado" },
  { value: "EN_CURSO", label: "En Curso" },
  { value: "FINALIZADO", label: "Finalizado" },
]

const cursoLevels = [
  { value: "PRINCIPIANTE", label: "Principiante" },
  { value: "INTERMEDIO", label: "Intermedio" },
  { value: "AVANZADO", label: "Avanzado" },
  { value: "TODOS", label: "Todos los niveles" },
]

const leccionTypes = [
  { value: "VIDEO", label: "Video", icon: Video },
  { value: "TEXT", label: "Texto", icon: FileText },
  { value: "QUIZ", label: "Quiz", icon: HelpCircle },
]

const emptyForm = {
  title: "", description: "", category: "", duration: "", price: 0,
  status: "BORRADOR", content: "", image: "", level: "", language: "",
  objectives: "", requirements: "", targetAudience: ""
}

const emptyLeccionForm = {
  title: "", type: "VIDEO", content: "", duration: 0, isFree: false
}

export default function CursosPage() {
  const [cursos, setCursos] = useState<Curso[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [formTab, setFormTab] = useState("info")

  // Enrollment dialog
  const [enrollDialog, setEnrollDialog] = useState(false)
  const [enrollCursoId, setEnrollCursoId] = useState<string | null>(null)
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [loadingEnrollments, setLoadingEnrollments] = useState(false)
  const [users, setUsers] = useState<UserOption[]>([])
  const [addUserId, setAddUserId] = useState("")

  // Content dialog (secciones + lecciones)
  const [contentDialog, setContentDialog] = useState(false)
  const [contentCursoId, setContentCursoId] = useState<string | null>(null)
  const [contentCursoTitle, setContentCursoTitle] = useState("")
  const [secciones, setSecciones] = useState<Seccion[]>([])
  const [loadingSecciones, setLoadingSecciones] = useState(false)
  const [newSeccionTitle, setNewSeccionTitle] = useState("")
  const [expandedSecciones, setExpandedSecciones] = useState<Set<string>>(new Set())

  // Leccion form
  const [leccionDialog, setLeccionDialog] = useState(false)
  const [leccionSeccionId, setLeccionSeccionId] = useState<string | null>(null)
  const [leccionForm, setLeccionForm] = useState(emptyLeccionForm)
  const [editingLeccionId, setEditingLeccionId] = useState<string | null>(null)
  const [savingLeccion, setSavingLeccion] = useState(false)

  // Edit seccion inline
  const [editingSeccionId, setEditingSeccionId] = useState<string | null>(null)
  const [editSeccionTitle, setEditSeccionTitle] = useState("")

  const fetchCursos = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/cursos")
      const data = await res.json()
      setCursos(data.data || [])
    } catch { /* ignore */ }
    setLoading(false)
  }

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/usuarios?limit=100")
      const data = await res.json()
      setUsers((data.data || []).map((u: any) => ({ id: u.id, name: u.name || u.email, email: u.email })))
    } catch { /* ignore */ }
  }

  useEffect(() => { fetchCursos(); fetchUsers() }, [])

  const fetchEnrollments = async (cursoId: string) => {
    setLoadingEnrollments(true)
    try {
      const res = await fetch(`/api/cursos/${cursoId}`)
      const data = await res.json()
      setEnrollments(
        (data.cursosUsuario || []).map((cu: any) => ({
          id: cu.id,
          userId: cu.userId,
          progress: cu.progress,
          completed: cu.completed,
          user: cu.user,
        }))
      )
    } catch { /* ignore */ }
    setLoadingEnrollments(false)
  }

  const fetchSecciones = async (cursoId: string) => {
    setLoadingSecciones(true)
    try {
      const res = await fetch(`/api/cursos/${cursoId}/secciones`)
      const data = await res.json()
      setSecciones(Array.isArray(data) ? data : [])
    } catch { /* ignore */ }
    setLoadingSecciones(false)
  }

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setFormTab("info"); setDialogOpen(true) }
  const openEdit = (c: Curso) => {
    setForm({
      title: c.title, description: c.description || "", category: c.category || "",
      duration: c.duration || "", price: c.price || 0, status: c.status,
      content: c.content || "", image: c.image || "", level: c.level || "",
      language: c.language || "", objectives: c.objectives || "",
      requirements: c.requirements || "", targetAudience: c.targetAudience || ""
    })
    setEditingId(c.id); setFormTab("info"); setDialogOpen(true)
  }

  const openEnrollDialog = (cursoId: string) => {
    setEnrollCursoId(cursoId)
    setEnrollDialog(true)
    setAddUserId("")
    fetchEnrollments(cursoId)
  }

  const openContentDialog = (curso: Curso) => {
    setContentCursoId(curso.id)
    setContentCursoTitle(curso.title)
    setContentDialog(true)
    setNewSeccionTitle("")
    setExpandedSecciones(new Set())
    fetchSecciones(curso.id)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const url = editingId ? `/api/cursos/${editingId}` : "/api/cursos"
      const method = editingId ? "PUT" : "POST"
      const body = { ...form, price: Number(form.price) || null }
      await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      setDialogOpen(false); fetchCursos()
    } catch { /* ignore */ }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Eliminar este curso?")) return
    await fetch(`/api/cursos/${id}`, { method: "DELETE" })
    fetchCursos()
  }

  const handleAddEnrollment = async () => {
    if (!addUserId || !enrollCursoId) return
    try {
      await fetch(`/api/cursos/${enrollCursoId}/participantes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: addUserId }),
      })
      setAddUserId("")
      fetchEnrollments(enrollCursoId)
      fetchCursos()
    } catch { /* ignore */ }
  }

  const handleRemoveEnrollment = async (userId: string) => {
    if (!enrollCursoId) return
    try {
      await fetch(`/api/cursos/${enrollCursoId}/participantes?userId=${userId}`, {
        method: "DELETE",
      })
      fetchEnrollments(enrollCursoId)
      fetchCursos()
    } catch { /* ignore */ }
  }

  // --- Secciones ---
  const handleAddSeccion = async () => {
    if (!newSeccionTitle.trim() || !contentCursoId) return
    try {
      await fetch(`/api/cursos/${contentCursoId}/secciones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newSeccionTitle.trim() }),
      })
      setNewSeccionTitle("")
      fetchSecciones(contentCursoId)
      fetchCursos()
    } catch { /* ignore */ }
  }

  const handleUpdateSeccion = async (seccionId: string) => {
    if (!editSeccionTitle.trim() || !contentCursoId) return
    try {
      await fetch(`/api/cursos/${contentCursoId}/secciones/${seccionId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editSeccionTitle.trim() }),
      })
      setEditingSeccionId(null)
      fetchSecciones(contentCursoId)
    } catch { /* ignore */ }
  }

  const handleDeleteSeccion = async (seccionId: string) => {
    if (!confirm("Eliminar esta seccion y todas sus lecciones?")) return
    if (!contentCursoId) return
    try {
      await fetch(`/api/cursos/${contentCursoId}/secciones/${seccionId}`, { method: "DELETE" })
      fetchSecciones(contentCursoId)
      fetchCursos()
    } catch { /* ignore */ }
  }

  const toggleSeccion = (seccionId: string) => {
    setExpandedSecciones(prev => {
      const next = new Set(prev)
      if (next.has(seccionId)) next.delete(seccionId)
      else next.add(seccionId)
      return next
    })
  }

  // --- Lecciones ---
  const openAddLeccion = (seccionId: string) => {
    setLeccionSeccionId(seccionId)
    setLeccionForm(emptyLeccionForm)
    setEditingLeccionId(null)
    setLeccionDialog(true)
  }

  const openEditLeccion = (seccionId: string, leccion: Leccion) => {
    setLeccionSeccionId(seccionId)
    setLeccionForm({
      title: leccion.title,
      type: leccion.type,
      content: leccion.content || "",
      duration: leccion.duration || 0,
      isFree: leccion.isFree,
    })
    setEditingLeccionId(leccion.id)
    setLeccionDialog(true)
  }

  const handleSaveLeccion = async () => {
    if (!leccionSeccionId || !contentCursoId) return
    setSavingLeccion(true)
    try {
      const url = editingLeccionId
        ? `/api/cursos/${contentCursoId}/secciones/${leccionSeccionId}/lecciones/${editingLeccionId}`
        : `/api/cursos/${contentCursoId}/secciones/${leccionSeccionId}/lecciones`
      const method = editingLeccionId ? "PUT" : "POST"
      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...leccionForm,
          duration: Number(leccionForm.duration) || null,
        }),
      })
      setLeccionDialog(false)
      fetchSecciones(contentCursoId)
      fetchCursos()
    } catch { /* ignore */ }
    setSavingLeccion(false)
  }

  const handleDeleteLeccion = async (seccionId: string, leccionId: string) => {
    if (!confirm("Eliminar esta leccion?")) return
    if (!contentCursoId) return
    try {
      await fetch(`/api/cursos/${contentCursoId}/secciones/${seccionId}/lecciones/${leccionId}`, { method: "DELETE" })
      fetchSecciones(contentCursoId)
      fetchCursos()
    } catch { /* ignore */ }
  }

  const filtered = cursos.filter(c => c.title.toLowerCase().includes(search.toLowerCase()))

  const statusColor = (s: string) => {
    const map: Record<string, string> = { BORRADOR: "secondary", PUBLICADO: "default", EN_CURSO: "outline", FINALIZADO: "default" }
    return map[s] || "secondary"
  }

  const formatDuration = (minutes: number) => {
    if (!minutes) return "-"
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    if (h > 0) return `${h}h ${m > 0 ? `${m}m` : ""}`
    return `${m}m`
  }

  const leccionTypeIcon = (type: string) => {
    const found = leccionTypes.find(t => t.value === type)
    if (!found) return <Video className="h-3.5 w-3.5" />
    const Icon = found.icon
    return <Icon className="h-3.5 w-3.5" />
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Gestion de Cursos</h1>
        <Button onClick={openCreate} className="gradient-bg border-0 text-white"><Plus className="h-4 w-4 mr-2" /> Nuevo Curso</Button>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5" /> Cursos</CardTitle>
            <div className="relative ml-auto w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Titulo</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Precio</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Lecciones</TableHead>
                  <TableHead>Duracion</TableHead>
                  <TableHead>Inscritos</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(c => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.title}</TableCell>
                    <TableCell>{c.category || "-"}</TableCell>
                    <TableCell>{c.price ? `S/. ${c.price}` : "Gratis"}</TableCell>
                    <TableCell><Badge variant={statusColor(c.status) as "default" | "secondary" | "outline"}>{c.status.replace("_", " ")}</Badge></TableCell>
                    <TableCell>{c.totalLecciones ?? 0}</TableCell>
                    <TableCell>{formatDuration(c.totalDuration ?? 0)}</TableCell>
                    <TableCell>{c._count?.cursosUsuario || 0}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => openContentDialog(c)} title="Contenido del curso">
                        <BookOpen className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => openEnrollDialog(c.id)} title="Usuarios inscritos">
                        <Users className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => openEdit(c)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(c.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">No se encontraron cursos</TableCell></TableRow>}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingId ? "Editar" : "Nuevo"} Curso</DialogTitle></DialogHeader>
          <Tabs value={formTab} onValueChange={setFormTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="info">Informacion basica</TabsTrigger>
              <TabsTrigger value="details">Detalles</TabsTrigger>
            </TabsList>
            <TabsContent value="info">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2"><Label>Titulo</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required /></div>
                <div className="space-y-2 col-span-2"><Label>Descripcion</Label><Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} /></div>
                <div className="space-y-2"><Label>Categoria</Label><Input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="Metodologia, Estadistica, etc." /></div>
                <div className="space-y-2">
                  <Label>Nivel</Label>
                  <Select value={form.level} onValueChange={v => setForm({ ...form, level: v })}>
                    <SelectTrigger><SelectValue placeholder="Seleccionar nivel..." /></SelectTrigger>
                    <SelectContent>{cursoLevels.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Idioma</Label><Input value={form.language} onChange={e => setForm({ ...form, language: e.target.value })} placeholder="Español, Ingles, etc." /></div>
                <div className="space-y-2"><Label>Duracion</Label><Input value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="40 horas" /></div>
                <div className="space-y-2"><Label>Precio (S/.)</Label><Input type="number" min="0" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} /></div>
                <div className="space-y-2">
                  <Label>Estado</Label>
                  <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{cursoStatuses.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 col-span-2"><Label>URL de imagen</Label><Input value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} placeholder="https://..." /></div>
              </div>
            </TabsContent>
            <TabsContent value="details">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Lo que aprenderas (objetivos)</Label>
                  <Textarea value={form.objectives} onChange={e => setForm({ ...form, objectives: e.target.value })} rows={4} placeholder="Un objetivo por linea..." />
                  <p className="text-xs text-muted-foreground">Escribe un objetivo por linea</p>
                </div>
                <div className="space-y-2">
                  <Label>Requisitos previos</Label>
                  <Textarea value={form.requirements} onChange={e => setForm({ ...form, requirements: e.target.value })} rows={3} placeholder="Un requisito por linea..." />
                  <p className="text-xs text-muted-foreground">Escribe un requisito por linea</p>
                </div>
                <div className="space-y-2">
                  <Label>A quien va dirigido</Label>
                  <Textarea value={form.targetAudience} onChange={e => setForm({ ...form, targetAudience: e.target.value })} rows={3} placeholder="Describe la audiencia objetivo..." />
                </div>
                <div className="space-y-2">
                  <Label>Contenido adicional</Label>
                  <Textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} rows={4} />
                </div>
              </div>
            </TabsContent>
          </Tabs>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving} className="gradient-bg border-0 text-white">{saving ? "Guardando..." : "Guardar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Content Dialog (Secciones + Lecciones) */}
      <Dialog open={contentDialog} onOpenChange={setContentDialog}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" /> Contenido: {contentCursoTitle}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Add section */}
            <div className="flex gap-2">
              <Input
                value={newSeccionTitle}
                onChange={e => setNewSeccionTitle(e.target.value)}
                placeholder="Titulo de la nueva seccion..."
                onKeyDown={e => e.key === "Enter" && handleAddSeccion()}
                className="flex-1"
              />
              <Button onClick={handleAddSeccion} disabled={!newSeccionTitle.trim()} className="gradient-bg border-0 text-white">
                <Plus className="h-4 w-4 mr-1" /> Seccion
              </Button>
            </div>

            {/* Sections list */}
            {loadingSecciones ? (
              <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
            ) : secciones.length > 0 ? (
              <div className="space-y-3">
                {secciones.map((seccion, sIdx) => (
                  <div key={seccion.id} className="border rounded-lg overflow-hidden">
                    {/* Section header */}
                    <div className="flex items-center gap-2 p-3 bg-muted/50 cursor-pointer" onClick={() => toggleSeccion(seccion.id)}>
                      <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                      {expandedSecciones.has(seccion.id) ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0" />}
                      {editingSeccionId === seccion.id ? (
                        <div className="flex gap-2 flex-1" onClick={e => e.stopPropagation()}>
                          <Input
                            value={editSeccionTitle}
                            onChange={e => setEditSeccionTitle(e.target.value)}
                            onKeyDown={e => { if (e.key === "Enter") handleUpdateSeccion(seccion.id); if (e.key === "Escape") setEditingSeccionId(null) }}
                            className="h-7 text-sm"
                            autoFocus
                          />
                          <Button size="sm" variant="ghost" onClick={() => handleUpdateSeccion(seccion.id)} className="h-7 px-2">OK</Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingSeccionId(null)} className="h-7 px-2"><X className="h-3 w-3" /></Button>
                        </div>
                      ) : (
                        <>
                          <span className="font-medium text-sm flex-1">
                            Seccion {sIdx + 1}: {seccion.title}
                          </span>
                          <Badge variant="outline" className="text-xs shrink-0">
                            {seccion.lecciones.length} {seccion.lecciones.length === 1 ? "leccion" : "lecciones"}
                          </Badge>
                        </>
                      )}
                      <div className="flex gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => { setEditingSeccionId(seccion.id); setEditSeccionTitle(seccion.title) }} title="Editar seccion">
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleDeleteSeccion(seccion.id)} title="Eliminar seccion">
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                      </div>
                    </div>

                    {/* Section content (lessons) */}
                    {expandedSecciones.has(seccion.id) && (
                      <div className="p-3 space-y-2">
                        {seccion.lecciones.length > 0 ? (
                          seccion.lecciones.map(leccion => (
                            <div key={leccion.id} className="flex items-center gap-3 p-2 rounded border bg-background hover:bg-muted/30 transition-colors">
                              <span className="text-muted-foreground">{leccionTypeIcon(leccion.type)}</span>
                              <span className="text-sm flex-1">{leccion.title}</span>
                              {leccion.isFree && <Badge variant="secondary" className="text-xs"><Eye className="h-3 w-3 mr-1" />Preview</Badge>}
                              {leccion.duration && (
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Clock className="h-3 w-3" /> {leccion.duration}min
                                </span>
                              )}
                              <Badge variant="outline" className="text-xs">{leccionTypes.find(t => t.value === leccion.type)?.label || leccion.type}</Badge>
                              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openEditLeccion(seccion.id, leccion)}>
                                <Pencil className="h-3 w-3" />
                              </Button>
                              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleDeleteLeccion(seccion.id, leccion.id)}>
                                <Trash2 className="h-3 w-3 text-destructive" />
                              </Button>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground text-center py-2">No hay lecciones en esta seccion</p>
                        )}
                        <Button variant="outline" size="sm" onClick={() => openAddLeccion(seccion.id)} className="w-full mt-2">
                          <Plus className="h-3 w-3 mr-1" /> Agregar leccion
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8 text-sm">No hay secciones. Agrega la primera seccion del curso.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Leccion Dialog */}
      <Dialog open={leccionDialog} onOpenChange={setLeccionDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingLeccionId ? "Editar" : "Nueva"} Leccion</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Titulo</Label><Input value={leccionForm.title} onChange={e => setLeccionForm({ ...leccionForm, title: e.target.value })} required /></div>
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select value={leccionForm.type} onValueChange={v => setLeccionForm({ ...leccionForm, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{leccionTypes.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{leccionForm.type === "VIDEO" ? "URL del video" : "Contenido"}</Label>
              <Textarea value={leccionForm.content} onChange={e => setLeccionForm({ ...leccionForm, content: e.target.value })} rows={3} placeholder={leccionForm.type === "VIDEO" ? "https://..." : "Contenido de la leccion..."} />
            </div>
            <div className="space-y-2">
              <Label>Duracion (minutos)</Label>
              <Input type="number" min="0" value={leccionForm.duration} onChange={e => setLeccionForm({ ...leccionForm, duration: Number(e.target.value) })} />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isFree"
                checked={leccionForm.isFree}
                onCheckedChange={(checked) => setLeccionForm({ ...leccionForm, isFree: !!checked })}
              />
              <Label htmlFor="isFree" className="text-sm font-normal cursor-pointer">Leccion de preview gratuita</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLeccionDialog(false)}>Cancelar</Button>
            <Button onClick={handleSaveLeccion} disabled={savingLeccion || !leccionForm.title.trim()} className="gradient-bg border-0 text-white">{savingLeccion ? "Guardando..." : "Guardar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Enrollment Dialog */}
      <Dialog open={enrollDialog} onOpenChange={setEnrollDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Users className="h-5 w-5" /> Usuarios Inscritos</DialogTitle></DialogHeader>
          <div className="space-y-4">
            {/* Add user */}
            <div className="flex gap-2">
              <Select value={addUserId} onValueChange={setAddUserId}>
                <SelectTrigger className="flex-1"><SelectValue placeholder="Seleccionar usuario..." /></SelectTrigger>
                <SelectContent>
                  {users
                    .filter(u => !enrollments.some(e => e.userId === u.id))
                    .map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)
                  }
                </SelectContent>
              </Select>
              <Button onClick={handleAddEnrollment} disabled={!addUserId} className="gradient-bg border-0 text-white">
                <Plus className="h-4 w-4 mr-1" /> Agregar
              </Button>
            </div>

            {/* Enrolled list */}
            {loadingEnrollments ? (
              <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : enrollments.length > 0 ? (
              <div className="space-y-2">
                {enrollments.map(e => (
                  <div key={e.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="text-sm font-medium">{e.user.name}</p>
                      <p className="text-xs text-muted-foreground">{e.user.email}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleRemoveEnrollment(e.userId)}>
                      <X className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-4 text-sm">No hay usuarios inscritos</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
