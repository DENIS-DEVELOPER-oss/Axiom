import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "users:read")) return forbiddenResponse()

    const { id } = await params

    const targetUser = await prisma.user.findFirst({
      where: {
        id,
        memberships: {
          some: { organizationId: user.organizationId },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        phone: true,
        createdAt: true,
        updatedAt: true,
        memberships: {
          where: { organizationId: user.organizationId },
          select: { role: true },
        },
        _count: {
          select: {
            assignedTasks: true,
            createdTasks: true,
            documents: true,
            cursosUsuario: true,
            articulosUsuario: true,
          },
        },
      },
    })

    if (!targetUser) return notFoundResponse("Usuario")

    const result = {
      ...targetUser,
      role: targetUser.memberships[0]?.role || "CLIENTE",
      memberships: undefined,
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error fetching user:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "users:write")) return forbiddenResponse()

    const { id } = await params
    const body = await request.json()
    const { name, email, phone, image, role } = body

    const targetUser = await prisma.user.findFirst({
      where: {
        id,
        memberships: {
          some: { organizationId: user.organizationId },
        },
      },
    })

    if (!targetUser) return notFoundResponse("Usuario")

    const updatedUser = await prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id },
        data: {
          ...(name && { name }),
          ...(email && { email }),
          ...(phone !== undefined && { phone }),
          ...(image !== undefined && { image }),
        },
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          phone: true,
        },
      })

      if (role) {
        await tx.membership.updateMany({
          where: {
            userId: id,
            organizationId: user.organizationId,
          },
          data: { role },
        })
      }

      return { ...updated, role: role || undefined }
    })

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "users:delete")) return forbiddenResponse()

    const { id } = await params

    if (id === user.id) {
      return NextResponse.json(
        { error: "No puedes eliminar tu propia cuenta" },
        { status: 400 }
      )
    }

    const targetUser = await prisma.user.findFirst({
      where: {
        id,
        memberships: {
          some: { organizationId: user.organizationId },
        },
      },
    })

    if (!targetUser) return notFoundResponse("Usuario")

    // Remove membership from organization (don't delete the user entirely)
    await prisma.membership.deleteMany({
      where: {
        userId: id,
        organizationId: user.organizationId,
      },
    })

    return NextResponse.json({ message: "Usuario eliminado de la organización" })
  } catch (error) {
    console.error("Error deleting user:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
