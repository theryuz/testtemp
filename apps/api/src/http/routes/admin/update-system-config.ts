import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';

export async function updateSystemConfig(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .put(
      '/admin/system-config',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Update system configuration (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          body: z.object({
            siteName: z.string().optional(),
            siteDescription: z.string().optional(),
            contactEmail: z.string().email().optional(),
            supportEmail: z.string().email().optional(),
            maintenanceMode: z.boolean().optional(),
            allowRegistration: z.boolean().optional(),
            requireEmailVerification: z.boolean().optional(),
            maxFileUploadSize: z.number().min(1).max(100).optional(),
            sessionTimeout: z.number().min(1).max(168).optional(),
            backupFrequency: z.enum(['hourly', 'daily', 'weekly', 'monthly']).optional(),
          }),
          response: {
            200: z.object({
              message: z.string(),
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
        const updateData = request.body;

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
          throw new UnauthorizedError('Only GODADMIN can update system configuration.');
        }

        // Por enquanto, simular atualização
        // Em uma implementação real, isso atualizaria uma tabela de configurações
        const updatedConfig = {
          siteName: updateData.siteName || 'Meu Dojo',
          siteDescription: updateData.siteDescription || 'Sistema de gestão para academias de artes marciais',
          contactEmail: updateData.contactEmail || 'contato@meudojo.com',
          supportEmail: updateData.supportEmail || 'suporte@meudojo.com',
          maintenanceMode: updateData.maintenanceMode ?? false,
          allowRegistration: updateData.allowRegistration ?? true,
          requireEmailVerification: updateData.requireEmailVerification ?? true,
          maxFileUploadSize: updateData.maxFileUploadSize || 10,
          sessionTimeout: updateData.sessionTimeout || 24,
          backupFrequency: updateData.backupFrequency || 'daily',
        };

        return reply.status(200).send({
          message: 'Configurações atualizadas com sucesso',
          config: updatedConfig,
        });
      }
    );
}