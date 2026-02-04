import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "dashboard:cliente")) return forbiddenResponse()

    const [
      totalProjects,
      activeProjects,
      totalTasks,
      pendingTasks,
      completedTasks,
      totalPaidAmount,
      totalPendingAmount,
      projects,
      payments,
      cursos,
    ] = await Promise.all([
      prisma.project.count({ where: { userId: user.id } }),
      prisma.project.count({
        where: { userId: user.id, status: { in: ["PENDIENTE", "EN_PROGRESO"] } },
      }),
      prisma.task.count({ where: { project: { userId: user.id } } }),
      prisma.task.count({
        where: { project: { userId: user.id }, status: "PENDIENTE" },
      }),
      prisma.task.count({
        where: { project: { userId: user.id }, status: "COMPLETADA" },
      }),
      prisma.payment.aggregate({
        where: { userId: user.id, status: "PAGADO" },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: { userId: user.id, status: "PENDIENTE" },
        _sum: { amount: true },
      }),
      prisma.project.findMany({
        where: { userId: user.id },
        orderBy: { updatedAt: "desc" },
        take: 10,
        include: {
          _count: { select: { tasks: true, documents: true } },
        },
      }),
      prisma.payment.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.cursoUsuario.findMany({
        where: { userId: user.id },
        include: {
          curso: {
            select: {
              id: true,
              title: true,
              description: true,
              image: true,
              category: true,
              duration: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ])

    return NextResponse.json({
      proyectos: totalProjects,
      cursosCount: cursos.length,
      stats: {
        projects: {
          total: totalProjects,
          active: activeProjects,
        },
        tasks: {
          total: totalTasks,
          pending: pendingTasks,
          completed: completedTasks,
        },
        payments: {
          paid: totalPaidAmount._sum.amount || 0,
          pending: totalPendingAmount._sum.amount || 0,
        },
      },
      projects,
      payments,
      cursos,
    })
  } catch (error) {
    console.error("Error fetching cliente dashboard:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
