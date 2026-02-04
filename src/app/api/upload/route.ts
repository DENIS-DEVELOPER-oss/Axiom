import { NextResponse } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import path from "path"
import {
  getCurrentUser,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/api-helpers"
import { hasPermission } from "@/lib/rbac"

const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
]

const MAX_SIZE = 10 * 1024 * 1024 // 10MB

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorizedResponse()
    if (!hasPermission(user.role as any, "documents:write")) return forbiddenResponse()

    const formData = await request.formData()
    const file = formData.get("file") as File | null

    if (!file) {
      return NextResponse.json({ error: "Archivo requerido" }, { status: 400 })
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Tipo de archivo no permitido. Solo PDF, JPG y PNG" },
        { status: 400 }
      )
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "El archivo excede el tamaño máximo de 10MB" },
        { status: 400 }
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const ext = path.extname(file.name) || ".pdf"
    const safeName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(ext, "")
    const filename = `${Date.now()}-${safeName}${ext}`

    const uploadDir = path.join(process.cwd(), "public", "uploads", "certificates")
    await mkdir(uploadDir, { recursive: true })

    const filePath = path.join(uploadDir, filename)
    await writeFile(filePath, buffer)

    const url = `/uploads/certificates/${filename}`

    return NextResponse.json({ url }, { status: 201 })
  } catch (error) {
    console.error("Error uploading file:", error)
    return NextResponse.json({ error: "Error interno" }, { status: 500 })
  }
}
