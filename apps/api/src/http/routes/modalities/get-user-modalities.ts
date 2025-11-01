import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';

export async function getUserModalities(app: FastifyInstance) {
  // Endpoint para listar modalidades do usuário baseado em suas funções contextuais
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/user/modalities',
      {
        schema: {
          tags: ['User'],
          summary: 'Get user modalities based on contextual roles',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              modalities: z.array(
                z.object({
                  id: z.string(),
                  name: z.string(),
                  description: z.string().nullable(),
                  color: z.string(),
                  institution: z.object({
                    id: z.string(),
                    name: z.string(),
                    slug: z.string()
                  }),
                  userRole: z.string()
                })
              ),
            }),
          },
        },
      },
      async (request, reply) => {
        const userId = await request.getCurrentUserId();

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        });

        const isGodAdmin = user?.email === 'godadmin@meudojo.com';

        if (isGodAdmin) {
          // GODADMIN pode ver todas as modalidades de todas as instituições
          const allModalities = await prisma.institutionModality.findMany({
            include: {
              modality: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                  color: true,
                },
              },
              institution: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                },
              },
            },
          });

          const modalities = allModalities.map((im) => ({
            ...im.modality,
            institution: im.institution,
            userRole: 'OWNER'
          }));

          return reply.status(200).send({ modalities });
        }

        // Para usuários normais, buscar modalidades baseadas nas funções contextuais
        const userRoles = await prisma.userModalityRole.findMany({
          where: { userId },
          include: {
            modality: {
              select: {
                id: true,
                name: true,
                description: true,
                color: true,
              },
            },
            institution: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        });

        const modalities = userRoles.map((role) => ({
          ...role.modality,
          institution: role.institution,
          userRole: role.role
        }));

        return reply.status(200).send({ modalities });
      }
    );

  // Endpoint para listar modalidades de uma instituição específica (para usuários com acesso)
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/user/institutions/:institutionSlug/modalities',
      {
        schema: {
          tags: ['User'],
          summary: 'Get modalities for a specific institution based on user access',
          security: [{ bearerAuth: [] }],
          params: z.object({
            institutionSlug: z.string(),
          }),
          response: {
            200: z.object({
              modalities: z.array(
                z.object({
                  id: z.string(),
                  name: z.string(),
                  description: z.string().nullable(),
                  color: z.string(),
                  userRole: z.string().optional()
                })
              ),
            }),
          },
        },
      },
      async (request, reply) => {
        const userId = await request.getCurrentUserId();
        const { institutionSlug } = request.params;

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        });

        const isGodAdmin = user?.email === 'godadmin@meudojo.com';

        // Buscar a instituição
        const institution = await prisma.organization.findUnique({
          where: { slug: institutionSlug },
          select: { id: true, name: true, slug: true }
        });

        if (!institution) {
          throw new UnauthorizedError('Institution not found.');
        }

        if (isGodAdmin) {
          // GODADMIN pode ver todas as modalidades da instituição
          const institutionModalities = await prisma.institutionModality.findMany({
            where: { institutionId: institution.id },
            include: {
              modality: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                  color: true,
                },
              },
            },
          });

          const modalities = institutionModalities.map((im) => ({
            ...im.modality,
            userRole: 'OWNER'
          }));

          return reply.status(200).send({ modalities });
        }

        // Para usuários normais, verificar se tem acesso à instituição
        const userRoles = await prisma.userModalityRole.findMany({
          where: {
            userId,
            institutionId: institution.id
          },
          include: {
            modality: {
              select: {
                id: true,
                name: true,
                description: true,
                color: true,
              },
            },
          },
        });

        if (userRoles.length === 0) {
          throw new UnauthorizedError('You do not have access to this institution.');
        }

        const modalities = userRoles.map((role) => ({
          ...role.modality,
          userRole: role.role
        }));

        return reply.status(200).send({ modalities });
      }
    );
}