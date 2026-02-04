import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"
import { articuloSchema } from "@/lib/validations/articulo"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "articles:read")) return forbiddenResponse()

    const { id } = await params

    const articulo = await prisma.articulo.findFirst({
      where: { id, organizationId: user.organizationId },
      include: {
        articulosUsuario: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    })

    if (!articulo) return notFoundResponse("Artículo")

    return NextResponse.json(articulo)
  } catch (error) {
    console.error("Error fetching articulo:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "articles:write")) return forbiddenResponse()

    const { id } = await params
    const body = await request.json()
    const validation = articuloSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const existing = await prisma.articulo.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!existing) return notFoundResponse("Artículo")

    const { publishedAt, ...rest } = validation.data

    const articulo = await prisma.articulo.update({
      where: { id },
      data: {
        ...rest,
        publishedAt: publishedAt ? new Date(publishedAt) : null,
      },
    })

    return NextResponse.json(articulo)
  } catch (error) {
    console.error("Error updating articulo:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "articles:delete")) return forbiddenResponse()

    const { id } = await params

    const existing = await prisma.articulo.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!existing) return notFoundResponse("Artículo")

    await prisma.articulo.delete({ where: { id } })

    return NextResponse.json({ message: "Artículo eliminado" })
  } catch (error) {
    console.error("Error deleting articulo:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
