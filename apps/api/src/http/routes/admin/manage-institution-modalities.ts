import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { BadRequestError } from '@/http/routes/_errors/bad-request-error'
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error'
import { prisma } from '@/lib/prisma'

export async function manageInstitutionModalities(app: FastifyInstance) {
  // Endpoint para gerenciar modalidades de uma instituição
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .put(
      '/admin/institutions/:institutionId/modalities',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Manage institution modalities (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          params: z.object({
            institutionId: z.string().uuid(),
          }),
          body: z.object({
            modalityIds: z.array(z.string().uuid()),
          }),
          response: {
            200: z.object({
              message: z.string(),
              modalities: z.array(
                z.object({
                  id: z.string(),
                  name: z.string(),
                  description: z.string().nullable(),
                  color: z.string(),
                })
              ),
            }),
          },
        },
      },
      async (request, reply) => {
        const userId = await request.getCurrentUserId()
        const { institutionId } = request.params
        const { modalityIds } = request.body

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        })

        const isGodAdmin = user?.email === 'godadmin@meudojo.com'

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can manage institution modalities.'
          )
        }

        // Verificar se a instituição existe
        const institution = await prisma.organization.findUnique({
          where: { id: institutionId },
        })

        if (!institution) {
          throw new BadRequestError(
            `Instituição com ID ${institutionId} não encontrada.`
          )
        }

        // Verificar se todas as modalidades existem
        const modalities = await prisma.modality.findMany({
          where: {
            id: {
              in: modalityIds,
            },
          },
        })

        if (modalities.length !== modalityIds.length) {
          throw new BadRequestError(
            'Uma ou mais modalidades não foram encontradas.'
          )
        }

        // Remover todas as modalidades existentes da instituição
        await prisma.institutionModality.deleteMany({
          where: {
            institutionId,
          },
        })

        // Adicionar as novas modalidades
        if (modalityIds.length > 0) {
          await prisma.institutionModality.createMany({
            data: modalityIds.map((modalityId) => ({
              institutionId,
              modalityId,
            })),
          })
        }

        // Buscar as modalidades atualizadas
        const updatedModalities = await prisma.modality.findMany({
          where: {
            id: {
              in: modalityIds,
            },
          },
          select: {
            id: true,
            name: true,
            description: true,
            color: true,
          },
        })

        return reply.status(200).send({
          message: `Modalidades da instituição ${institution.name} atualizadas com sucesso.`,
          modalities: updatedModalities,
        })
      }
    )

  // Endpoint para listar modalidades de uma instituição
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/admin/institutions/:institutionId/modalities',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Get institution modalities (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          params: z.object({
            institutionId: z.string().uuid(),
          }),
          response: {
            200: z.object({
              modalities: z.array(
                z.object({
                  id: z.string(),
                  name: z.string(),
                  description: z.string().nullable(),
                  color: z.string(),
                })
              ),
            }),
          },
        },
      },
      async (request, reply) => {
        const userId = await request.getCurrentUserId()
        const { institutionId } = request.params

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        })

        const isGodAdmin = user?.email === 'godadmin@meudojo.com'

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can access institution modalities.'
          )
        }

        // Verificar se a instituição existe
        const institution = await prisma.organization.findUnique({
          where: { id: institutionId },
        })

        if (!institution) {
          throw new BadRequestError(
            `Instituição com ID ${institutionId} não encontrada.`
          )
        }

        // Buscar modalidades da instituição
        const institutionModalities = await prisma.institutionModality.findMany({
          where: {
            institutionId,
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
        })

        const modalities = institutionModalities.map((im) => im.modality)

        return reply.status(200).send({
          modalities,
        })
      }
    )

  // Endpoint para listar todas as modalidades disponíveis
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/admin/modalities/available',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Get all available modalities (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              modalities: z.array(
                z.object({
                  id: z.string(),
                  name: z.string(),
                  description: z.string().nullable(),
                  color: z.string(),
                })
              ),
            }),
          },
        },
      },
      async (request, reply) => {
        const userId = await request.getCurrentUserId()

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        })

        const isGodAdmin = user?.email === 'godadmin@meudojo.com'

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can access available modalities.'
          )
        }

        // Buscar todas as modalidades
        const modalities = await prisma.modality.findMany({
          select: {
            id: true,
            name: true,
            description: true,
            color: true,
          },
          orderBy: {
            name: 'asc',
          },
        })

        return reply.status(200).send({
          modalities,
        })
      }
    )
}