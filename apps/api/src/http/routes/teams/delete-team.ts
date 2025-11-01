import { teamSchema } from '@meudojo/auth';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { BadRequestError } from '@/http/routes/_errors/bad-request-error';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';
import { getUserPermissions } from '@/utils/get-user-permissions';

export async function deleteTeam(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .delete(
      '/organizations/:slug/teams/:teamId',
      {
        schema: {
          tags: ['Teams'],
          summary: 'Delete team',
          security: [{ bearerAuth: [] }],
          params: z.object({
            slug: z.string(),
            teamId: z.string().uuid(),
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

        if (cannot('delete', authTeam)) {
          throw new UnauthorizedError(
            `You're not allowed to delete this team.`
          );
        }

        await prisma.team.delete({
          where: {
            id: teamId,
          },
        });

        return reply.status(204).send();
      }
    );
}
