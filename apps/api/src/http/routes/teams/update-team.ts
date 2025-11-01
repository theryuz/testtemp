import { teamSchema } from '@meudojo/auth';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { BadRequestError } from '@/http/routes/_errors/bad-request-error';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';
import { getUserPermissions } from '@/utils/get-user-permissions';

export async function updateTeam(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .put(
      '/organizations/:slug/teams/:teamId',
      {
        schema: {
          tags: ['Teams'],
          summary: 'Update team details',
          security: [{ bearerAuth: [] }],
          params: z.object({
            slug: z.string(),
            teamId: z.string().uuid(),
          }),
          body: z.object({
            name: z.string().min(1, 'Team name is required').optional(),
            description: z.string().optional(),
            startTime: z.string().optional(),
            endTime: z.string().optional(),
            weekdays: z.array(z.string()).optional(),
          }),
          response: {
            204: z.null(),
          },
        },
      },
      async (request, reply) => {
        const { slug, teamId } = request.params;
        const userId = await request.getCurrentUserId();
        const { organization, membership } =
          await request.getUserMembership(slug);

        const team = await prisma.team.findUnique({
          where: {
            id: teamId,
            organizationId: organization.id,
          },
        });

        if (!team) {
          throw new BadRequestError('Team not found.');
        }

        const authTeam = teamSchema.parse(team);

        const { cannot } = getUserPermissions(userId, membership.role as any);

        if (cannot('update', authTeam)) {
          throw new UnauthorizedError(
            `You're not allowed to update this team.`
          );
        }

        const { name, description, startTime, endTime, weekdays } =
          request.body;

        await prisma.team.update({
          where: {
            id: teamId,
          },
          data: {
            ...(name !== undefined && { name }),
            ...(description !== undefined && { description }),
            ...(startTime !== undefined && { startTime }),
            ...(endTime !== undefined && { endTime }),
            ...(weekdays !== undefined && { weekdays }),
          },
        });

        return reply.status(204).send();
      }
    );
}
