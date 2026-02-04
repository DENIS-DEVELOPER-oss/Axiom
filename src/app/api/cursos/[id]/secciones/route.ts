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
    if (!hasPermission(user.role as any, "courses:read")) return forbiddenResponse()

    const { id } = await params

    const curso = await prisma.curso.findFirst({
      where: { id, organizationId: user.organizationId },
    })
    if (!curso) return notFoundResponse("Curso")

    const secciones = await prisma.cursoSeccion.findMany({
      where: { cursoId: id },
      orderBy: { position: "asc" },
      include: {
        lecciones: {
          orderBy: { position: "asc" },
        },
      },
    })

    return NextResponse.json(secciones)
  } catch (error) {
    console.error("Error fetching secciones:", error)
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
    if (!hasPermission(user.role as any, "courses:write")) return forbiddenResponse()

    const { id } = await params

    const curso = await prisma.curso.findFirst({
      where: { id, organizationId: user.organizationId },
    })
    if (!curso) return notFoundResponse("Curso")

    const body = await request.json()
    const { title, position } = body

    if (!title || typeof title !== "string") {
      return NextResponse.json({ error: "Titulo requerido" }, { status: 400 })
    }

    const maxPosition = await prisma.cursoSeccion.aggregate({
      where: { cursoId: id },
      _max: { position: true },
    })

    const seccion = await prisma.cursoSeccion.create({
      data: {
        title,
        position: position ?? (maxPosition._max.position ?? -1) + 1,
        cursoId: id,
      },
      include: {
        lecciones: true,
      },
    })

    return NextResponse.json(seccion, { status: 201 })
  } catch (error) {
    console.error("Error creating seccion:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
