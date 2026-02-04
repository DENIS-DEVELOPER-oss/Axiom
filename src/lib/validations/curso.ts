import { z } from "zod"

export const cursoSchema = z.object({
  title: z.string().min(2, "Mínimo 2 caracteres"),
  description: z.string().optional(),
  content: z.string().optional(),
  image: z.string().optional(),
  price: z.number().min(0).optional().nullable(),
  status: z.enum(["BORRADOR", "PUBLICADO", "EN_CURSO", "FINALIZADO"]).default("BORRADOR"),
  category: z.string().optional(),
  duration: z.string().optional(),
  level: z.string().optional(),
  language: z.string().optional(),
  objectives: z.string().optional(),
  requirements: z.string().optional(),
  targetAudience: z.string().optional(),
})

export type CursoInput = z.infer<typeof cursoSchema>
