import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; seccionId: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "courses:write")) return forbiddenResponse()

    const { id, seccionId } = await params

    const curso = await prisma.curso.findFirst({
      where: { id, organizationId: user.organizationId },
    })
    if (!curso) return notFoundResponse("Curso")

    const existing = await prisma.cursoSeccion.findFirst({
      where: { id: seccionId, cursoId: id },
    })
    if (!existing) return notFoundResponse("Seccion")

    const body = await request.json()
    const { title, position } = body

    const seccion = await prisma.cursoSeccion.update({
      where: { id: seccionId },
      data: {
        ...(title !== undefined && { title }),
        ...(position !== undefined && { position }),
      },
      include: {
        lecciones: {
          orderBy: { position: "asc" },
        },
      },
    })

    return NextResponse.json(seccion)
  } catch (error) {
    console.error("Error updating seccion:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; seccionId: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "courses:delete")) return forbiddenResponse()

    const { id, seccionId } = await params

    const curso = await prisma.curso.findFirst({
      where: { id, organizationId: user.organizationId },
    })
    if (!curso) return notFoundResponse("Curso")

    const existing = await prisma.cursoSeccion.findFirst({
      where: { id: seccionId, cursoId: id },
    })
    if (!existing) return notFoundResponse("Seccion")

    await prisma.cursoSeccion.delete({ where: { id: seccionId } })

    return NextResponse.json({ message: "Seccion eliminada" })
  } catch (error) {
    console.error("Error deleting seccion:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
