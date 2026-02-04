"use client"

import { useState, useEffect } from "react"
import {
  Search, Plus, Trash2, History, Upload, Download,
  CreditCard, FileCheck, DollarSign,
} from "lucide-react"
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
import { Progress } from "@/components/ui/progress"

interface Project {
  id: string
  name: string
  status: string
  budget: number | null
  paidSum: number
  user: { id: string; name: string; email?: string } | null
}

interface Payment {
  id: string
  amount: number
  currency: string
  status: string
  method: string | null
  reference: string | null
  description: string | null
  createdAt: string
}

interface DocumentItem {
  id: string
  name: string
  url: string
  type: string | null
  createdAt: string
}

const methodOptions = [
  { value: "TRANSFERENCIA", label: "Transferencia" },
  { value: "EFECTIVO", label: "Efectivo" },
  { value: "YAPE", label: "Yape" },
  { value: "PLIN", label: "Plin" },
  { value: "TARJETA", label: "Tarjeta" },
  { value: "OTRO", label: "Otro" },
]

const emptyPaymentForm = {
  amount: 0,
  method: "",
  reference: "",
  description: "",
}

export default function PagosPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  // Register payment dialog
  const [payDialog, setPayDialog] = useState(false)
  const [payProject, setPayProject] = useState<Project | null>(null)
  const [payForm, setPayForm] = useState(emptyPaymentForm)
  const [saving, setSaving] = useState(false)

  // Payment history dialog
  const [historyDialog, setHistoryDialog] = useState(false)
  const [historyProject, setHistoryProject] = useState<Project | null>(null)
  const [payments, setPayments] = useState<Payment[]>([])
  const [loadingPayments, setLoadingPayments] = useState(false)

  // Certificate dialog
  const [certDialog, setCertDialog] = useState(false)
  const [certProject, setCertProject] = useState<Project | null>(null)
  const [certFile, setCertFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [existingCert, setExistingCert] = useState<DocumentItem | null>(null)
  const [loadingCert, setLoadingCert] = useState(false)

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

  // --- Register Payment ---
  const openPayDialog = (project: Project) => {
    setPayProject(project)
    setPayForm(emptyPaymentForm)
    setPayDialog(true)
  }

  const handleRegisterPayment = async () => {
    if (!payProject || !payProject.user) return
    const remaining = (payProject.budget || 0) - payProject.paidSum
    if (payForm.amount <= 0 || payForm.amount > remaining) return

    setSaving(true)
    try {
      await fetch("/api/pagos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: payForm.amount,
          currency: "PEN",
          status: "PAGADO",
          method: payForm.method || undefined,
          reference: payForm.reference || undefined,
          description: payForm.description || undefined,
          userId: payProject.user.id,
          projectId: payProject.id,
        }),
      })
      setPayDialog(false)
      fetchProjects()
    } catch { /* ignore */ }
    setSaving(false)
  }

  // --- Payment History ---
  const openHistoryDialog = async (project: Project) => {
    setHistoryProject(project)
    setHistoryDialog(true)
    setLoadingPayments(true)
    try {
      const res = await fetch(`/api/pagos?projectId=${project.id}&limit=100`)
      const data = await res.json()
      setPayments(data.data || [])
    } catch { /* ignore */ }
    setLoadingPayments(false)
  }

  const handleDeletePayment = async (paymentId: string) => {
    if (!confirm("¿Eliminar este pago?")) return
    try {
      await fetch(`/api/pagos/${paymentId}`, { method: "DELETE" })
      if (historyProject) {
        const res = await fetch(`/api/pagos?projectId=${historyProject.id}&limit=100`)
        const data = await res.json()
        setPayments(data.data || [])
      }
      fetchProjects()
    } catch { /* ignore */ }
  }

  // --- Certificate ---
  const openCertDialog = async (project: Project) => {
    setCertProject(project)
    setCertFile(null)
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
      // 1. Upload file
      const formData = new FormData()
      formData.append("file", certFile)
      const uploadRes = await fetch("/api/upload", { method: "POST", body: formData })
      const uploadData = await uploadRes.json()

      if (!uploadRes.ok) {
        alert(uploadData.error || "Error al subir archivo")
        setUploading(false)
        return
      }

      // 2. Create document record
      await fetch("/api/documentos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `Certificado - ${certProject.name}`,
          url: uploadData.url,
          type: "CERTIFICADO",
          projectId: certProject.id,
        }),
      })

      // 3. Refresh
      const res = await fetch(`/api/documentos?projectId=${certProject.id}&type=CERTIFICADO&limit=1`)
      const data = await res.json()
      const docs = data.data || []
      if (docs.length > 0) setExistingCert(docs[0])
      setCertFile(null)
    } catch { /* ignore */ }
    setUploading(false)
  }

  // --- Filtering ---
  const filtered = projects.filter(p =>
    (p.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (p.user?.name || "").toLowerCase().includes(search.toLowerCase())
  )

  const statusColor = (s: string) => {
    const map: Record<string, string> = { ENVIADO: "secondary", EN_PROCESO: "default", CONCLUIDO: "success" }
    return map[s] || "secondary"
  }

  // --- Stats ---
  const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0)
  const totalPaid = projects.reduce((sum, p) => sum + p.paidSum, 0)
  const totalRemaining = totalBudget - totalPaid
  const completedCount = projects.filter(p => p.status === "CONCLUIDO").length

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Gestion de Pagos</h1>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Presupuesto Total</p>
                <p className="text-xl font-bold">S/. {totalBudget.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
                <CreditCard className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Cobrado</p>
                <p className="text-xl font-bold">S/. {totalPaid.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30">
                <DollarSign className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Por Cobrar</p>
                <p className="text-xl font-bold">S/. {totalRemaining.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                <FileCheck className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Proyectos Concluidos</p>
                <p className="text-xl font-bold">{completedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projects table */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <CardTitle>Proyectos</CardTitle>
            <div className="relative ml-auto w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar por nombre o usuario..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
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
                  <TableHead>Proyecto</TableHead>
                  <TableHead>Usuario</TableHead>
                  <TableHead>Presupuesto</TableHead>
                  <TableHead>Pagado</TableHead>
                  <TableHead>Restante</TableHead>
                  <TableHead>Progreso</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(p => {
                  const budget = p.budget || 0
                  const remaining = budget - p.paidSum
                  const isCompleted = p.status === "CONCLUIDO"
                  const isPaidInFull = budget > 0 && remaining <= 0

                  return (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>{p.user?.name || "-"}</TableCell>
                      <TableCell>{budget > 0 ? `S/. ${budget.toLocaleString()}` : "-"}</TableCell>
                      <TableCell>S/. {p.paidSum.toLocaleString()}</TableCell>
                      <TableCell>
                        {budget > 0 ? (
                          <span className={remaining <= 0 ? "text-emerald-600 font-medium" : "text-amber-600 font-medium"}>
                            S/. {remaining.toLocaleString()}
                          </span>
                        ) : "-"}
                      </TableCell>
                      <TableCell className="min-w-[140px]">
                        {budget > 0 ? (
                          <Progress value={p.paidSum} max={budget} showLabel />
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusColor(p.status) as "default" | "secondary" | "destructive" | "outline" | "success"}>
                          {p.status.replace(/_/g, " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-1">
                        {budget > 0 && !isPaidInFull && (
                          <Button variant="ghost" size="sm" onClick={() => openPayDialog(p)} title="Registrar pago">
                            <Plus className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => openHistoryDialog(p)} title="Historial de pagos">
                          <History className="h-4 w-4" />
                        </Button>
                        {isCompleted && (
                          <Button variant="ghost" size="sm" onClick={() => openCertDialog(p)} title="Certificado">
                            <Upload className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">No se encontraron proyectos</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Register Payment Dialog */}
      <Dialog open={payDialog} onOpenChange={setPayDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" /> Registrar Pago
            </DialogTitle>
          </DialogHeader>
          {payProject && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm font-medium">{payProject.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Presupuesto: S/. {(payProject.budget || 0).toLocaleString()} | Pagado: S/. {payProject.paidSum.toLocaleString()} | Restante: S/. {((payProject.budget || 0) - payProject.paidSum).toLocaleString()}
                </p>
              </div>
              <div className="space-y-2">
                <Label>Monto (S/.)</Label>
                <Input
                  type="number"
                  min="0.01"
                  max={(payProject.budget || 0) - payProject.paidSum}
                  step="0.01"
                  value={payForm.amount || ""}
                  onChange={e => setPayForm({ ...payForm, amount: Number(e.target.value) })}
                />
                {payForm.amount > ((payProject.budget || 0) - payProject.paidSum) && (
                  <p className="text-xs text-destructive">El monto excede el restante</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Metodo de pago</Label>
                <Select value={payForm.method} onValueChange={v => setPayForm({ ...payForm, method: v })}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                  <SelectContent>
                    {methodOptions.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Referencia</Label>
                <Input value={payForm.reference} onChange={e => setPayForm({ ...payForm, reference: e.target.value })} placeholder="Nro. de operacion, voucher, etc." />
              </div>
              <div className="space-y-2">
                <Label>Descripcion</Label>
                <Textarea value={payForm.description} onChange={e => setPayForm({ ...payForm, description: e.target.value })} rows={2} placeholder="Nota opcional" />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayDialog(false)}>Cancelar</Button>
            <Button
              onClick={handleRegisterPayment}
              disabled={saving || !payForm.amount || payForm.amount <= 0 || (payProject ? payForm.amount > ((payProject.budget || 0) - payProject.paidSum) : true)}
              className="gradient-bg border-0 text-white"
            >
              {saving ? "Guardando..." : "Registrar Pago"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment History Dialog */}
      <Dialog open={historyDialog} onOpenChange={setHistoryDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-5 w-5" /> Historial de Pagos
            </DialogTitle>
          </DialogHeader>
          {historyProject && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm font-medium">{historyProject.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Presupuesto: S/. {(historyProject.budget || 0).toLocaleString()} | Pagado: S/. {historyProject.paidSum.toLocaleString()}
                </p>
              </div>
              {loadingPayments ? (
                <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : payments.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Monto</TableHead>
                      <TableHead>Metodo</TableHead>
                      <TableHead>Referencia</TableHead>
                      <TableHead>Descripcion</TableHead>
                      <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map(pay => (
                      <TableRow key={pay.id}>
                        <TableCell className="text-sm">{new Date(pay.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell className="font-medium">S/. {pay.amount.toLocaleString()}</TableCell>
                        <TableCell className="text-sm">{pay.method || "-"}</TableCell>
                        <TableCell className="text-sm">{pay.reference || "-"}</TableCell>
                        <TableCell className="text-sm max-w-[150px] truncate">{pay.description || "-"}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" onClick={() => handleDeletePayment(pay.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-6 text-sm">No hay pagos registrados</p>
              )}
            </div>
          )}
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
