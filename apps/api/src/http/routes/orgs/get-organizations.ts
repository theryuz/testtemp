import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { prisma } from '@/lib/prisma';

// Define role schema locally to avoid type recursion issues
const roleSchema = z.enum([
  'GODADMIN',
  'ADMIN',
  'TRAINER',
  'MEMBER',
  'BILLING',
  'OWNER',
  'INSTRUCTOR',
  'STUDENT',
  'FINANCIAL',
]);

export async function getOrganizations(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/organizations',
      {
        schema: {
          tags: ['Organizations'],
          summary: 'Get organizations where user is a member',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              organizations: z.array(
                z.object({
                  id: z.string().uuid(),
                  name: z.string(),
                  slug: z.string(),
                  avatarUrl: z.string().nullable(),
                  role: roleSchema,
                })
              ),
            }),
          },
        },
      },
      async (request) => {
        const userId = await request.getCurrentUserId();

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        });

        const isGodAdmin = user?.email === 'godadmin@meudojo.com';

        if (isGodAdmin) {
          // GODADMIN pode ver todas as organizações ativas
          const allOrganizations = await prisma.organization.findMany({
            select: {
              id: true,
              name: true,
              slug: true,
              avatarUrl: true,
            },
            where: {
              status: 'ACTIVE',
            },
          });

          const organizationsWithGodAdminRole = allOrganizations.map((org) => {
            return {
              ...org,
              role: 'GODADMIN' as const,
            };
          });

          return { organizations: organizationsWithGodAdminRole };
        }

        // Para usuários normais, mostrar apenas organizações ativas onde são membros
        // Verificar tanto o sistema legado (Member) quanto o novo sistema (UserInstitution)
        const organizations = await prisma.organization.findMany({
          select: {
            id: true,
            name: true,
            slug: true,
            avatarUrl: true,
            members: {
              select: {
                role: true,
              },
              where: {
                userId,
              },
            },
            userInstitutions: {
              select: {
                role: true,
              },
              where: {
                userId,
              },
            },
          },
          where: {
            status: 'ACTIVE',
            OR: [
              // Sistema legado
              {
                members: {
                  some: {
                    userId,
                  },
                },
              },
              // Novo sistema
              {
                userInstitutions: {
                  some: {
                    userId,
                  },
                },
              },
            ],
          },
        });

        const organizationsWithUserRole = organizations.map(
          ({ members, userInstitutions, ...org }) => {
            // Priorizar role do sistema legado se existir, senão usar do novo sistema
            const role =
              members.length > 0
                ? members[0].role
                : userInstitutions[0]?.role || 'MEMBER';

            return {
              ...org,
              role,
            };
          }
        );

        return { organizations: organizationsWithUserRole };
      }
    );
}
