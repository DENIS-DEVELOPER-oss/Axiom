import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"
import { projectSchema } from "@/lib/validations/project"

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
      include: {
        user: { select: { id: true, name: true, email: true } },
        tasks: {
          orderBy: { createdAt: "desc" },
          include: {
            assignee: { select: { id: true, name: true } },
          },
        },
        documents: {
          orderBy: { createdAt: "desc" },
          include: {
            user: { select: { id: true, name: true } },
          },
        },
        participants: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
        payments: {
          orderBy: { createdAt: "desc" },
          include: {
            user: { select: { id: true, name: true } },
          },
        },
      },
    })

    if (!project) return notFoundResponse("Proyecto")

    return NextResponse.json(project)
  } catch (error) {
    console.error("Error fetching project:", error)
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
    if (!hasPermission(user.role as any, "projects:write")) return forbiddenResponse()

    const { id } = await params
    const body = await request.json()
    const validation = projectSchema.partial().safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const existing = await prisma.project.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!existing) return notFoundResponse("Proyecto")

    const { startDate, endDate, ...rest } = validation.data

    const updateData: any = { ...rest }
    if (startDate !== undefined) updateData.startDate = startDate ? new Date(startDate) : null
    if (endDate !== undefined) updateData.endDate = endDate ? new Date(endDate) : null

    const project = await prisma.project.update({
      where: { id },
      data: updateData,
      include: {
        user: { select: { id: true, name: true } },
      },
    })

    // Auto-grant certificate access when status changes to CONCLUIDO
    if (rest.status === "CONCLUIDO" && existing.status !== "CONCLUIDO") {
      await prisma.proyectoParticipante.updateMany({
        where: { projectId: id },
        data: { canAccessCertificate: true },
      })
    }

    return NextResponse.json(project)
  } catch (error) {
    console.error("Error updating project:", error)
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
    if (!hasPermission(user.role as any, "projects:delete")) return forbiddenResponse()

    const { id } = await params

    const existing = await prisma.project.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!existing) return notFoundResponse("Proyecto")

    await prisma.project.delete({ where: { id } })

    return NextResponse.json({ message: "Proyecto eliminado" })
  } catch (error) {
    console.error("Error deleting project:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
