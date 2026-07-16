import { z } from "zod";
import { MATCH_DECISION } from "@/lib/db/schema";

export const updateMatchDecisionSchema = z.object({ decision: z.enum(MATCH_DECISION) });
export type UpdateMatchDecisionInput = z.infer<typeof updateMatchDecisionSchema>;
