"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import {
  LayoutDashboard, Users, FolderKanban, ListTodo,
  BookOpen, ChevronLeft, ChevronRight, LogOut,
  FlaskConical, Menu, X, CreditCard
} from "lucide-react"
import { cn } from "@/lib/utils"

interface SidebarProps {
  role?: string
}

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/usuarios", label: "Usuarios", icon: Users },
  { href: "/admin/proyectos", label: "Proyectos", icon: FolderKanban },
  { href: "/admin/cursos", label: "Cursos", icon: BookOpen },
  { href: "/admin/pagos", label: "Pagos", icon: CreditCard },
]

const asesorLinks = [
  { href: "/asesor", label: "Dashboard", icon: LayoutDashboard },
  { href: "/asesor/proyectos", label: "Proyectos", icon: FolderKanban },
  { href: "/asesor/tareas", label: "Tareas", icon: ListTodo },
]

const clienteLinks = [
  { href: "/cliente", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cliente/proyectos", label: "Mis Proyectos", icon: FolderKanban },
  { href: "/cliente/cursos", label: "Mis Cursos", icon: BookOpen },
]

export function Sidebar({ role }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const { data: session } = useSession()

  const userRole = role || session?.user?.role || "ADMIN"
  const links = userRole === "CLIENTE" ? clienteLinks : userRole === "ASESOR" ? asesorLinks : adminLinks

  const sidebarContent = (
    <>
      {/* Header */}
      <div className="flex items-center gap-2.5 px-4 h-16 border-b border-sidebar-border shrink-0">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-bg shrink-0 shadow-sm shadow-primary/10">
          <FlaskConical className="h-4 w-4 text-white" />
        </div>
        {!collapsed && (
          <span className="font-display font-bold tracking-tight gradient-text whitespace-nowrap">
            SYNIA LAB
          </span>
        )}
      </div>

      {/* Role badge */}
      {!collapsed && (
        <div className="px-4 py-3 border-b border-sidebar-border">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-semibold tracking-wider uppercase gradient-bg text-white">
            {userRole}
          </span>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const isActive = pathname === link.href ||
            (link.href !== "/admin" && link.href !== "/asesor" && link.href !== "/cliente" && pathname.startsWith(link.href))
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-primary/10 text-primary shadow-sm"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <link.icon className={cn("h-[18px] w-[18px] shrink-0", isActive && "text-primary")} />
              {!collapsed && <span>{link.label}</span>}
              {isActive && !collapsed && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="px-3 py-4 border-t border-sidebar-border space-y-2 shrink-0">
        {!collapsed && session?.user && (
          <div className="px-3 py-2 rounded-lg bg-sidebar-accent/50">
            <p className="text-sm font-medium truncate text-sidebar-foreground">
              {session.user.name}
            </p>
            <p className="text-xs text-muted-foreground truncate mt-0.5">
              {session.user.email}
            </p>
          </div>
        )}
        <button
          onClick={() => signOut({ callbackUrl: "/auth/signin" })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors w-full"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>Cerrar Sesion</span>}
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 p-2.5 bg-background rounded-xl border border-border/60 shadow-sm hover:bg-accent transition-colors"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Menu"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar */}
      <aside className={cn(
        "md:hidden fixed inset-y-0 left-0 z-40 w-64 bg-sidebar border-r border-sidebar-border flex flex-col transform transition-transform duration-300 ease-out",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside className={cn(
        "hidden md:flex flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300 ease-out shrink-0 relative",
        collapsed ? "w-[68px]" : "w-64"
      )}>
        {sidebarContent}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute top-[72px] -right-3 h-6 w-6 rounded-full border border-border bg-background flex items-center justify-center shadow-sm hover:bg-accent hover:border-primary/30 transition-colors"
          aria-label={collapsed ? "Expandir sidebar" : "Colapsar sidebar"}
        >
          {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </button>
      </aside>
    </>
  )
}
