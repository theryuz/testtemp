import { z } from 'zod';

export const classSchema = z.object({
  __typename: z.literal('Class').default('Class'),
  id: z.string(),
  instructorId: z.string().optional(),
  institutionId: z.string().optional(),
});

export type Class = z.infer<typeof classSchema>;