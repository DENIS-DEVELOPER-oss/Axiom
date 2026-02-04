import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
  getPaginationParams,
  paginatedResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"
import { taskSchema } from "@/lib/validations/task"

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "tasks:read")) return forbiddenResponse()

    const { searchParams } = new URL(request.url)
    const { page, limit, skip } = getPaginationParams(searchParams)
    const status = searchParams.get("status") || undefined
    const priority = searchParams.get("priority") || undefined
    const projectId = searchParams.get("projectId") || undefined
    const assigneeId = searchParams.get("assigneeId") || undefined

    const where: any = {
      project: {
        organizationId: user.organizationId,
      },
    }

    if (status) where.status = status
    if (priority) where.priority = priority
    if (projectId) where.projectId = projectId
    if (assigneeId) where.assigneeId = assigneeId

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          project: { select: { id: true, name: true } },
          assignee: { select: { id: true, name: true } },
          creator: { select: { id: true, name: true } },
        },
      }),
      prisma.task.count({ where }),
    ])

    return paginatedResponse(tasks, total, page, limit)
  } catch (error) {
    console.error("Error fetching tasks:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "tasks:write")) return forbiddenResponse()

    const body = await request.json()
    const validation = taskSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { dueDate, ...rest } = validation.data

    // Verify the project belongs to the user's organization
    const project = await prisma.project.findFirst({
      where: { id: rest.projectId, organizationId: user.organizationId },
    })

    if (!project) {
      return NextResponse.json({ error: "Proyecto no encontrado" }, { status: 404 })
    }

    const task = await prisma.task.create({
      data: {
        ...rest,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        creatorId: user.id,
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } },
        creator: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    console.error("Error creating task:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
