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
  { params }: { params: Promise<{ id: string; seccionId: string; leccionId: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "courses:write")) return forbiddenResponse()

    const { id, seccionId, leccionId } = await params

    const curso = await prisma.curso.findFirst({
      where: { id, organizationId: user.organizationId },
    })
    if (!curso) return notFoundResponse("Curso")

    const seccion = await prisma.cursoSeccion.findFirst({
      where: { id: seccionId, cursoId: id },
    })
    if (!seccion) return notFoundResponse("Seccion")

    const existing = await prisma.cursoLeccion.findFirst({
      where: { id: leccionId, seccionId },
    })
    if (!existing) return notFoundResponse("Leccion")

    const body = await request.json()
    const { title, type, content, duration, position, isFree } = body

    const leccion = await prisma.cursoLeccion.update({
      where: { id: leccionId },
      data: {
        ...(title !== undefined && { title }),
        ...(type !== undefined && { type }),
        ...(content !== undefined && { content }),
        ...(duration !== undefined && { duration: duration ? Number(duration) : null }),
        ...(position !== undefined && { position }),
        ...(isFree !== undefined && { isFree }),
      },
    })

    return NextResponse.json(leccion)
  } catch (error) {
    console.error("Error updating leccion:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; seccionId: string; leccionId: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "courses:delete")) return forbiddenResponse()

    const { id, seccionId, leccionId } = await params

    const curso = await prisma.curso.findFirst({
      where: { id, organizationId: user.organizationId },
    })
    if (!curso) return notFoundResponse("Curso")

    const seccion = await prisma.cursoSeccion.findFirst({
      where: { id: seccionId, cursoId: id },
    })
    if (!seccion) return notFoundResponse("Seccion")

    const existing = await prisma.cursoLeccion.findFirst({
      where: { id: leccionId, seccionId },
    })
    if (!existing) return notFoundResponse("Leccion")

    await prisma.cursoLeccion.delete({ where: { id: leccionId } })

    return NextResponse.json({ message: "Leccion eliminada" })
  } catch (error) {
    console.error("Error deleting leccion:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
