import { z } from 'zod';

export const evaluationSchema = z.object({
  __typename: z.literal('Evaluation').default('Evaluation'),
  id: z.string(),
  studentId: z.string().optional(),
  instructorId: z.string().optional(),
  classId: z.string().optional(),
});

export type Evaluation = z.infer<typeof evaluationSchema>;