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
import { cursoSchema } from "@/lib/validations/curso"

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "courses:read")) return forbiddenResponse()

    const { searchParams } = new URL(request.url)
    const { page, limit, skip } = getPaginationParams(searchParams)
    const status = searchParams.get("status") || undefined
    const category = searchParams.get("category") || undefined

    const where: any = {
      organizationId: user.organizationId,
    }

    if (status) where.status = status
    if (category) where.category = category

    const [cursos, total] = await Promise.all([
      prisma.curso.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { cursosUsuario: true },
          },
          secciones: {
            include: {
              _count: {
                select: { lecciones: true },
              },
              lecciones: {
                select: { duration: true },
              },
            },
          },
        },
      }),
      prisma.curso.count({ where }),
    ])

    const cursosWithStats = cursos.map((curso) => {
      const totalLecciones = curso.secciones.reduce(
        (acc, s) => acc + s._count.lecciones,
        0
      )
      const totalDuration = curso.secciones.reduce(
        (acc, s) =>
          acc +
          s.lecciones.reduce((sum, l) => sum + (l.duration || 0), 0),
        0
      )
      const { secciones, ...rest } = curso
      return {
        ...rest,
        totalLecciones,
        totalDuration,
        seccionesCount: secciones.length,
      }
    })

    return paginatedResponse(cursosWithStats, total, page, limit)
  } catch (error) {
    console.error("Error fetching cursos:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "courses:write")) return forbiddenResponse()

    const body = await request.json()
    const validation = cursoSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const curso = await prisma.curso.create({
      data: {
        ...validation.data,
        organizationId: user.organizationId,
      },
    })

    return NextResponse.json(curso, { status: 201 })
  } catch (error) {
    console.error("Error creating curso:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
