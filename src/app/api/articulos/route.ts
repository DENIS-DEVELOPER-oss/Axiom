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
import { articuloSchema } from "@/lib/validations/articulo"

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "articles:read")) return forbiddenResponse()

    const { searchParams } = new URL(request.url)
    const { page, limit, skip } = getPaginationParams(searchParams)
    const status = searchParams.get("status") || undefined
    const journal = searchParams.get("journal") || undefined

    const where: any = {
      organizationId: user.organizationId,
    }

    if (status) where.status = status
    if (journal) where.journal = { contains: journal }

    const [articulos, total] = await Promise.all([
      prisma.articulo.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { articulosUsuario: true },
          },
        },
      }),
      prisma.articulo.count({ where }),
    ])

    return paginatedResponse(articulos, total, page, limit)
  } catch (error) {
    console.error("Error fetching articulos:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "articles:write")) return forbiddenResponse()

    const body = await request.json()
    const validation = articuloSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { publishedAt, ...rest } = validation.data

    const articulo = await prisma.articulo.create({
      data: {
        ...rest,
        publishedAt: publishedAt ? new Date(publishedAt) : undefined,
        organizationId: user.organizationId,
      },
    })

    return NextResponse.json(articulo, { status: 201 })
  } catch (error) {
    console.error("Error creating articulo:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
