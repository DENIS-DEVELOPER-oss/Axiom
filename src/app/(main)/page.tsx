import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  FileText,
  GraduationCap,
  Users,
  Star,
  Microscope,
  FlaskConical,
  Atom,
  TrendingUp,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

const services = [
  {
    icon: GraduationCap,
    title: "Asesoria de Tesis",
    description:
      "Acompanamiento integral en tesis de pregrado y posgrado con rigor metodologico y enfoque personalizado.",
    accent: "from-teal-500/20 to-emerald-500/20",
    iconBg: "bg-teal-500/10 text-teal-600",
  },
  {
    icon: FileText,
    title: "Articulos Cientificos",
    description:
      "Redaccion y publicacion en revistas indexadas Scopus, Web of Science y otras bases de alto impacto.",
    accent: "from-amber-500/20 to-orange-500/20",
    iconBg: "bg-amber-500/10 text-amber-600",
  },
  {
    icon: BookOpen,
    title: "Cursos Especializados",
    description:
      "Formacion avanzada en metodologia de investigacion, estadistica aplicada y redaccion cientifica.",
    accent: "from-blue-500/20 to-indigo-500/20",
    iconBg: "bg-blue-500/10 text-blue-600",
  },
  {
    icon: Users,
    title: "Consultoria Institucional",
    description:
      "Asesoria estrategica para instituciones academicas y grupos de investigacion multidisciplinarios.",
    accent: "from-violet-500/20 to-purple-500/20",
    iconBg: "bg-violet-500/10 text-violet-600",
  },
]

const stats = [
  { number: "200+", label: "Tesis Asesoradas", icon: GraduationCap },
  { number: "50+", label: "Articulos Publicados", icon: FileText },
  { number: "1,000+", label: "Estudiantes Formados", icon: Users },
  { number: "95%", label: "Tasa de Aprobacion", icon: TrendingUp },
]

const testimonials = [
  {
    name: "Dr. Juan Perez",
    role: "Investigador UNMSM",
    text: "Gracias a SYNIA LAB logre publicar mi primer articulo en Scopus Q2. El acompanamiento fue excepcional en cada etapa del proceso.",
    rating: 5,
  },
  {
    name: "Lic. Ana Torres",
    role: "Tesista UNI",
    text: "La asesoria fue clave para defender mi tesis con excelencia. La metodologia y estructura que me brindaron marcaron la diferencia.",
    rating: 5,
  },
  {
    name: "Mg. Carlos Ruiz",
    role: "Docente PUCP",
    text: "Los cursos de metodologia son de altisima calidad. Mis estudiantes mejoraron notablemente sus competencias investigativas.",
    rating: 5,
  },
]

export default function HomePage() {
  return (
    <>
      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden min-h-[90vh] flex items-center">
        {/* Background layers */}
        <div className="absolute inset-0 gradient-bg-hero" />
        <div className="absolute inset-0 dot-pattern" />

        {/* Decorative elements */}
        <div className="absolute top-20 right-[15%] w-72 h-72 rounded-full bg-primary/5 blur-3xl animate-float" />
        <div
          className="absolute bottom-20 left-[10%] w-96 h-96 rounded-full bg-gold/5 blur-3xl animate-float"
          style={{ animationDelay: "2s" }}
        />

        {/* Molecular decorations */}
        <div className="absolute top-32 right-[20%] hidden lg:block">
          <svg width="120" height="120" viewBox="0 0 120 120" className="opacity-10 text-primary">
            <circle cx="60" cy="20" r="4" fill="currentColor" />
            <circle cx="100" cy="60" r="4" fill="currentColor" />
            <circle cx="60" cy="100" r="4" fill="currentColor" />
            <circle cx="20" cy="60" r="4" fill="currentColor" />
            <line x1="60" y1="20" x2="100" y2="60" stroke="currentColor" strokeWidth="1" />
            <line x1="100" y1="60" x2="60" y2="100" stroke="currentColor" strokeWidth="1" />
            <line x1="60" y1="100" x2="20" y2="60" stroke="currentColor" strokeWidth="1" />
            <line x1="20" y1="60" x2="60" y2="20" stroke="currentColor" strokeWidth="1" />
          </svg>
        </div>

        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-4xl">
            {/* Overline badge */}
            <div className="animate-fade-in-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-sm text-primary font-medium mb-8">
              <FlaskConical className="h-3.5 w-3.5" />
              Plataforma de Investigacion Cientifica
            </div>

            {/* Main headline */}
            <h1 className="animate-fade-in-up stagger-1">
              <span className="block text-5xl sm:text-6xl lg:text-7xl font-display font-bold tracking-tight text-foreground leading-[1.1]">
                Impulsamos tu
              </span>
              <span className="block text-5xl sm:text-6xl lg:text-7xl font-display font-bold tracking-tight mt-2 leading-[1.1]">
                <span className="gradient-text">Investigacion</span>
              </span>
              <span className="block text-5xl sm:text-6xl lg:text-7xl font-display font-bold tracking-tight mt-2 leading-[1.1]">
                <span className="gradient-text">Cientifica</span>
              </span>
            </h1>

            {/* Subheadline */}
            <p className="animate-fade-in-up stagger-3 text-lg sm:text-xl text-muted-foreground max-w-2xl mt-8 leading-relaxed text-pretty">
              Asesoria integral en tesis, articulos cientificos y formacion
              academica de alto nivel. Conectamos rigor metodologico con
              resultados tangibles.
            </p>

            {/* CTA */}
            <div className="animate-fade-in-up stagger-4 flex flex-col sm:flex-row gap-4 mt-10">
              <Link href="/services">
                <Button
                  size="lg"
                  className="gradient-bg border-0 text-white hover:opacity-90 px-8 h-12 text-base shadow-lg shadow-primary/20"
                >
                  Explorar Servicios
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 text-base px-8 border-border/60 hover:border-primary/40 hover:bg-primary/5"
                >
                  Agendar Consulta
                </Button>
              </Link>
            </div>

            {/* Trust signals */}
            <div className="animate-fade-in stagger-6 mt-16 flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex -space-x-2">
                {[
                  "bg-teal-500",
                  "bg-amber-500",
                  "bg-blue-500",
                  "bg-violet-500",
                ].map((color, i) => (
                  <div
                    key={i}
                    className={`w-8 h-8 rounded-full ${color} border-2 border-background flex items-center justify-center text-white text-xs font-bold`}
                  >
                    {["JP", "AT", "CR", "MG"][i]}
                  </div>
                ))}
              </div>
              <span className="border-l pl-6">
                Mas de <strong className="text-foreground">1,000 investigadores</strong> confian en nosotros
              </span>
            </div>
          </div>
        </div>

        {/* Bottom gradient fade */}
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </section>

      {/* ─── Stats Bar ─── */}
      <section className="relative py-16 border-y bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {stats.map((stat, i) => (
              <div
                key={i}
                className="text-center animate-fade-in-up"
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 mb-3">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
                <p className="text-3xl sm:text-4xl font-display font-bold text-foreground tracking-tight">
                  {stat.number}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Services ─── */}
      <section className="py-24 sm:py-32 relative">
        <div className="absolute inset-0 grid-pattern opacity-50" />
        <div className="container mx-auto px-4 sm:px-6 relative">
          {/* Section header */}
          <div className="max-w-2xl mb-16">
            <p className="text-sm font-semibold text-primary tracking-wider uppercase mb-3">
              Servicios
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground tracking-tight">
              Soluciones completas para tu
              <br />
              desarrollo cientifico
            </h2>
            <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
              Cada servicio esta disenado para maximizar el impacto de tu
              investigacion con estandares internacionales.
            </p>
          </div>

          {/* Cards grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {services.map((service, i) => (
              <Card
                key={i}
                className="card-elevated card-interactive group border-border/50 bg-card"
              >
                <CardContent className="p-8">
                  <div className="flex items-start gap-5">
                    <div
                      className={`shrink-0 w-14 h-14 rounded-xl ${service.iconBg} flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3`}
                    >
                      <service.icon className="h-7 w-7" />
                    </div>
                    <div className="space-y-2 min-w-0">
                      <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                        {service.title}
                      </h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        {service.description}
                      </p>
                      <div className="pt-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                          Conocer mas
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section className="py-24 sm:py-32 bg-muted/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/3 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

        <div className="container mx-auto px-4 sm:px-6 relative">
          {/* Section header */}
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-sm font-semibold text-primary tracking-wider uppercase mb-3">
              Testimonios
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground tracking-tight">
              Lo que dicen nuestros clientes
            </h2>
            <p className="text-muted-foreground mt-4 text-lg">
              Historias de exito de quienes confiaron en nuestro equipo
            </p>
          </div>

          {/* Testimonial cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {testimonials.map((t, i) => (
              <Card
                key={i}
                className="card-elevated border-border/50 bg-card relative"
              >
                <CardContent className="p-8">
                  {/* Quote mark */}
                  <div className="text-5xl font-display font-bold text-primary/10 leading-none mb-4">
                    &ldquo;
                  </div>

                  {/* Stars */}
                  <div className="flex gap-1 mb-5">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star
                        key={j}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>

                  {/* Quote */}
                  <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                    {t.text}
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                    <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center text-white text-sm font-bold shrink-0">
                      {t.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {t.name}
                      </p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Process ─── */}
      <section className="py-24 sm:py-32 relative">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-sm font-semibold text-primary tracking-wider uppercase mb-3">
              Proceso
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground tracking-tight">
              Como trabajamos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: "01",
                icon: Microscope,
                title: "Diagnostico",
                desc: "Evaluamos tu proyecto, identificamos necesidades y definimos la ruta metodologica mas adecuada.",
              },
              {
                step: "02",
                icon: FlaskConical,
                title: "Desarrollo",
                desc: "Ejecutamos el plan con acompanamiento continuo, revisiones periodicas y retroalimentacion experta.",
              },
              {
                step: "03",
                icon: Atom,
                title: "Resultados",
                desc: "Entregamos resultados de calidad: tesis aprobadas, articulos publicados, competencias adquiridas.",
              },
            ].map((item, i) => (
              <div key={i} className="text-center group">
                <div className="relative inline-block mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center mx-auto group-hover:bg-primary/10 transition-colors duration-300">
                    <item.icon className="h-7 w-7 text-primary" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full gradient-bg text-white text-xs font-bold flex items-center justify-center shadow-sm">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-24 sm:py-32 relative overflow-hidden">
        <div className="absolute inset-0 gradient-bg opacity-95" />
        <div className="absolute inset-0 dot-pattern opacity-10" />

        <div className="container mx-auto px-4 sm:px-6 relative z-10 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
              Comienza tu proyecto de
              <br />
              investigacion hoy
            </h2>
            <p className="text-lg text-white/80 mt-6 leading-relaxed">
              Agenda una consulta gratuita y descubre como podemos transformar
              tu investigacion en resultados de impacto.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
              <Link href="/contact">
                <Button
                  size="lg"
                  className="bg-white text-primary hover:bg-white/90 px-8 h-12 text-base font-semibold shadow-lg"
                >
                  Solicitar Consulta Gratuita
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/courses">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10 px-8 h-12 text-base"
                >
                  Ver Cursos
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
