import { z } from 'zod';

export const reportSubject = z.tuple([
  z.union([
    z.literal('manage'),
    z.literal('get'),
    z.literal('create'),
    z.literal('update'),
    z.literal('delete'),
  ]),
  z.union([
    z.literal('Report'),
    z.object({
      __typename: z.literal('Report'),
      organizationId: z.string().optional(),
      createdById: z.string().optional(),
    }),
  ]),
]);

export type reportSubject = z.infer<typeof reportSubject>;