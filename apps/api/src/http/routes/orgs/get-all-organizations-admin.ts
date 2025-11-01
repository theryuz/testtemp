import { roleSchema } from '@meudojo/auth';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';

export async function getAllOrganizationsAdmin(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/admin/organizations',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Get all organizations (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              organizations: z.array(
                z.object({
                  id: z.string().uuid(),
                  name: z.string(),
                  slug: z.string(),
                  domain: z.string().nullable(),
                  shouldAttachUsersByDomain: z.boolean(),
                  avatarUrl: z.string().url().nullable(),
                  status: z.enum(['ACTIVE', 'INACTIVE']),
                  createdAt: z.date(),
                  updatedAt: z.date(),
                  ownerId: z.string().uuid(),
                  _count: z.object({
                    members: z.number(),
                    Team: z.number(),
                  }),
                  owner: z.object({
                    id: z.string().uuid(),
                    name: z.string().nullable(),
                    email: z.string().email(),
                  }),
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
          select: { email: true }
        });

        const isGodAdmin = user?.email === 'godadmin@meudojo.com';

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can access this endpoint.'
          );
        }

        const organizations = await prisma.organization.findMany({
          select: {
            id: true,
            name: true,
            slug: true,
            domain: true,
            shouldAttachUsersByDomain: true,
            avatarUrl: true,
            status: true,
            createdAt: true,
            updatedAt: true,
            ownerId: true,
            _count: {
              select: {
                members: true,
                Team: true,
              },
            },
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        });

        return { organizations };
      }
    );
}