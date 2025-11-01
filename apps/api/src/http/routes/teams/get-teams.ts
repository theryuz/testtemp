import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';
import { getUserPermissions } from '@/utils/get-user-permissions';

export async function getTeams(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/organizations/:slug/teams',
      {
        schema: {
          tags: ['Teams'],
          summary: 'Get all organization teams',
          security: [{ bearerAuth: [] }],
          params: z.object({
            slug: z.string(),
          }),
          response: {
            200: z.object({
              teams: z.array(
                z.object({
                  id: z.string().uuid(),
                  name: z.string(),
                  description: z.string(),
                  slug: z.string(),
                  startTime: z.string(),
                  endTime: z.string(),
                  weekdays: z.array(z.string()),
                  organizationId: z.string().uuid(),
                  createdAt: z.date(),
                  updatedAt: z.date(),
                  _count: z.object({
                    members: z.number(),
                  }),
                })
              ),
            }),
          },
        },
      },
      async (request, reply) => {
        const { slug } = request.params;
        const userId = await request.getCurrentUserId();
        const { organization, membership } =
          await request.getUserMembership(slug);

        const { cannot } = getUserPermissions(userId, membership.role as any);

        if (cannot('get', 'Team')) {
          throw new UnauthorizedError(
            `You're not allowed to see organization teams.`
          );
        }

        const teams = await prisma.team.findMany({
          select: {
            id: true,
            name: true,
            description: true,
            slug: true,
            startTime: true,
            endTime: true,
            weekdays: true,
            organizationId: true,
            createdAt: true,
            updatedAt: true,
            _count: {
              select: {
                members: true,
              },
            },
          },
          where: {
            organizationId: organization.id,
          },
          orderBy: {
            createdAt: 'desc',
          },
        });

        return reply.send({ teams });
      }
    );
}
