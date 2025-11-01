import { z } from 'zod';

export const financialSchema = z.object({
  __typename: z.literal('Financial').default('Financial'),
  id: z.string(),
  organizationId: z.string().optional(),
});

export type Financial = z.infer<typeof financialSchema>;