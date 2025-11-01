import { z } from 'zod';

export const educationalModuleSchema = z.object({
  __typename: z.literal('EducationalModule').default('EducationalModule'),
  id: z.string(),
  modalityId: z.string().optional(),
});

export type EducationalModule = z.infer<typeof educationalModuleSchema>;