import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const curso = await prisma.curso.findUnique({ where: { id } })
  if (!curso) return notFound()

  return (
    <div className="py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link href="/courses" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8"><ArrowLeft className="h-4 w-4" /> Volver a cursos</Link>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <Badge variant="secondary" className="mb-4">{curso.category || "General"}</Badge>
            <h1 className="text-3xl font-bold mb-4">{curso.title}</h1>
            <p className="text-muted-foreground mb-6">{curso.description}</p>
            {curso.content && <div className="prose max-w-none"><h2 className="text-xl font-semibold mb-3">Contenido del curso</h2><p className="whitespace-pre-wrap">{curso.content}</p></div>}
          </div>
          <div>
            <Card>
              <CardHeader><CardTitle className="text-2xl text-primary">{curso.price ? `S/ ${curso.price}` : "Gratuito"}</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {curso.duration && <div className="flex items-center gap-2 text-sm"><Clock className="h-4 w-4 text-muted-foreground" />{curso.duration}</div>}
                <Button className="w-full gradient-bg border-0 text-white">Inscribirse</Button>
                <Link href="/contact"><Button variant="outline" className="w-full">Consultar</Button></Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
