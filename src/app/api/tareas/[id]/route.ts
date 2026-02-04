import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"
import { taskSchema } from "@/lib/validations/task"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "tasks:read")) return forbiddenResponse()

    const { id } = await params

    const task = await prisma.task.findFirst({
      where: {
        id,
        project: { organizationId: user.organizationId },
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, email: true } },
        creator: { select: { id: true, name: true } },
      },
    })

    if (!task) return notFoundResponse("Tarea")

    return NextResponse.json(task)
  } catch (error) {
    console.error("Error fetching task:", error)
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
    if (!hasPermission(user.role as any, "tasks:write")) return forbiddenResponse()

    const { id } = await params
    const body = await request.json()
    const validation = taskSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const existing = await prisma.task.findFirst({
      where: {
        id,
        project: { organizationId: user.organizationId },
      },
    })

    if (!existing) return notFoundResponse("Tarea")

    const { dueDate, ...rest } = validation.data

    const task = await prisma.task.update({
      where: { id },
      data: {
        ...rest,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } },
        creator: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(task)
  } catch (error) {
    console.error("Error updating task:", error)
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
    if (!hasPermission(user.role as any, "tasks:delete")) return forbiddenResponse()

    const { id } = await params

    const existing = await prisma.task.findFirst({
      where: {
        id,
        project: { organizationId: user.organizationId },
      },
    })

    if (!existing) return notFoundResponse("Tarea")

    await prisma.task.delete({ where: { id } })

    return NextResponse.json({ message: "Tarea eliminada" })
  } catch (error) {
    console.error("Error deleting task:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
