"use client"

import { useState, useEffect } from "react"
import { Plus, Search, Pencil, Trash2, Users, X, Award, FileCheck, Download } from "lucide-react"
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
import { Progress } from "@/components/ui/progress"

interface Project {
  id: string
  name: string
  description: string | null
  type: string
  status: string
  budget: number | null
  startDate: string | null
  endDate: string | null
  paidSum: number
  user: { id: string; name: string } | null
  _count: { tasks: number; documents: number; participants: number }
}

interface UserOption { id: string; name: string }

interface Participant {
  id: string
  userId: string
  canAccessCertificate: boolean
  user: { id: string; name: string; email: string }
}

interface DocumentItem {
  id: string
  name: string
  description: string | null
  url: string
  type: string | null
  createdAt: string
}

const projectTypes = [
  { value: "SOFTWARE", label: "Software" },
  { value: "CAPITULO_LIBRO", label: "Capitulo de libro" },
  { value: "ARTICULO", label: "Articulo" },
  { value: "TESIS", label: "Tesis" },
  { value: "OTROS", label: "Otros" },
]

const projectStatuses = [
  { value: "ENVIADO", label: "Enviado" },
  { value: "EN_PROCESO", label: "En Proceso" },
  { value: "CONCLUIDO", label: "Concluido" },
]

const emptyForm = { name: "", description: "", type: "OTROS", userId: "", status: "ENVIADO", startDate: "", endDate: "", budget: 0 }

const categoryTabs = [
  { value: "TODOS", label: "Todos" },
  { value: "SOFTWARE", label: "Software" },
  { value: "CAPITULO_LIBRO", label: "Capitulos de libro" },
  { value: "ARTICULO", label: "Articulos" },
  { value: "TESIS", label: "Tesis" },
  { value: "OTROS", label: "Otros" },
]

export default function ProyectosPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [users, setUsers] = useState<UserOption[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [activeTab, setActiveTab] = useState("TODOS")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  // Participants dialog
  const [participantsDialog, setParticipantsDialog] = useState(false)
  const [participantsProjectId, setParticipantsProjectId] = useState<string | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [loadingParticipants, setLoadingParticipants] = useState(false)
  const [addUserId, setAddUserId] = useState("")

  // Certificate dialog
  const [certDialog, setCertDialog] = useState(false)
  const [certProject, setCertProject] = useState<Project | null>(null)
  const [certFile, setCertFile] = useState<File | null>(null)
  const [certName, setCertName] = useState("")
  const [certDescription, setCertDescription] = useState("")
  const [uploading, setUploading] = useState(false)
  const [existingCert, setExistingCert] = useState<DocumentItem | null>(null)
  const [loadingCert, setLoadingCert] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [pRes, uRes] = await Promise.all([fetch("/api/proyectos?limit=100"), fetch("/api/usuarios?limit=100")])
      const pData = await pRes.json()
      const uData = await uRes.json()
      setProjects(pData.data || [])
      setUsers((uData.data || []).map((u: any) => ({ id: u.id, name: u.name || u.email })))
    } catch { /* ignore */ }
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const fetchParticipants = async (projectId: string) => {
    setLoadingParticipants(true)
    try {
      const res = await fetch(`/api/proyectos/${projectId}/participantes`)
      const data = await res.json()
      setParticipants(Array.isArray(data) ? data : [])
    } catch { /* ignore */ }
    setLoadingParticipants(false)
  }

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setDialogOpen(true) }
  const openEdit = (p: Project) => {
    setForm({
      name: p.name, description: p.description || "", type: p.type, userId: p.user?.id || "",
      status: p.status, startDate: p.startDate?.split("T")[0] || "",
      endDate: p.endDate?.split("T")[0] || "", budget: p.budget || 0
    })
    setEditingId(p.id); setDialogOpen(true)
  }

  const openParticipants = (projectId: string) => {
    setParticipantsProjectId(projectId)
    setParticipantsDialog(true)
    setAddUserId("")
    fetchParticipants(projectId)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const url = editingId ? `/api/proyectos/${editingId}` : "/api/proyectos"
      const method = editingId ? "PUT" : "POST"
      const body = { ...form, budget: Number(form.budget) || undefined, startDate: form.startDate || undefined, endDate: form.endDate || undefined, userId: form.userId || undefined }
      await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      setDialogOpen(false); fetchData()
    } catch { /* ignore */ }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Eliminar este proyecto?")) return
    await fetch(`/api/proyectos/${id}`, { method: "DELETE" })
    fetchData()
  }

  const handleAddParticipant = async () => {
    if (!addUserId || !participantsProjectId) return
    try {
      await fetch(`/api/proyectos/${participantsProjectId}/participantes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: addUserId }),
      })
      setAddUserId("")
      fetchParticipants(participantsProjectId)
      fetchData()
    } catch { /* ignore */ }
  }

  const handleRemoveParticipant = async (userId: string) => {
    if (!participantsProjectId) return
    try {
      await fetch(`/api/proyectos/${participantsProjectId}/participantes?userId=${userId}`, {
        method: "DELETE",
      })
      fetchParticipants(participantsProjectId)
      fetchData()
    } catch { /* ignore */ }
  }

  // --- Certificate ---
  const openCertDialog = async (project: Project) => {
    setCertProject(project)
    setCertFile(null)
    setCertName("")
    setCertDescription("")
    setExistingCert(null)
    setCertDialog(true)
    setLoadingCert(true)
    try {
      const res = await fetch(`/api/documentos?projectId=${project.id}&type=CERTIFICADO&limit=1`)
      const data = await res.json()
      const docs = data.data || []
      if (docs.length > 0) {
        setExistingCert(docs[0])
      }
    } catch { /* ignore */ }
    setLoadingCert(false)
  }

  const handleUploadCert = async () => {
    if (!certFile || !certProject) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", certFile)
      const uploadRes = await fetch("/api/upload", { method: "POST", body: formData })
      const uploadData = await uploadRes.json()

      if (!uploadRes.ok) {
        alert(uploadData.error || "Error al subir archivo")
        setUploading(false)
        return
      }

      await fetch("/api/documentos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: certName || `Certificado - ${certProject.name}`,
          description: certDescription || undefined,
          url: uploadData.url,
          type: "CERTIFICADO",
          projectId: certProject.id,
        }),
      })

      const res = await fetch(`/api/documentos?projectId=${certProject.id}&type=CERTIFICADO&limit=1`)
      const data = await res.json()
      const docs = data.data || []
      if (docs.length > 0) setExistingCert(docs[0])
      setCertFile(null)
      setCertName("")
      setCertDescription("")
    } catch { /* ignore */ }
    setUploading(false)
  }

  const filtered = projects.filter(p => {
    const matchesSearch = (p.name || "").toLowerCase().includes(search.toLowerCase())
    const matchesTab = activeTab === "TODOS" || p.type === activeTab
    return matchesSearch && matchesTab
  })

  const statusColor = (s: string) => {
    const map: Record<string, string> = { ENVIADO: "secondary", EN_PROCESO: "default", CONCLUIDO: "success" }
    return map[s] || "secondary"
  }

  const renderProjectTable = (projectList: Project[]) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nombre</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead>Usuario</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead>Progreso de pago</TableHead>
          <TableHead className="text-right">Acciones</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {projectList.map(p => {
          const paymentPercent = p.budget ? (p.paidSum / p.budget) * 100 : 0
          return (
            <TableRow key={p.id}>
              <TableCell className="font-medium">{p.name}</TableCell>
              <TableCell>{projectTypes.find(t => t.value === p.type)?.label || p.type}</TableCell>
              <TableCell>{p.user?.name || "-"}</TableCell>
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
              <TableCell className="text-right space-x-1">
                <Button variant="ghost" size="sm" onClick={() => openParticipants(p.id)} title="Participantes">
                  <Users className="h-4 w-4" />
                </Button>
                {p.status === "CONCLUIDO" && (
                  <Button variant="ghost" size="sm" onClick={() => openCertDialog(p)} title="Certificado">
                    <FileCheck className="h-4 w-4" />
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => openEdit(p)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </TableCell>
            </TableRow>
          )
        })}
        {projectList.length === 0 && (
          <TableRow>
            <TableCell colSpan={6} className="text-center text-muted-foreground py-8">No se encontraron proyectos</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Gestion de Proyectos</h1>
        <Button onClick={openCreate} className="gradient-bg border-0 text-white"><Plus className="h-4 w-4 mr-2" /> Nuevo Proyecto</Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <CardTitle>Proyectos</CardTitle>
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
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4">
                {categoryTabs.map(tab => (
                  <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>
                ))}
              </TabsList>
              {categoryTabs.map(tab => (
                <TabsContent key={tab.value} value={tab.value}>
                  {renderProjectTable(filtered)}
                </TabsContent>
              ))}
            </Tabs>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editingId ? "Editar" : "Nuevo"} Proyecto</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2"><Label>Nombre</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="space-y-2 col-span-2"><Label>Descripcion</Label><Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} /></div>
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select value={form.type} onValueChange={v => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{projectTypes.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Usuario</Label>
              <Select value={form.userId} onValueChange={v => setForm({ ...form, userId: v })}>
                <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                <SelectContent>{users.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Estado</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{projectStatuses.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Monto total (S/.)</Label><Input type="number" min="0" value={form.budget} onChange={e => setForm({ ...form, budget: Number(e.target.value) })} /></div>
            <div className="space-y-2"><Label>Fecha Inicio</Label><Input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} /></div>
            <div className="space-y-2"><Label>Fecha Fin</Label><Input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving} className="gradient-bg border-0 text-white">{saving ? "Guardando..." : "Guardar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Participants Dialog */}
      <Dialog open={participantsDialog} onOpenChange={setParticipantsDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Users className="h-5 w-5" /> Participantes del Proyecto</DialogTitle></DialogHeader>
          <div className="space-y-4">
            {/* Add participant */}
            <div className="flex gap-2">
              <Select value={addUserId} onValueChange={setAddUserId}>
                <SelectTrigger className="flex-1"><SelectValue placeholder="Seleccionar usuario..." /></SelectTrigger>
                <SelectContent>
                  {users
                    .filter(u => !participants.some(p => p.userId === u.id))
                    .map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)
                  }
                </SelectContent>
              </Select>
              <Button onClick={handleAddParticipant} disabled={!addUserId} className="gradient-bg border-0 text-white">
                <Plus className="h-4 w-4 mr-1" /> Agregar
              </Button>
            </div>

            {/* Participant list */}
            {loadingParticipants ? (
              <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : participants.length > 0 ? (
              <div className="space-y-2">
                {participants.map(p => (
                  <div key={p.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="text-sm font-medium">{p.user.name}</p>
                      <p className="text-xs text-muted-foreground">{p.user.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {p.canAccessCertificate && (
                        <Badge variant="success" className="gap-1">
                          <Award className="h-3 w-3" /> Certificado
                        </Badge>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => handleRemoveParticipant(p.userId)}>
                        <X className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-4 text-sm">No hay participantes registrados</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Certificate Dialog */}
      <Dialog open={certDialog} onOpenChange={setCertDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileCheck className="h-5 w-5" /> Certificado
            </DialogTitle>
          </DialogHeader>
          {certProject && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm font-medium">{certProject.name}</p>
              </div>

              {loadingCert ? (
                <Skeleton className="h-16 w-full" />
              ) : existingCert ? (
                <div className="flex items-center gap-3 p-4 rounded-lg border border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/20">
                  <FileCheck className="h-8 w-8 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{existingCert.name}</p>
                    {existingCert.description && (
                      <p className="text-xs text-muted-foreground truncate">{existingCert.description}</p>
                    )}
                    <p className="text-xs text-muted-foreground">{new Date(existingCert.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Badge variant="success">Subido</Badge>
                  <a href={existingCert.url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-1" /> Descargar
                    </Button>
                  </a>
                </div>
              ) : null}

              <div className="space-y-2">
                <Label>Nombre del certificado</Label>
                <Input
                  value={certName}
                  onChange={e => setCertName(e.target.value)}
                  placeholder={`Certificado - ${certProject.name}`}
                />
              </div>
              <div className="space-y-2">
                <Label>Descripcion</Label>
                <Textarea
                  value={certDescription}
                  onChange={e => setCertDescription(e.target.value)}
                  rows={2}
                  placeholder="Descripcion del certificado (opcional)"
                />
              </div>
              <div className="space-y-2">
                <Label>{existingCert ? "Reemplazar certificado" : "Subir certificado"}</Label>
                <Input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={e => setCertFile(e.target.files?.[0] || null)}
                />
                <p className="text-xs text-muted-foreground">PDF, JPG o PNG. Maximo 10MB.</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setCertDialog(false)}>Cerrar</Button>
            <Button
              onClick={handleUploadCert}
              disabled={uploading || !certFile}
              className="gradient-bg border-0 text-white"
            >
              {uploading ? "Subiendo..." : "Subir Certificado"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
