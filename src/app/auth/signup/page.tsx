"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Beaker, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function SignUpPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    if (form.password !== form.confirmPassword) { setError("Las contrasenas no coinciden"); setLoading(false); return }
    if (form.password.length < 6) { setError("Minimo 6 caracteres"); setLoading(false); return }
    try {
      const res = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
      const data = await res.json()
      if (!res.ok) { setError(data.error || "Error al registrar"); return }
      router.push("/auth/signin")
    } catch { setError("Error al registrar") }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-bg"><Beaker className="h-6 w-6 text-white" /></div>
            <span className="text-2xl font-bold gradient-text">SYNIA LAB</span>
          </Link>
        </div>
        <Card>
          <CardHeader className="text-center"><CardTitle>Crear Cuenta</CardTitle><CardDescription>Registrate para acceder</CardDescription></CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
              <div className="space-y-2"><Label>Nombre</Label><Input placeholder="Tu nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="space-y-2"><Label>Email</Label><Input type="email" placeholder="tu@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
              <div className="space-y-2">
                <Label>Contrasena</Label>
                <div className="relative">
                  <Input type={showPassword ? "text" : "password"} placeholder="Minimo 6 caracteres" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2"><Label>Confirmar contrasena</Label><Input type="password" placeholder="Repite tu contrasena" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required /></div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full gradient-bg border-0 text-white" disabled={loading}>{loading ? "Registrando..." : "Crear Cuenta"}</Button>
              <p className="text-sm text-muted-foreground text-center">Ya tienes cuenta? <Link href="/auth/signin" className="text-primary hover:underline">Inicia sesion</Link></p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}
