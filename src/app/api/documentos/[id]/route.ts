import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "documents:delete")) return forbiddenResponse()

    const { id } = await params

    const existing = await prisma.document.findFirst({
      where: {
        id,
        project: {
          organizationId: user.organizationId,
        },
      },
    })

    if (!existing) return notFoundResponse("Documento")

    await prisma.document.delete({ where: { id } })

    return NextResponse.json({ message: "Documento eliminado" })
  } catch (error) {
    console.error("Error deleting document:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
