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
    if (!hasPermission(user.role as any, "dashboard:asesor")) return forbiddenResponse()

    const orgId = user.organizationId

    const [
      activeProjects,
      myTasks,
      pendingTasks,
      completedTasks,
      totalDocuments,
      recentProjects,
      upcomingTasks,
    ] = await Promise.all([
      prisma.project.count({
        where: { organizationId: orgId, status: { in: ["ENVIADO", "EN_PROCESO"] } },
      }),
      prisma.task.count({
        where: { assigneeId: user.id, project: { organizationId: orgId } },
      }),
      prisma.task.count({
        where: {
          assigneeId: user.id,
          status: "PENDIENTE",
          project: { organizationId: orgId },
        },
      }),
      prisma.task.count({
        where: {
          assigneeId: user.id,
          status: "COMPLETADA",
          project: { organizationId: orgId },
        },
      }),
      prisma.document.count({
        where: { project: { organizationId: orgId } },
      }),
      prisma.project.findMany({
        where: { organizationId: orgId },
        take: 5,
        orderBy: { updatedAt: "desc" },
        include: {
          user: { select: { name: true } },
          _count: { select: { tasks: true } },
        },
      }),
      prisma.task.findMany({
        where: {
          assigneeId: user.id,
          status: { in: ["PENDIENTE", "EN_PROGRESO"] },
          project: { organizationId: orgId },
        },
        take: 10,
        orderBy: { dueDate: "asc" },
        include: {
          project: { select: { id: true, name: true } },
        },
      }),
    ])

    return NextResponse.json({
      stats: {
        misProyectos: activeProjects,
        tareasPendientes: pendingTasks,
        documentos: totalDocuments,
      },
      tareasRecientes: upcomingTasks.slice(0, 5).map((t) => ({
        id: t.id,
        titulo: t.title,
        proyecto: t.project?.name || "",
        estado: t.status,
        prioridad: t.priority,
        fechaLimite: t.dueDate?.toISOString() || "",
      })),
      proximosVencimientos: upcomingTasks.filter((t) => t.dueDate).map((t) => ({
        id: t.id,
        titulo: t.title,
        proyecto: t.project?.name || "",
        estado: t.status,
        prioridad: t.priority,
        fechaLimite: t.dueDate?.toISOString() || "",
      })),
      recentProjects,
    })
  } catch (error) {
    console.error("Error fetching asesor dashboard:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
