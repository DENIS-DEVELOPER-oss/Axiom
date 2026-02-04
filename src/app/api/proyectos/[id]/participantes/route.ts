import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "projects:read")) return forbiddenResponse()

    const { id } = await params

    const project = await prisma.project.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!project) return notFoundResponse("Proyecto")

    const participants = await prisma.proyectoParticipante.findMany({
      where: { projectId: id },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(participants)
  } catch (error) {
    console.error("Error fetching participants:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "projects:write")) return forbiddenResponse()

    const { id } = await params
    const body = await request.json()
    const { userId } = body

    if (!userId) {
      return NextResponse.json({ error: "userId requerido" }, { status: 400 })
    }

    const project = await prisma.project.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!project) return notFoundResponse("Proyecto")

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!targetUser) return notFoundResponse("Usuario")

    const participant = await prisma.proyectoParticipante.create({
      data: {
        projectId: id,
        userId,
        canAccessCertificate: project.status === "CONCLUIDO",
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    })

    return NextResponse.json(participant, { status: 201 })
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json({ error: "El usuario ya es participante" }, { status: 409 })
    }
    console.error("Error adding participant:", error)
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
    if (!hasPermission(user.role as any, "projects:write")) return forbiddenResponse()

    const { id } = await params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "userId requerido" }, { status: 400 })
    }

    const project = await prisma.project.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!project) return notFoundResponse("Proyecto")

    await prisma.proyectoParticipante.delete({
      where: { projectId_userId: { projectId: id, userId } },
    })

    return NextResponse.json({ message: "Participante eliminado" })
  } catch (error) {
    console.error("Error removing participant:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
