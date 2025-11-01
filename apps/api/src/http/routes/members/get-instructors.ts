import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';

export async function getInstructors(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/organizations/:slug/instructors',
      {
        schema: {
          tags: ['Members'],
          summary: 'Get all instructors from organization',
          security: [{ bearerAuth: [] }],
          params: z.object({
            slug: z.string(),
          }),
          response: {
            200: z.object({
              instructors: z.array(
                z.object({
                  id: z.string().uuid(),
                  name: z.string().nullable(),
                  email: z.string().email(),
                  avatarUrl: z.string().url().nullable(),
                })
              ),
            }),
          },
        },
      },
      async (request, reply) => {
        const { slug } = request.params as { slug: string };
        const userId = await request.getCurrentUserId();
        const { organization } = await request.getUserMembership(slug);

        // Buscar usuários que são instrutores na organização
        const instructors = await prisma.user.findMany({
          where: {
            userInstitutions: {
              some: {
                institutionId: organization.id,
                role: {
                  in: ['TRAINER', 'ADMIN', 'OWNER']
                }
              }
            }
          },
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
          orderBy: {
            name: 'asc'
          }
        });

        return reply.status(200).send({
          instructors,
        });
      }
    );
}