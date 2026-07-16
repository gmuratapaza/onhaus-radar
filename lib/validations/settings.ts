import { z } from "zod";

export const updateWeightSchema = z.object({
  weight: z.coerce.number().min(0).max(100),
  active: z.boolean(),
});
export type UpdateWeightInput = z.infer<typeof updateWeightSchema>;
