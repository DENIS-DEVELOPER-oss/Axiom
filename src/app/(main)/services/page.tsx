import { GraduationCap, FileText, BookOpen, Users, CheckCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

const services = [
  { icon: GraduationCap, title: "Asesoria de Tesis", description: "Acompanamiento completo desde la formulacion del problema hasta la sustentacion.", features: ["Eleccion del tema", "Marco teorico", "Metodologia", "Analisis de datos", "Revision APA/Vancouver", "Preparacion para sustentacion"] },
  { icon: FileText, title: "Articulos Cientificos", description: "Redaccion y publicacion en revistas indexadas internacionales.", features: ["Articulos originales", "Revisiones sistematicas", "Meta-analisis", "Cartas al editor", "Revision por pares", "Traduccion cientifica"] },
  { icon: BookOpen, title: "Cursos y Capacitaciones", description: "Programas formativos en investigacion y redaccion cientifica.", features: ["Metodologia de investigacion", "Estadistica aplicada", "SPSS / R / Python", "Redaccion cientifica", "Normas APA 7ma ed.", "Gestores bibliograficos"] },
  { icon: Users, title: "Consultoria Institucional", description: "Soluciones para universidades y centros de investigacion.", features: ["Diagnostico institucional", "Planes de investigacion", "Formacion docente", "Lineas de investigacion", "Indicadores RENACYT", "Gestion de proyectos"] },
]

export default function ServicesPage() {
  return (
    <div className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">Nuestros <span className="gradient-text">Servicios</span></h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Soluciones integrales para impulsar tu carrera academica y cientifica</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map((service, i) => (
            <Card key={i} className="hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <div className="h-14 w-14 rounded-lg gradient-bg flex items-center justify-center mb-4"><service.icon className="h-7 w-7 text-white" /></div>
                <CardTitle className="text-xl">{service.title}</CardTitle>
                <CardDescription className="text-base">{service.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">{service.features.map((f, j) => <li key={j} className="flex items-center gap-2 text-sm"><CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />{f}</li>)}</ul>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="text-center mt-16"><Link href="/contact"><Button size="lg" className="gradient-bg border-0 text-white">Solicitar Informacion</Button></Link></div>
      </div>
    </div>
  )
}
