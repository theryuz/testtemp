import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { BadRequestError } from '@/http/routes/_errors/bad-request-error';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';
import { getUserPermissions } from '@/utils/get-user-permissions';

export async function addMemberToTeam(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .post(
      '/organizations/:slug/teams/:teamId/members',
      {
        schema: {
          tags: ['Teams'],
          summary: 'Add member to team',
          security: [{ bearerAuth: [] }],
          params: z.object({
            slug: z.string(),
            teamId: z.string().uuid(),
          }),
          body: z.object({
            userId: z.string().uuid(),
          }),
          response: {
            201: z.object({
              memberOnTeamId: z.string().uuid(),
            }),
          },
        },
      },
      async (request, reply) => {
        const { slug, teamId } = request.params as { slug: string; teamId: string };
        const currentUserId = await request.getCurrentUserId();
        const { organization, membership } =
          await request.getUserMembership(slug);

        const { cannot } = getUserPermissions(currentUserId, membership.role as any);

        if (cannot('create', 'Team')) {
          throw new UnauthorizedError(
            `You're not allowed to add members to teams.`,
          );
        }

        const { userId } = request.body as { userId: string };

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
          throw new BadRequestError('User is not a member of this organization.');
        }

        // Verificar se o usuário já está na turma
        const existingMemberOnTeam = await prisma.memberOnTeam.findUnique({
          where: {
            memberId_teamId: {
              memberId: userMembership.id,
              teamId,
            },
          },
        });

        if (existingMemberOnTeam) {
          throw new BadRequestError('User is already a member of this team.');
        }

        const memberOnTeam = await prisma.memberOnTeam.create({
          data: {
            memberId: userMembership.id,
            teamId,
          },
        });

        return reply.status(201).send({
          memberOnTeamId: memberOnTeam.id,
        });
      },
    );
}