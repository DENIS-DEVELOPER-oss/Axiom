import { z } from "zod"

export const projectSchema = z.object({
  name: z.string().min(2, "Mínimo 2 caracteres"),
  description: z.string().optional(),
  type: z.enum(["SOFTWARE", "CAPITULO_LIBRO", "ARTICULO", "TESIS", "OTROS"]).default("OTROS"),
  status: z.enum(["ENVIADO", "EN_PROCESO", "CONCLUIDO"]).default("ENVIADO"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  budget: z.number().min(0).optional(),
  userId: z.string().min(1, "Usuario requerido"),
})

export type ProjectInput = z.infer<typeof projectSchema>
