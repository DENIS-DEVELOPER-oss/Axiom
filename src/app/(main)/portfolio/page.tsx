import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const projects = [
  { title: "Impacto de IA en Educacion Superior", type: "Tesis Doctoral", status: "Completado", description: "Investigacion sobre el impacto de la inteligencia artificial en universidades peruanas." },
  { title: "Machine Learning en Salud Publica", type: "Articulo Scopus Q1", status: "Publicado", description: "Aplicaciones de aprendizaje automatico para prediccion de brotes epidemiologicos." },
  { title: "Gobierno Digital en Municipalidades", type: "Tesis Maestria", status: "Completado", description: "Analisis del nivel de implementacion del gobierno digital en gobiernos locales." },
  { title: "Factores de Desercion Universitaria", type: "Articulo WoS", status: "Publicado", description: "Estudio de los factores que influyen en la desercion estudiantil universitaria." },
  { title: "Innovacion en PYMES Tecnologicas", type: "Consultoria", status: "Completado", description: "Diagnostico y plan de innovacion para cluster de empresas tecnologicas." },
  { title: "Competencias Digitales Docentes", type: "Tesis Pregrado", status: "Completado", description: "Evaluacion de competencias digitales en docentes de educacion basica." },
]

export default function PortfolioPage() {
  return (
    <div className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">Nuestro <span className="gradient-text">Portafolio</span></h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Proyectos destacados que reflejan nuestro compromiso con la excelencia investigativa</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, i) => (
            <Card key={i} className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="flex justify-between items-start"><Badge variant="secondary">{project.type}</Badge><Badge variant="success">{project.status}</Badge></div>
                <CardTitle className="text-lg mt-2">{project.title}</CardTitle>
              </CardHeader>
              <CardContent><CardDescription>{project.description}</CardDescription></CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
