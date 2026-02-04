import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"
import { cursoSchema } from "@/lib/validations/curso"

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
      include: {
        cursosUsuario: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
          orderBy: { createdAt: "desc" },
        },
        secciones: {
          orderBy: { position: "asc" },
          include: {
            lecciones: {
              orderBy: { position: "asc" },
            },
          },
        },
      },
    })

    if (!curso) return notFoundResponse("Curso")

    return NextResponse.json(curso)
  } catch (error) {
    console.error("Error fetching curso:", error)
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
    if (!hasPermission(user.role as any, "courses:write")) return forbiddenResponse()

    const { id } = await params
    const body = await request.json()
    const validation = cursoSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const existing = await prisma.curso.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!existing) return notFoundResponse("Curso")

    const curso = await prisma.curso.update({
      where: { id },
      data: validation.data,
    })

    return NextResponse.json(curso)
  } catch (error) {
    console.error("Error updating curso:", error)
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
    if (!hasPermission(user.role as any, "courses:delete")) return forbiddenResponse()

    const { id } = await params

    const existing = await prisma.curso.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!existing) return notFoundResponse("Curso")

    await prisma.curso.delete({ where: { id } })

    return NextResponse.json({ message: "Curso eliminado" })
  } catch (error) {
    console.error("Error deleting curso:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
