import { z } from 'zod';

export const classSubject = z.tuple([
  z.union([
    z.literal('manage'),
    z.literal('get'),
    z.literal('create'),
    z.literal('update'),
    z.literal('delete'),
  ]),
  z.union([
    z.literal('Class'),
    z.object({
      __typename: z.literal('Class'),
      instructorId: z.string().optional(),
      institutionId: z.string().optional(),
    }),
  ]),
]);