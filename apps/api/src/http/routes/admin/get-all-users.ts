import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';

export async function getAllUsers(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/admin/users',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Get all users (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              users: z.array(
                z.object({
                  id: z.string().uuid(),
                  name: z.string().nullable(),
                  email: z.string(),
                  avatarUrl: z.string().nullable(),
                  createdAt: z.date(),
                  _count: z.object({
                    userInstitutions: z.number(),
                  }),
                  userInstitutions: z.array(
                    z.object({
                      id: z.string(),
                      role: z.string(),
                      institution: z.object({
                        id: z.string(),
                        name: z.string(),
                        slug: z.string(),
                      }),
                    })
                  ),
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

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can access this endpoint.'
          );
        }

        const users = await prisma.user.findMany({
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
            createdAt: true,
            _count: {
              select: {
                userInstitutions: true,
              },
            },
            userInstitutions: {
              select: {
                id: true,
                role: true,
                institution: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                  },
                },
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        });

        return { users };
      }
    );
}
