import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';

export async function getSystemConfig(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/admin/system-config',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Get system configuration (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              config: z.object({
                siteName: z.string(),
                siteDescription: z.string(),
                contactEmail: z.string(),
                supportEmail: z.string(),
                maintenanceMode: z.boolean(),
                allowRegistration: z.boolean(),
                requireEmailVerification: z.boolean(),
                maxFileUploadSize: z.number(),
                sessionTimeout: z.number(),
                backupFrequency: z.string(),
              }),
            }),
          },
        },
      },
      async (request, reply) => {
        const userId = await request.getCurrentUserId();

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          include: {
            userInstitutions: {
              include: {
                institution: true,
              },
            },
          },
        });

        const isGodAdmin = user?.userInstitutions.some(
          (ui) => ui.role === 'GODADMIN'
        );

        if (!isGodAdmin) {
          throw new UnauthorizedError('Only GODADMIN can access system configuration.');
        }

        // Por enquanto, retornar configurações padrão
        // Em uma implementação real, isso viria de uma tabela de configurações
        const config = {
          siteName: 'Meu Dojo',
          siteDescription: 'Sistema de gestão para academias de artes marciais',
          contactEmail: 'contato@meudojo.com',
          supportEmail: 'suporte@meudojo.com',
          maintenanceMode: false,
          allowRegistration: true,
          requireEmailVerification: true,
          maxFileUploadSize: 10, // MB
          sessionTimeout: 24, // horas
          backupFrequency: 'daily',
        };

        return reply.status(200).send({
          config,
        });
      }
    );
}