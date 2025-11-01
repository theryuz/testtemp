import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { BadRequestError } from '@/http/routes/_errors/bad-request-error'
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error'
import { prisma } from '@/lib/prisma'
import { createSlug } from '@/utils/create-slug'

export async function createOrganizationAdmin(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .post(
      '/admin/organizations',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Create a new organization (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          body: z.object({
            name: z.string().min(1, 'Nome é obrigatório'),
            slug: z.string().min(1, 'Slug é obrigatório').optional(),
            domain: z.string().nullish(),
            shouldAttachUsersByDomain: z.boolean().optional(),
          }),
          response: {
            201: z.object({
              organizationId: z.string().uuid(),
              organization: z.object({
                id: z.string().uuid(),
                name: z.string(),
                slug: z.string(),
                domain: z.string().nullable(),
                shouldAttachUsersByDomain: z.boolean(),
                createdAt: z.date(),
              }),
            }),
          },
        },
      },
      async (request, reply) => {
        const userId = await request.getCurrentUserId()

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true }
        })

        const isGodAdmin = user?.email === 'godadmin@meudojo.com'

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can create organizations through this endpoint.'
          )
        }

        const { name, slug, domain, shouldAttachUsersByDomain } = request.body

        // Gerar slug se não fornecido
        const organizationSlug = slug || createSlug(name)

        // Verificar se já existe organização com o mesmo slug
        const organizationBySlug = await prisma.organization.findUnique({
          where: {
            slug: organizationSlug,
          },
        })

        if (organizationBySlug) {
          throw new BadRequestError(
            'Já existe uma organização com este slug.'
          )
        }

        // Verificar domínio se fornecido
        if (domain) {
          const organizationByDomain = await prisma.organization.findUnique({
            where: {
              domain,
            },
          })

          if (organizationByDomain) {
            throw new BadRequestError(
              'Já existe uma organização com este domínio.'
            )
          }
        }

        // Criar a organização
        const organization = await prisma.organization.create({
          data: {
            name,
            slug: organizationSlug,
            domain,
            shouldAttachUsersByDomain: shouldAttachUsersByDomain || false,
            ownerId: userId, // GODADMIN será o owner inicial
            members: {
              create: {
                userId,
                role: 'ADMIN',
              },
            },
          },
          select: {
            id: true,
            name: true,
            slug: true,
            domain: true,
            shouldAttachUsersByDomain: true,
            createdAt: true,
          },
        })

        return reply.status(201).send({
          organizationId: organization.id,
          organization,
        })
      },
    )
}