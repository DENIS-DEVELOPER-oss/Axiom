import { z } from "zod"

export const articuloSchema = z.object({
  title: z.string().min(2, "Mínimo 2 caracteres"),
  abstract: z.string().optional(),
  content: z.string().optional(),
  status: z.enum(["BORRADOR", "EN_REVISION", "PUBLICADO", "RECHAZADO"]).default("BORRADOR"),
  journal: z.string().optional(),
  doi: z.string().optional(),
  publishedAt: z.string().optional(),
})

export type ArticuloInput = z.infer<typeof articuloSchema>
