"use client"

import { useState, useEffect } from "react"
import { Plus, Search, Pencil, Trash2, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

interface User {
  id: string
  name: string | null
  email: string
  role: string
  createdAt: string
}

const roles = [
  { value: "ADMIN", label: "Administrador" },
  { value: "ASESOR", label: "Asesor" },
  { value: "CLIENTE", label: "Cliente" },
]

const emptyForm = { name: "", email: "", password: "", role: "CLIENTE" }

export default function UsuariosPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/usuarios")
      const data = await res.json()
      setUsers(data.data || [])
    } catch { /* ignore */ }
    setLoading(false)
  }

  useEffect(() => { fetchUsers() }, [])

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setDialogOpen(true) }
  const openEdit = (u: User) => {
    setForm({ name: u.name || "", email: u.email, password: "", role: u.role })
    setEditingId(u.id); setDialogOpen(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const url = editingId ? `/api/usuarios/${editingId}` : "/api/usuarios"
      const method = editingId ? "PUT" : "POST"
      const body = editingId ? { name: form.name, email: form.email, role: form.role, ...(form.password ? { password: form.password } : {}) } : form
      await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      setDialogOpen(false); fetchUsers()
    } catch { /* ignore */ }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Eliminar este usuario?")) return
    await fetch(`/api/usuarios/${id}`, { method: "DELETE" })
    fetchUsers()
  }

  const filtered = users.filter(u =>
    (u.name || "").toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  const roleColor = (r: string) => {
    const map: Record<string, string> = { ADMIN: "destructive", ASESOR: "default", CLIENTE: "secondary" }
    return map[r] || "secondary"
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Gestion de Usuarios</h1>
        <Button onClick={openCreate} className="gradient-bg border-0 text-white"><Plus className="h-4 w-4 mr-2" /> Nuevo Usuario</Button>
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" /> Usuarios</CardTitle>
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
                  <TableHead>Nombre</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Rol</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(u => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name || "-"}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell><Badge variant={roleColor(u.role) as "default" | "secondary" | "destructive" | "outline"}>{u.role}</Badge></TableCell>
                    <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => openEdit(u)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(u.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No se encontraron usuarios</TableCell></TableRow>}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingId ? "Editar" : "Nuevo"} Usuario</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Nombre</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
            <div className="space-y-2"><Label>Contrasena {editingId ? "(dejar vacio para mantener)" : ""}</Label><Input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required={!editingId} /></div>
            <div className="space-y-2">
              <Label>Rol</Label>
              <Select value={form.role} onValueChange={v => setForm({ ...form, role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{roles.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving} className="gradient-bg border-0 text-white">{saving ? "Guardando..." : "Guardar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
