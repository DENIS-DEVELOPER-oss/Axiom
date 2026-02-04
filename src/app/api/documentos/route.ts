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
    if (!hasPermission(user.role as any, "documents:read")) return forbiddenResponse()

    const { searchParams } = new URL(request.url)
    const { page, limit, skip } = getPaginationParams(searchParams)
    const projectId = searchParams.get("projectId") || undefined
    const type = searchParams.get("type") || undefined

    const where: any = {
      project: {
        organizationId: user.organizationId,
      },
    }

    if (projectId) where.projectId = projectId
    if (type) where.type = type

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          project: { select: { id: true, name: true } },
          user: { select: { id: true, name: true } },
        },
      }),
      prisma.document.count({ where }),
    ])

    return paginatedResponse(documents, total, page, limit)
  } catch (error) {
    console.error("Error fetching documents:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "documents:write")) return forbiddenResponse()

    const body = await request.json()
    const { name, description, url, type, size, projectId } = body

    if (!name || !url || !projectId) {
      return NextResponse.json(
        { error: "name, url y projectId son requeridos" },
        { status: 400 }
      )
    }

    // Verify the project belongs to the user's organization
    const project = await prisma.project.findFirst({
      where: { id: projectId, organizationId: user.organizationId },
    })

    if (!project) {
      return NextResponse.json({ error: "Proyecto no encontrado" }, { status: 404 })
    }

    const document = await prisma.document.create({
      data: {
        name,
        description: description || null,
        url,
        type: type || null,
        size: size || null,
        projectId,
        userId: user.id,
      },
      include: {
        project: { select: { id: true, name: true } },
        user: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(document, { status: 201 })
  } catch (error) {
    console.error("Error creating document:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
