import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { prisma } from '@/lib/prisma';

export async function testEndpoint(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/admin/test',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Test endpoint for debugging',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              message: z.string(),
              userCount: z.number(),
            }),
          },
        },
      },
      async (request, reply) => {
        try {
          console.log('[DEBUG] Test endpoint called');

          const currentUserId = await request.getCurrentUserId();
          console.log('[DEBUG] Current user ID:', currentUserId);

          // Testar conexão com o banco
          const userCount = await prisma.user.count();
          console.log('[DEBUG] User count:', userCount);

          return reply.status(200).send({
            message: 'Test endpoint working correctly',
            userCount,
          });
        } catch (error) {
          console.error('[ERROR] Test endpoint failed:', error);
          console.error('[ERROR] Stack trace:', error.stack);
          throw error;
        }
      }
    );
}