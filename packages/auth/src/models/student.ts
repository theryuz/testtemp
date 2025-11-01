import { z } from 'zod';

export const studentSchema = z.object({
  __typename: z.literal('Student').default('Student'),
  id: z.string(),
});

export type Student = z.infer<typeof studentSchema>;