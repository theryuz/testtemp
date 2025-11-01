import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';

export async function getEducationalModulesAdmin(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/admin/educational-modules',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Get all educational modules (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              modules: z.array(
                z.object({
                  id: z.string().uuid(),
                  title: z.string(),
                  description: z.string().nullable(),
                  orderIndex: z.number(),
                  requiredLevel: z.string(),
                  createdAt: z.date(),
                  modality: z.object({
                    id: z.string().uuid(),
                    name: z.string(),
                    color: z.string(),
                  }),
                  _count: z.object({
                    lessons: z.number(),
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
          select: { email: true },
        });

        const isGodAdmin = user?.email === 'godadmin@meudojo.com';

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can access this endpoint.'
          );
        }

        const modules = await prisma.educationalModule.findMany({
          select: {
            id: true,
            title: true,
            description: true,
            orderIndex: true,
            requiredLevel: true,
            createdAt: true,
            modality: {
              select: {
                id: true,
                name: true,
                color: true,
              },
            },
            _count: {
              select: {
                lessons: true,
              },
            },
          },
          orderBy: {
            orderIndex: 'asc',
          },
        });

        return { modules };
      }
    );
}