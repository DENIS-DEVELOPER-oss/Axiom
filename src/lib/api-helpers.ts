import { getServerSession } from "next-auth"
import { NextResponse } from "next/server"
import { authOptions } from "@/lib/auth"
import { hasPermission, type Permission, type Role } from "@/lib/rbac"

export async function getSession() {
  return await getServerSession(authOptions)
}

export async function getCurrentUser() {
  const session = await getSession()
  if (!session?.user) return null
  return session.user as {
    id: string
    name: string
    email: string
    role: Role
    organizationId: string
    organizationName: string
  }
}

export function checkPermission(role: Role, permission: Permission): boolean {
  return hasPermission(role, permission)
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "No autorizado" }, { status: 401 })
}

export function forbiddenResponse() {
  return NextResponse.json({ error: "Sin permisos" }, { status: 403 })
}

export function notFoundResponse(resource: string = "Recurso") {
  return NextResponse.json({ error: `${resource} no encontrado` }, { status: 404 })
}

export function errorResponse(message: string = "Error interno", status: number = 500) {
  return NextResponse.json({ error: message }, { status })
}

export function paginatedResponse<T>(data: T[], total: number, page: number, limit: number) {
  return NextResponse.json({
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  })
}

export function getPaginationParams(searchParams: URLSearchParams) {
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "10")))
  const skip = (page - 1) * limit
  return { page, limit, skip }
}
