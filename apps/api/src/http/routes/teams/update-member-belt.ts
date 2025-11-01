import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { BadRequestError } from '@/http/routes/_errors/bad-request-error';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';
import { getUserPermissions } from '@/utils/get-user-permissions';

export async function updateMemberBelt(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .patch(
      '/organizations/:slug/teams/:teamId/members/:userId/belt',
      {
        schema: {
          tags: ['Teams'],
          summary: 'Update member belt color in team',
          security: [{ bearerAuth: [] }],
          params: z.object({
            slug: z.string(),
            teamId: z.string().uuid(),
            userId: z.string().uuid(),
          }),
          body: z.object({
            beltColor: z.enum([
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
            ]),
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

        if (cannot('update', 'Team')) {
          throw new UnauthorizedError(
            `You're not allowed to update member belt colors.`
          );
        }

        const { beltColor } = request.body;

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

        // Atualizar a cor da faixa no modelo Member
        await prisma.member.update({
          where: {
            id: userMembership.id,
          },
          data: {
            beltColor,
          },
        });

        return reply.status(204).send();
      }
    );
}
