import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { BadRequestError } from '@/http/routes/_errors/bad-request-error';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';
import { getUserPermissions } from '@/utils/get-user-permissions';

export async function getTeam(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/organizations/:slug/teams/:teamId',
      {
        schema: {
          tags: ['Teams'],
          summary: 'Get team details',
          security: [{ bearerAuth: [] }],
          params: z.object({
            slug: z.string(),
            teamId: z.string().uuid(),
          }),
          response: {
            200: z.object({
              team: z.object({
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
                members: z.array(
                  z.object({
                    id: z.string().uuid(),
                    memberId: z.string().uuid(),
                    teamId: z.string().uuid(),
                    joinedAt: z.date(),
                    member: z.object({
                      id: z.string().uuid(),
                      beltColor: z
                        .enum([
                          'BRANCA',
                          'CINZA',
                          'AZUL',
                          'AMARELA',
                          'LARANJA',
                          'VERDE',
                          'ROXA',
                          'MARROM',
                          'PRETA',
                          'CORAL',
                          'VERMELHA',
                        ])
                        .nullable(),
                      user: z.object({
                        id: z.string().uuid(),
                        name: z.string().nullable(),
                        email: z.string().email(),
                        avatarUrl: z.string().url().nullable(),
                      }),
                    }),
                  })
                ),
              }),
            }),
          },
        },
      },
      async (request, reply) => {
        const { slug, teamId } = request.params;
        const userId = await request.getCurrentUserId();
        const { organization, membership } =
          await request.getUserMembership(slug);

        const { cannot } = getUserPermissions(userId, membership.role as any);

        if (cannot('get', 'Team')) {
          throw new UnauthorizedError(`You're not allowed to see this team.`);
        }

        const team = await prisma.team.findUnique({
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
            members: {
              select: {
                id: true,
                memberId: true,
                teamId: true,
                joinedAt: true,
                member: {
                  select: {
                    id: true,
                    beltColor: true,
                    user: {
                      select: {
                        id: true,
                        name: true,
                        email: true,
                        avatarUrl: true,
                      },
                    },
                  },
                },
              },
              orderBy: {
                joinedAt: 'desc',
              },
            },
          },
          where: {
            id: teamId,
            organizationId: organization.id,
          },
        });

        if (!team) {
          throw new BadRequestError('Team not found.');
        }

        return reply.send({ team });
      }
    );
}
