import { z } from 'zod';

export const subscriptionSchema = z.object({
  __typename: z.literal('Subscription').default('Subscription'),
  id: z.string(),
  userId: z.string().optional(),
});

export type Subscription = z.infer<typeof subscriptionSchema>;