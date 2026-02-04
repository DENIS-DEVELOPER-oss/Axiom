import { Target, Eye, Award, Users } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const values = [
  { icon: Target, title: "Mision", description: "Impulsar la investigacion cientifica en Latinoamerica a traves de asesoria de calidad y formacion continua." },
  { icon: Eye, title: "Vision", description: "Ser el referente principal en asesoria cientifica y academica en la region." },
  { icon: Award, title: "Excelencia", description: "Cada proyecto es tratado con los mas altos estandares de calidad y rigor cientifico." },
  { icon: Users, title: "Compromiso", description: "Nos comprometemos con el exito de cada investigador, brindando acompanamiento personalizado." },
]

export default function AboutPage() {
  return (
    <div className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">Sobre <span className="gradient-text">SYNIA LAB</span></h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Somos un equipo multidisciplinario de investigadores y academicos comprometidos con el avance cientifico.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {values.map((v, i) => (
            <Card key={i} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-lg gradient-bg flex items-center justify-center mb-4"><v.icon className="h-6 w-6 text-white" /></div>
                <h3 className="text-xl font-semibold mb-2">{v.title}</h3>
                <p className="text-muted-foreground">{v.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="bg-muted/30 rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-2xl font-bold mb-4">Nuestros Numeros</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div><p className="text-3xl font-bold gradient-text">+200</p><p className="text-sm text-muted-foreground">Tesis asesoradas</p></div>
            <div><p className="text-3xl font-bold gradient-text">+50</p><p className="text-sm text-muted-foreground">Articulos publicados</p></div>
            <div><p className="text-3xl font-bold gradient-text">+1000</p><p className="text-sm text-muted-foreground">Estudiantes formados</p></div>
            <div><p className="text-3xl font-bold gradient-text">5</p><p className="text-sm text-muted-foreground">Anos de experiencia</p></div>
          </div>
        </div>
      </div>
    </div>
  )
}
