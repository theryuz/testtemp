import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { BadRequestError } from '@/http/routes/_errors/bad-request-error';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';
import { getUserPermissions } from '@/utils/get-user-permissions';

export async function removeMemberFromTeam(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .delete(
      '/organizations/:slug/teams/:teamId/members/:userId',
      {
        schema: {
          tags: ['Teams'],
          summary: 'Remove member from team',
          security: [{ bearerAuth: [] }],
          params: z.object({
            slug: z.string(),
            teamId: z.string().uuid(),
            userId: z.string().uuid(),
          }),
          response: {
            204: z.null(),
          },
        },
      },
      async (request, reply) => {
        const { slug, teamId, userId } = request.params;
        const currentUserId = await request.getCurrentUserId();
        const { organization, membership } =
          await request.getUserMembership(slug);

        const { cannot } = getUserPermissions(userId, membership.role as any);

        if (cannot('delete', 'Team')) {
          throw new UnauthorizedError(
            `You're not allowed to remove members from teams.`
          );
        }

        // Verificar se a turma existe na organização
        const team = await prisma.team.findUnique({
          where: {
            id: teamId,
            organizationId: organization.id,
          },
        });

        if (!team) {
          throw new BadRequestError('Team not found.');
        }

        // Verificar se o usuário é membro da organização
        const userMembership = await prisma.member.findUnique({
          where: {
            organizationId_userId: {
              userId,
              organizationId: organization.id,
            },
          },
        });

        if (!userMembership) {
          throw new BadRequestError(
            'User is not a member of this organization.'
          );
        }

        // Verificar se o membro existe na turma
        const memberOnTeam = await prisma.memberOnTeam.findUnique({
          where: {
            memberId_teamId: {
              memberId: userMembership.id,
              teamId,
            },
          },
        });

        if (!memberOnTeam) {
          throw new BadRequestError('User is not a member of this team.');
        }

        await prisma.memberOnTeam.delete({
          where: {
            memberId_teamId: {
              memberId: userMembership.id,
              teamId,
            },
          },
        });

        return reply.status(204).send();
      }
    );
}
