import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { BadRequestError } from '@/http/routes/_errors/bad-request-error'
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error'
import { prisma } from '@/lib/prisma'

export async function manageUserInstitutions(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .put(
      '/admin/users/:userId/institutions',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Manage user institutions (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          params: z.object({
            userId: z.string().uuid('ID do usuário deve ser um UUID válido'),
          }),
          body: z.object({
            institutionIds: z.array(z.string().uuid('ID da instituição deve ser um UUID válido')),
          }),
          response: {
            200: z.object({
              message: z.string(),
              institutions: z.array(z.object({
                id: z.string().uuid(),
                name: z.string(),
                slug: z.string(),
              })),
            }),
          },
        },
      },
      async (request, reply) => {
        const currentUserId = await request.getCurrentUserId()
        const { userId } = request.params
        const { institutionIds } = request.body

        // Verificar se o usuário atual é GODADMIN
        const currentUser = await prisma.user.findUnique({
          where: { id: currentUserId },
          select: { email: true }
        })

        const isGodAdmin = currentUser?.email === 'godadmin@meudojo.com'

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can manage user institutions.'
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

        // Verificar se todas as instituições existem
        const institutions = await prisma.organization.findMany({
          where: {
            id: { in: institutionIds },
          },
          select: {
            id: true,
            name: true,
            slug: true,
          },
        })

        if (institutions.length !== institutionIds.length) {
          throw new BadRequestError('Uma ou mais instituições não foram encontradas.')
        }

        // Remover todas as associações existentes do usuário
        await prisma.userInstitution.deleteMany({
          where: { userId },
        })

        // Criar novas associações
        if (institutionIds.length > 0) {
          await prisma.userInstitution.createMany({
            data: institutionIds.map(institutionId => ({
              userId,
              institutionId,
              role: 'STUDENT', // Role padrão
            })),
          })
        }

        return reply.status(200).send({
          message: `Instituições do usuário ${targetUser.name} atualizadas com sucesso.`,
          institutions,
        })
      },
    )

  // Endpoint para listar instituições disponíveis
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/admin/institutions',
      {
        schema: {
          tags: ['Admin'],
          summary: 'List all institutions (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              institutions: z.array(z.object({
                id: z.string().uuid(),
                name: z.string(),
                slug: z.string(),
                domain: z.string().nullable(),
                _count: z.object({
                  members: z.number(),
                  userInstitutions: z.number(),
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
          select: { email: true }
        })

        const isGodAdmin = currentUser?.email === 'godadmin@meudojo.com'

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can list institutions.'
          )
        }

        const institutions = await prisma.organization.findMany({
          select: {
            id: true,
            name: true,
            slug: true,
            domain: true,
            _count: {
              select: {
                members: true,
                userInstitutions: true,
              },
            },
          },
          orderBy: {
            name: 'asc',
          },
        })

        return reply.status(200).send({
          institutions,
        })
      },
    )
}