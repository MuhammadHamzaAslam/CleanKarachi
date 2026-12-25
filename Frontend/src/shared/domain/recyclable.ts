import { z } from 'zod';

const MATERIALS = ['PLASTIC', 'PAPER', 'GLASS', 'METAL', 'ORGANIC', 'OTHER'] as const;

/** CG-12. A material this version does not know is shown as "Other". */
export const recyclableSchema = z.object({
  name: z.string(),
  material: z.enum(MATERIALS).catch('OTHER'),
  recyclable: z.boolean(),
  tip: z.string(),
});

export type Recyclable = z.infer<typeof recyclableSchema>;
