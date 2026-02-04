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

    const enrollments = await prisma.cursoUsuario.findMany({
      where: { cursoId: id },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(enrollments)
  } catch (error) {
    console.error("Error fetching enrollments:", error)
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
    const body = await request.json()
    const { userId } = body

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      )
    }

    // Verify the curso belongs to the user's organization
    const curso = await prisma.curso.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!curso) return notFoundResponse("Curso")

    // Verify the target user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!targetUser) return notFoundResponse("Usuario")

    // Check if already enrolled
    const existingEnrollment = await prisma.cursoUsuario.findUnique({
      where: {
        cursoId_userId: {
          cursoId: id,
          userId,
        },
      },
    })

    if (existingEnrollment) {
      return NextResponse.json(
        { error: "El usuario ya está inscrito en este curso" },
        { status: 409 }
      )
    }

    const enrollment = await prisma.cursoUsuario.create({
      data: {
        cursoId: id,
        userId,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        curso: { select: { id: true, title: true } },
      },
    })

    return NextResponse.json(enrollment, { status: 201 })
  } catch (error) {
    console.error("Error enrolling user:", error)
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
    if (!hasPermission(user.role as any, "courses:write")) return forbiddenResponse()

    const { id } = await params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "userId requerido" }, { status: 400 })
    }

    const curso = await prisma.curso.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!curso) return notFoundResponse("Curso")

    await prisma.cursoUsuario.delete({
      where: { cursoId_userId: { cursoId: id, userId } },
    })

    return NextResponse.json({ message: "Usuario desmatriculado" })
  } catch (error) {
    console.error("Error removing enrollment:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
