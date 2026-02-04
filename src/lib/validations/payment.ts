import { z } from "zod"

export const paymentSchema = z.object({
  amount: z.number().min(0.01, "Monto mínimo 0.01"),
  currency: z.string().default("PEN"),
  status: z.enum(["PENDIENTE", "PAGADO", "CANCELADO", "REEMBOLSADO"]).default("PENDIENTE"),
  method: z.string().optional(),
  reference: z.string().optional(),
  description: z.string().optional(),
  userId: z.string().min(1, "Usuario requerido"),
  projectId: z.string().optional(),
})

export type PaymentInput = z.infer<typeof paymentSchema>
