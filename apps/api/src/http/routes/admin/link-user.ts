import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { BadRequestError } from '@/http/routes/_errors/bad-request-error';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';

const roleSchema = z.enum(['STUDENT', 'INSTRUCTOR', 'ADMIN']);

export async function linkUser(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .post(
      '/admin/link-user',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Link user to organization (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          body: z.object({
            userId: z.string().uuid(),
            organizationId: z.string().uuid(),
            role: roleSchema,
          }),
          response: {
            201: z.object({
              success: z.boolean(),
              userInstitutionId: z.string().uuid(),
            }),
          },
        },
      },
      async (request, reply) => {
        const currentUserId = await request.getCurrentUserId();

        // Verificar se o usuário é GODADMIN
        const currentUser = await prisma.user.findUnique({
          where: { id: currentUserId },
          select: { email: true },
        });

        const isGodAdmin = currentUser?.email === 'godadmin@meudojo.com';

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can link users to organizations.'
          );
        }

        const { userId, organizationId, role } = request.body;

        // Verificar se o usuário existe
        const user = await prisma.user.findUnique({
          where: { id: userId },
        });

        if (!user) {
          throw new BadRequestError('User not found.');
        }

        // Verificar se a organização existe
        const organization = await prisma.organization.findUnique({
          where: { id: organizationId },
        });

        if (!organization) {
          throw new BadRequestError('Organization not found.');
        }

        // Verificar se o usuário já está vinculado a esta organização
        const existingLink = await prisma.userInstitution.findFirst({
          where: {
            userId,
            institutionId: organizationId,
          },
        });

        if (existingLink) {
          throw new BadRequestError(
            'User is already linked to this organization.'
          );
        }

        // Criar o vínculo
        const userInstitution = await prisma.userInstitution.create({
          data: {
            userId,
            institutionId: organizationId,
            role,
          },
        });

        return reply.status(201).send({
          success: true,
          userInstitutionId: userInstitution.id,
        });
      }
    );
}
