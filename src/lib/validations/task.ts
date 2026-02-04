import { z } from "zod"

export const taskSchema = z.object({
  title: z.string().min(2, "Mínimo 2 caracteres"),
  description: z.string().optional(),
  status: z.enum(["PENDIENTE", "EN_PROGRESO", "COMPLETADA", "CANCELADA"]).default("PENDIENTE"),
  priority: z.enum(["BAJA", "MEDIA", "ALTA", "URGENTE"]).default("MEDIA"),
  dueDate: z.string().optional(),
  projectId: z.string().min(1, "Proyecto requerido"),
  assigneeId: z.string().optional(),
})

export type TaskInput = z.infer<typeof taskSchema>
