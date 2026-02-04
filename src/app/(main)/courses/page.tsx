import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock } from "lucide-react"
import Link from "next/link"

export default async function CoursesPage() {
  const cursos = await prisma.curso.findMany({ where: { status: "PUBLICADO" }, orderBy: { createdAt: "desc" } })

  return (
    <div className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">Cursos <span className="gradient-text">Especializados</span></h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Formacion de calidad para potenciar tus habilidades en investigacion</p>
        </div>
        {cursos.length === 0 ? (
          <div className="text-center py-12"><p className="text-muted-foreground">Proximamente nuevos cursos disponibles.</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cursos.map((curso) => (
              <Card key={curso.id} className="flex flex-col hover:shadow-lg transition-all duration-300">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <Badge variant="secondary">{curso.category || "General"}</Badge>
                    {curso.price && <span className="text-lg font-bold text-primary">S/ {curso.price}</span>}
                  </div>
                  <CardTitle className="text-lg mt-2">{curso.title}</CardTitle>
                  <CardDescription>{curso.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  {curso.duration && <div className="flex items-center gap-1 text-sm text-muted-foreground"><Clock className="h-4 w-4" />{curso.duration}</div>}
                </CardContent>
                <CardFooter><Link href={`/courses/${curso.id}`} className="w-full"><Button className="w-full" variant="outline">Ver Detalles</Button></Link></CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
