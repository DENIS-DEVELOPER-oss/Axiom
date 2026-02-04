import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"
import { paymentSchema } from "@/lib/validations/payment"

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "payments:write")) return forbiddenResponse()

    const { id } = await params
    const body = await request.json()
    const validation = paymentSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: "Datos inválidos", details: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const existing = await prisma.payment.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!existing) return notFoundResponse("Pago")

    const payment = await prisma.payment.update({
      where: { id },
      data: validation.data,
      include: {
        user: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(payment)
  } catch (error) {
    console.error("Error updating payment:", error)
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
    if (!hasPermission(user.role as any, "payments:delete")) return forbiddenResponse()

    const { id } = await params

    const existing = await prisma.payment.findFirst({
      where: { id, organizationId: user.organizationId },
    })

    if (!existing) return notFoundResponse("Pago")

    await prisma.payment.delete({ where: { id } })

    return NextResponse.json({ message: "Pago eliminado" })
  } catch (error) {
    console.error("Error deleting payment:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
