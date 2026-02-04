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
import { projectSchema } from "@/lib/validations/project"

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "projects:read")) return forbiddenResponse()

    const { searchParams } = new URL(request.url)
    const { page, limit, skip } = getPaginationParams(searchParams)
    const status = searchParams.get("status") || undefined
    const type = searchParams.get("type") || undefined
    const userId = searchParams.get("userId") || undefined

    const where: any = {
      organizationId: user.organizationId,
    }

    if (status) where.status = status
    if (type) where.type = type
    if (userId) where.userId = userId

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { id: true, name: true, email: true } },
          _count: {
            select: { tasks: true, documents: true, participants: true },
          },
          payments: {
            where: { status: "PAGADO" },
            select: { amount: true },
          },
        },
      }),
      prisma.project.count({ where }),
    ])

    const projectsWithPaymentSum = projects.map((p) => {
      const paidSum = p.payments.reduce((sum, pay) => sum + pay.amount, 0)
      const { payments, ...rest } = p
      return { ...rest, paidSum }
    })

    return paginatedResponse(projectsWithPaymentSum, total, page, limit)
  } catch (error) {
    console.error("Error fetching projects:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "projects:write")) return forbiddenResponse()

    const body = await request.json()
    const validation = projectSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { startDate, endDate, ...rest } = validation.data

    const project = await prisma.project.create({
      data: {
        ...rest,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        organizationId: user.organizationId,
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    console.error("Error creating project:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
