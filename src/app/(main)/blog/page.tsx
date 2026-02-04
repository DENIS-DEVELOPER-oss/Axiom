import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "lucide-react"

export default async function BlogPage() {
  const articulos = await prisma.articulo.findMany({
    where: { status: "PUBLICADO" },
    include: { articulosUsuario: { include: { user: true } } },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">Nuestro <span className="gradient-text">Blog</span></h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Articulos, noticias y recursos sobre investigacion cientifica</p>
        </div>
        {articulos.length === 0 ? (
          <div className="text-center py-12"><p className="text-muted-foreground">Proximamente nuevos articulos.</p></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articulos.map((art) => (
              <Card key={art.id} className="hover:shadow-lg transition-all duration-300">
                <CardHeader>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2"><Calendar className="h-4 w-4" />{new Date(art.createdAt).toLocaleDateString("es-PE")}</div>
                  <CardTitle className="text-lg">{art.title}</CardTitle>
                  <CardDescription>{art.abstract}</CardDescription>
                </CardHeader>
                <CardContent>
                  {art.journal && <Badge variant="outline">{art.journal}</Badge>}
                  <div className="mt-3 text-xs text-muted-foreground">{art.articulosUsuario.map((au) => au.user.name).join(", ")}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
