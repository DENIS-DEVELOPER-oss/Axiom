import Link from "next/link"
import { FlaskConical, Mail, Phone, MapPin, ArrowUpRight } from "lucide-react"

const serviceLinks = [
  { href: "/services", label: "Asesoria de Tesis" },
  { href: "/services", label: "Articulos Cientificos" },
  { href: "/services", label: "Consultoria" },
  { href: "/courses", label: "Cursos Online" },
]

const navLinks = [
  { href: "/about", label: "Nosotros" },
  { href: "/portfolio", label: "Portafolio" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contacto" },
]

export function Footer() {
  return (
    <footer className="relative bg-foreground text-background overflow-hidden">
      {/* Subtle pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute inset-0 dot-pattern" style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)" }} />
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-16 relative">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">
          {/* Brand */}
          <div className="md:col-span-4 space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-bg">
                <FlaskConical className="h-[18px] w-[18px] text-white" />
              </div>
              <span className="text-xl font-display font-bold tracking-tight">
                SYNIA LAB
              </span>
            </div>
            <p className="text-sm leading-relaxed opacity-60 max-w-xs">
              Soluciones integrales en investigacion cientifica, asesoria de
              tesis y publicacion de articulos. Impulsamos el conocimiento
              cientifico en America Latina.
            </p>
          </div>

          {/* Services */}
          <div className="md:col-span-2 md:col-start-6">
            <h3 className="text-sm font-semibold tracking-wider uppercase opacity-40 mb-5">
              Servicios
            </h3>
            <ul className="space-y-3">
              {serviceLinks.map((link, i) => (
                <li key={i}>
                  <Link
                    href={link.href}
                    className="text-sm opacity-60 hover:opacity-100 transition-opacity inline-flex items-center gap-1 group"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3 w-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Links */}
          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold tracking-wider uppercase opacity-40 mb-5">
              Enlaces
            </h3>
            <ul className="space-y-3">
              {navLinks.map((link, i) => (
                <li key={i}>
                  <Link
                    href={link.href}
                    className="text-sm opacity-60 hover:opacity-100 transition-opacity inline-flex items-center gap-1 group"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3 w-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold tracking-wider uppercase opacity-40 mb-5">
              Contacto
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5 opacity-60">
                <Mail className="h-4 w-4 shrink-0" />
                info@synialab.com
              </li>
              <li className="flex items-center gap-2.5 opacity-60">
                <Phone className="h-4 w-4 shrink-0" />
                +51 999 000 000
              </li>
              <li className="flex items-center gap-2.5 opacity-60">
                <MapPin className="h-4 w-4 shrink-0" />
                Lima, Peru
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-background/10 mt-12 pt-8">
          <p className="text-xs opacity-40">
            &copy; {new Date().getFullYear()} SYNIA LAB. Todos los derechos
            reservados.
          </p>
          <div className="flex items-center gap-1 text-xs opacity-40">
            <span>Hecho con</span>
            <span className="inline-block w-3 h-3 rounded-full gradient-bg" />
            <span>en Peru</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
