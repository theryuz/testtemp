import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { BadRequestError } from '@/http/routes/_errors/bad-request-error'
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error'
import { prisma } from '@/lib/prisma'

export async function manageUserModalities(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .put(
      '/admin/users/:userId/modalities',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Manage user modalities (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          params: z.object({
            userId: z.string().uuid('ID do usuário deve ser um UUID válido'),
          }),
          body: z.object({
            modalityIds: z.array(z.string().uuid('ID da modalidade deve ser um UUID válido')),
          }),
          response: {
            200: z.object({
              message: z.string(),
              modalities: z.array(z.object({
                id: z.string().uuid(),
                name: z.string(),
                description: z.string().nullable(),
              })),
            }),
          },
        },
      },
      async (request, reply) => {
        const currentUserId = await request.getCurrentUserId()
        const { userId } = request.params
        const { modalityIds } = request.body

        // Verificar se o usuário atual é GODADMIN
        const currentUser = await prisma.user.findUnique({
          where: { id: currentUserId },
          select: { email: true, role: true }
        })

        const isGodAdmin = currentUser?.email === 'godadmin@meudojo.com' || currentUser?.role === 'GODADMIN'

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can manage user modalities.'
          )
        }

        // Verificar se o usuário alvo existe
        const targetUser = await prisma.user.findUnique({
          where: { id: userId },
          select: { id: true, name: true, email: true }
        })

        if (!targetUser) {
          throw new BadRequestError('Usuário não encontrado.')
        }

        // Verificar se todas as modalidades existem
        const modalities = await prisma.modality.findMany({
          where: {
            id: { in: modalityIds },
          },
          select: {
            id: true,
            name: true,
            description: true,
          },
        })

        if (modalities.length !== modalityIds.length) {
          throw new BadRequestError('Uma ou mais modalidades não foram encontradas.')
        }

        // Remover todas as associações existentes do usuário
        await prisma.userModalityRole.deleteMany({
          where: { userId },
        })

        // Criar novas associações
        if (modalityIds.length > 0) {
          // Para cada modalidade, precisamos de uma instituição
          // Por simplicidade, vamos usar a primeira instituição do usuário
          const userInstitution = await prisma.userInstitution.findFirst({
            where: { userId },
            select: { institutionId: true }
          })

          if (!userInstitution) {
            throw new BadRequestError('Usuário deve estar vinculado a pelo menos uma instituição.')
          }

          await prisma.userModalityRole.createMany({
            data: modalityIds.map(modalityId => ({
              userId,
              modalityId,
              institutionId: userInstitution.institutionId,
              role: 'STUDENT', // Role padrão
            })),
          })
        }

        return reply.status(200).send({
          message: `Modalidades do usuário ${targetUser.name} atualizadas com sucesso.`,
          modalities,
        })
      },
    )

  // Endpoint para listar modalidades disponíveis
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/admin/modalities',
      {
        schema: {
          tags: ['Admin'],
          summary: 'List all modalities (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              modalities: z.array(z.object({
                id: z.string().uuid(),
                name: z.string(),
                description: z.string().nullable(),
                _count: z.object({
                  userModalityRoles: z.number(),
                  classes: z.number(),
                }),
              })),
            }),
          },
        },
      },
      async (request, reply) => {
        const currentUserId = await request.getCurrentUserId()

        // Verificar se o usuário atual é GODADMIN
        const currentUser = await prisma.user.findUnique({
          where: { id: currentUserId },
          select: { email: true, role: true }
        })

        const isGodAdmin = currentUser?.email === 'godadmin@meudojo.com' || currentUser?.role === 'GODADMIN'

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can list modalities.'
          )
        }

        const modalities = await prisma.modality.findMany({
          select: {
            id: true,
            name: true,
            description: true,
            _count: {
              select: {
                userModalityRoles: true,
                classes: true,
              },
            },
          },
          orderBy: {
            name: 'asc',
          },
        })

        return reply.status(200).send({
          modalities,
        })
      },
    )
}