import { z } from "zod";
import { OPPORTUNITY_STATUS } from "@/lib/db/schema";

export const updateOpportunitySchema = z.object({
  status: z.enum(OPPORTUNITY_STATUS),
  assignedUserId: z.string().optional(),
  nextActionAt: z.string().optional(),
  notes: z.string().optional(),
});
export type UpdateOpportunityInput = z.infer<typeof updateOpportunitySchema>;
