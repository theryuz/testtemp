import { z } from 'zod';

export const studentSubject = z.tuple([
  z.union([
    z.literal('manage'),
    z.literal('get'),
    z.literal('create'),
    z.literal('update'),
    z.literal('delete'),
  ]),
  z.union([
    z.literal('Student'),
    z.object({
      __typename: z.literal('Student'),
      id: z.string().optional(),
      institutionId: z.string().optional(),
    }),
  ]),
]);

export type studentSubject = z.infer<typeof studentSubject>;