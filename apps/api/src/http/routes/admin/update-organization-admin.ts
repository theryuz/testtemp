import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error'
import { BadRequestError } from '@/http/routes/_errors/bad-request-error'
import { prisma } from '@/lib/prisma'

export async function updateOrganizationAdmin(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .put(
      '/admin/organizations/:id',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Update organization (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          params: z.object({
            id: z.string().uuid('ID da organização deve ser um UUID válido'),
          }),
          body: z.object({
            name: z.string().min(1, 'Nome é obrigatório').optional(),
            slug: z.string().min(1, 'Slug é obrigatório').optional(),
            domain: z.string().nullable().optional(),
            shouldAttachUsersByDomain: z.boolean().optional(),
            status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
          }),
          response: {
            200: z.object({
              message: z.string(),
              organization: z.object({
                id: z.string().uuid(),
                name: z.string(),
                slug: z.string(),
                domain: z.string().nullable(),
                shouldAttachUsersByDomain: z.boolean(),
                status: z.enum(['ACTIVE', 'INACTIVE']),
                updatedAt: z.date(),
              }),
            }),
          },
        },
      },
      async (request, reply) => {
        const userId = await request.getCurrentUserId()
        const { id } = request.params
        const updateData = request.body

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        })

        const isGodAdmin = user?.email === 'godadmin@meudojo.com'

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can update organizations through this endpoint.'
          )
        }

        // Verificar se a organização existe
        const existingOrganization = await prisma.organization.findUnique({
          where: { id },
          select: { id: true, name: true, slug: true },
        })

        if (!existingOrganization) {
          throw new BadRequestError('Organização não encontrada.')
        }

        // Verificar se o slug já existe (se estiver sendo alterado)
        if (updateData.slug && updateData.slug !== existingOrganization.slug) {
          const organizationBySlug = await prisma.organization.findUnique({
            where: { slug: updateData.slug },
            select: { id: true },
          })

          if (organizationBySlug) {
            throw new BadRequestError(
              'Já existe uma organização com este slug.'
            )
          }
        }

        // Verificar se o domínio já existe (se estiver sendo alterado)
        if (updateData.domain) {
          const organizationByDomain = await prisma.organization.findFirst({
            where: {
              domain: updateData.domain,
              id: {
                not: id,
              },
            },
            select: { id: true },
          })

          if (organizationByDomain) {
            throw new BadRequestError(
              'Já existe uma organização com este domínio.'
            )
          }
        }

        // Atualizar a organização
        const updatedOrganization = await prisma.organization.update({
          where: { id },
          data: {
            ...updateData,
            updatedAt: new Date(),
          },
          select: {
            id: true,
            name: true,
            slug: true,
            domain: true,
            shouldAttachUsersByDomain: true,
            status: true,
            updatedAt: true,
          },
        })

        return reply.status(200).send({
          message: 'Organização atualizada com sucesso.',
          organization: updatedOrganization,
        })
      }
    )
}