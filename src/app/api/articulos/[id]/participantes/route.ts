import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "articles:write")) return forbiddenResponse()

    const { id } = await params
    const body = await request.json()
    const { userId, role: participantRole } = body

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      )
    }

    // Verify the articulo belongs to the user's organization
    const articulo = await prisma.articulo.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!articulo) return notFoundResponse("Artículo")

    // Verify the target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!targetUser) return notFoundResponse("Usuario")

    // Check if already participating
    const existingParticipation = await prisma.articuloUsuario.findUnique({
      where: {
        articuloId_userId: {
          articuloId: id,
          userId,
        },
      },
    })

    if (existingParticipation) {
      return NextResponse.json(
        { error: "El usuario ya participa en este artículo" },
        { status: 409 }
      )
    }

    const participation = await prisma.articuloUsuario.create({
      data: {
        articuloId: id,
        userId,
        role: participantRole || "AUTOR",
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        articulo: { select: { id: true, title: true } },
      },
    })

    return NextResponse.json(participation, { status: 201 })
  } catch (error) {
    console.error("Error adding participant:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
