import { z } from "zod";
import { USER_ROLES } from "@/lib/db/schema";

export const createUserSchema = z.object({
  name: z.string().min(1, "Informe o nome."),
  email: z.string().min(1, "Informe o e-mail.").email("E-mail inválido."),
  password: z.string().min(8, "Mínimo de 8 caracteres."),
  role: z.enum(USER_ROLES),
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  role: z.enum(USER_ROLES),
  active: z.boolean(),
});
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
