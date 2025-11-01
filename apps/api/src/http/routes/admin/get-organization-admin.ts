import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error'
import { BadRequestError } from '@/http/routes/_errors/bad-request-error'
import { prisma } from '@/lib/prisma'

export async function getOrganizationAdmin(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/admin/organizations/:id',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Get organization details (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          params: z.object({
            id: z.string().uuid('ID da organização deve ser um UUID válido'),
          }),
          response: {
            200: z.object({
              organization: z.object({
                id: z.string().uuid(),
                name: z.string(),
                slug: z.string(),
                domain: z.string().nullable(),
                shouldAttachUsersByDomain: z.boolean(),
                avatarUrl: z.string().nullable(),
                status: z.enum(['ACTIVE', 'INACTIVE']),
                createdAt: z.date(),
                updatedAt: z.date(),
                ownerId: z.string().uuid(),
                owner: z.object({
                  id: z.string().uuid(),
                  name: z.string().nullable(),
                  email: z.string(),
                }),
                _count: z.object({
                  members: z.number(),
                  Team: z.number(),
                }),
              }),
            }),
          },
        },
      },
      async (request) => {
        const userId = await request.getCurrentUserId()
        const { id } = request.params

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        })

        const isGodAdmin = user?.email === 'godadmin@meudojo.com'

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can access this endpoint.'
          )
        }

        // Buscar a organização
        const organization = await prisma.organization.findUnique({
          where: { id },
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
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            _count: {
              select: {
                members: true,
                Team: true,
              },
            },
          },
        })

        if (!organization) {
          throw new BadRequestError('Organização não encontrada.')
        }

        return { organization }
      }
    )
}