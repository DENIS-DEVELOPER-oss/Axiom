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

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "users:read")) return forbiddenResponse()

    const { searchParams } = new URL(request.url)
    const { page, limit, skip } = getPaginationParams(searchParams)
    const search = searchParams.get("search") || ""
    const role = searchParams.get("role") || undefined

    const where: any = {
      memberships: {
        some: {
          organizationId: user.organizationId,
        },
      },
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
      ]
    }

    if (role) {
      where.memberships = {
        some: {
          organizationId: user.organizationId,
          role,
        },
      }
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          phone: true,
          createdAt: true,
          memberships: {
            where: { organizationId: user.organizationId },
            select: { role: true },
          },
        },
      }),
      prisma.user.count({ where }),
    ])

    const usersWithRole = users.map((u) => ({
      ...u,
      role: u.memberships[0]?.role || "CLIENTE",
      memberships: undefined,
    }))

    return paginatedResponse(usersWithRole, total, page, limit)
  } catch (error) {
    console.error("Error fetching users:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
