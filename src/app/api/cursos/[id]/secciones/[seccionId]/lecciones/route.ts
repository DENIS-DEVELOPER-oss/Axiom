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
  { params }: { params: Promise<{ id: string; seccionId: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "courses:read")) return forbiddenResponse()

    const { id, seccionId } = await params

    const curso = await prisma.curso.findFirst({
      where: { id, organizationId: user.organizationId },
    })
    if (!curso) return notFoundResponse("Curso")

    const seccion = await prisma.cursoSeccion.findFirst({
      where: { id: seccionId, cursoId: id },
    })
    if (!seccion) return notFoundResponse("Seccion")

    const lecciones = await prisma.cursoLeccion.findMany({
      where: { seccionId },
      orderBy: { position: "asc" },
    })

    return NextResponse.json(lecciones)
  } catch (error) {
    console.error("Error fetching lecciones:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function POST(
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

    const seccion = await prisma.cursoSeccion.findFirst({
      where: { id: seccionId, cursoId: id },
    })
    if (!seccion) return notFoundResponse("Seccion")

    const body = await request.json()
    const { title, type, content, duration, position, isFree } = body

    if (!title || typeof title !== "string") {
      return NextResponse.json({ error: "Titulo requerido" }, { status: 400 })
    }

    const maxPosition = await prisma.cursoLeccion.aggregate({
      where: { seccionId },
      _max: { position: true },
    })

    const leccion = await prisma.cursoLeccion.create({
      data: {
        title,
        type: type || "VIDEO",
        content: content || null,
        duration: duration ? Number(duration) : null,
        position: position ?? (maxPosition._max.position ?? -1) + 1,
        isFree: isFree || false,
        seccionId,
      },
    })

    return NextResponse.json(leccion, { status: 201 })
  } catch (error) {
    console.error("Error creating leccion:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
