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
    if (!hasPermission(user.role as any, "dashboard:admin")) return forbiddenResponse()

    const orgId = user.organizationId

    const [
      totalProjects,
      activeProjects,
      totalTasks,
      pendingTasks,
      completedTasks,
      totalPayments,
      paidPayments,
      pendingPaymentAmount,
      totalUsers,
      totalCursos,
      recentTasks,
      recentPayments,
    ] = await Promise.all([
      prisma.project.count({ where: { organizationId: orgId } }),
      prisma.project.count({
        where: { organizationId: orgId, status: { in: ["ENVIADO", "EN_PROCESO"] } },
      }),
      prisma.task.count({ where: { project: { organizationId: orgId } } }),
      prisma.task.count({
        where: { project: { organizationId: orgId }, status: "PENDIENTE" },
      }),
      prisma.task.count({
        where: { project: { organizationId: orgId }, status: "COMPLETADA" },
      }),
      prisma.payment.aggregate({
        where: { organizationId: orgId },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.payment.aggregate({
        where: { organizationId: orgId, status: "PAGADO" },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: { organizationId: orgId, status: "PENDIENTE" },
        _sum: { amount: true },
      }),
      prisma.membership.count({ where: { organizationId: orgId } }),
      prisma.curso.count({ where: { organizationId: orgId } }),
      prisma.task.findMany({
        where: { project: { organizationId: orgId } },
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          project: { select: { name: true } },
        },
      }),
      prisma.payment.findMany({
        where: { organizationId: orgId },
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true } },
        },
      }),
    ])

    return NextResponse.json({
      stats: {
        usuarios: totalUsers,
        proyectos: totalProjects,
        cursos: totalCursos,
        ingresos: paidPayments._sum.amount || 0,
      },
      recentTasks: recentTasks.map((t) => ({
        id: t.id,
        title: t.title,
        status: t.status,
        priority: t.priority,
        project: t.project ? { title: t.project.name } : undefined,
      })),
      recentPayments: recentPayments.map((p) => ({
        id: p.id,
        amount: p.amount,
        status: p.status,
        description: p.description || "",
        createdAt: p.createdAt.toISOString(),
      })),
    })
  } catch (error) {
    console.error("Error fetching admin dashboard:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
