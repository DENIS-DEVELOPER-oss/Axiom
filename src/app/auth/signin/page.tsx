"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { FlaskConical, Eye, EyeOff, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function SignInPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      })
      if (result?.error) {
        setError("Credenciales incorrectas. Verifica tu email y contrasena.")
      } else if (result?.ok) {
        const sessionRes = await fetch("/api/auth/session")
        const session = await sessionRes.json()
        const role = session?.user?.role || "CLIENTE"
        const redirectMap: Record<string, string> = {
          ADMIN: "/admin",
          ASESOR: "/asesor",
          CLIENTE: "/cliente",
        }
        router.push(redirectMap[role] || "/cliente")
        router.refresh()
      }
    } catch {
      setError("Error al iniciar sesion")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      {/* Left panel - decorative */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative gradient-bg items-center justify-center p-12">
        <div className="absolute inset-0 dot-pattern opacity-10" />
        <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-white/5 blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-white/5 blur-3xl" />

        <div className="relative z-10 max-w-lg text-white">
          <div className="flex items-center gap-3 mb-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm border border-white/20">
              <FlaskConical className="h-6 w-6" />
            </div>
            <span className="text-2xl font-display font-bold tracking-tight">
              SYNIA LAB
            </span>
          </div>

          <h2 className="text-4xl xl:text-5xl font-display font-bold leading-tight tracking-tight">
            Potencia tu investigacion cientifica
          </h2>
          <p className="text-lg text-white/70 mt-6 leading-relaxed">
            Accede a herramientas de gestion de proyectos, seguimiento de tesis,
            cursos especializados y mas.
          </p>

          <div className="mt-12 space-y-4">
            {[
              "Gestion integral de proyectos de investigacion",
              "Seguimiento de tesis y articulos cientificos",
              "Cursos y formacion academica especializada",
            ].map((feature, i) => (
              <div
                key={i}
                className="flex items-center gap-3 text-sm text-white/80"
              >
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
                {feature}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 bg-background">
        <div className="w-full max-w-[420px]">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-10">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-bg shadow-sm shadow-primary/20">
                <FlaskConical className="h-5 w-5 text-white" />
              </div>
              <span className="text-2xl font-display font-bold tracking-tight gradient-text">
                SYNIA LAB
              </span>
            </Link>
          </div>

          <Card className="border-border/50 shadow-xl shadow-black/[0.03]">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-2xl font-display font-bold tracking-tight">
                Iniciar Sesion
              </CardTitle>
              <CardDescription className="mt-1.5">
                Ingresa tus credenciales para acceder
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-5 pt-4">
                {error && (
                  <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3.5 text-sm text-destructive animate-fade-in">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label
                    htmlFor="email"
                    className="text-sm font-medium"
                  >
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="tu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-11 border-border/60 focus:border-primary/40"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="password"
                    className="text-sm font-medium"
                  >
                    Contrasena
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="********"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-11 pr-10 border-border/60 focus:border-primary/40"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Ocultar contrasena" : "Mostrar contrasena"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-5 pt-2">
                <Button
                  type="submit"
                  className="w-full h-11 gradient-bg border-0 text-white shadow-sm shadow-primary/20 hover:opacity-90 text-base font-medium"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Ingresando...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Iniciar Sesion
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>

                <p className="text-sm text-muted-foreground text-center">
                  No tienes cuenta?{" "}
                  <Link
                    href="/auth/signup"
                    className="text-primary font-medium hover:underline underline-offset-4"
                  >
                    Registrate
                  </Link>
                </p>
              </CardFooter>
            </form>
          </Card>

          {/* Demo credentials */}
          <div className="mt-6 p-4 rounded-lg border border-border/50 bg-muted/30">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Credenciales de prueba
            </p>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>
                <span className="font-medium text-foreground">Admin:</span>{" "}
                admin@synialab.com / admin123
              </p>
              <p>
                <span className="font-medium text-foreground">Asesor:</span>{" "}
                asesor@synialab.com / asesor123
              </p>
              <p>
                <span className="font-medium text-foreground">Cliente:</span>{" "}
                cliente@synialab.com / cliente123
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
