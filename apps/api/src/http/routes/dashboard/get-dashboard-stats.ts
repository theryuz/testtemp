import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { prisma } from '@/lib/prisma';

export async function getDashboardStats(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/dashboard/stats',
      {
        schema: {
          tags: ['Dashboard'],
          summary: 'Get dashboard statistics',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              stats: z.object({
                totalOrganizations: z.number(),
                totalMembers: z.number(),
                totalTeams: z.number(),
                activeMembers: z.number(),
                inactiveMembers: z.number(),
              }),
            }),
          },
        },
      },
      async (request) => {
        const userId = await request.getCurrentUserId();

        // Buscar organizações onde o usuário é membro
        const userOrganizations = await prisma.organization.findMany({
          select: {
            id: true,
          },
          where: {
            members: {
              some: {
                userId,
              },
            },
          },
        });

        const organizationIds = userOrganizations.map(org => org.id);

        // Contar estatísticas das organizações do usuário
        const [totalOrganizations, totalMembers, totalTeams] = await Promise.all([
          Promise.resolve(organizationIds.length),
          prisma.member.count({
            where: {
              organizationId: {
                in: organizationIds,
              },
            },
          }),
          prisma.team.count({
            where: {
              organizationId: {
                in: organizationIds,
              },
            },
          }),
        ]);

        // Para este exemplo, vamos considerar que todos os membros são ativos
        // Em um cenário real, você poderia ter um campo 'active' no modelo Member
        const activeMembers = totalMembers;
        const inactiveMembers = 0;

        return {
          stats: {
            totalOrganizations,
            totalMembers,
            totalTeams,
            activeMembers,
            inactiveMembers,
          },
        };
      }
    );
}