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
import { paymentSchema } from "@/lib/validations/payment"

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "payments:read")) return forbiddenResponse()

    const { searchParams } = new URL(request.url)
    const { page, limit, skip } = getPaginationParams(searchParams)
    const status = searchParams.get("status") || undefined
    const userId = searchParams.get("userId") || undefined
    const projectId = searchParams.get("projectId") || undefined

    const where: any = {
      organizationId: user.organizationId,
    }

    if (status) where.status = status
    if (userId) where.userId = userId
    if (projectId) where.projectId = projectId

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { id: true, name: true, email: true } },
          project: { select: { id: true, name: true } },
        },
      }),
      prisma.payment.count({ where }),
    ])

    return paginatedResponse(payments, total, page, limit)
  } catch (error) {
    console.error("Error fetching payments:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "payments:write")) return forbiddenResponse()

    const body = await request.json()
    const validation = paymentSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    // Verify the user exists
    const targetUser = await prisma.user.findUnique({
      where: { id: validation.data.userId },
    })

    if (!targetUser) {
      return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 })
    }

    // Verify the project if provided
    if (validation.data.projectId) {
      const project = await prisma.project.findFirst({
        where: { id: validation.data.projectId, organizationId: user.organizationId },
      })
      if (!project) {
        return NextResponse.json({ error: "Proyecto no encontrado" }, { status: 404 })
      }
    }

    const payment = await prisma.payment.create({
      data: {
        ...validation.data,
        organizationId: user.organizationId,
      },
      include: {
        user: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(payment, { status: 201 })
  } catch (error) {
    console.error("Error creating payment:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
