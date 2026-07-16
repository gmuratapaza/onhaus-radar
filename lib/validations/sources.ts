import { z } from "zod";
import { INTEGRATION_TYPE, SOURCE_FREQUENCY, SOURCE_TYPE } from "@/lib/db/schema";

export const sourceSchema = z.object({
  name: z.string().min(1, "Informe o nome."),
  domain: z.string().min(1, "Informe o domínio."),
  sourceType: z.enum(SOURCE_TYPE),
  integrationType: z.enum(INTEGRATION_TYPE),
  frequency: z.enum(SOURCE_FREQUENCY),
  active: z.boolean(),
  notes: z.string().optional(),
});
export type SourceInput = z.infer<typeof sourceSchema>;
