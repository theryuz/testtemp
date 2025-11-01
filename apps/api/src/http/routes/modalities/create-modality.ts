import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { prisma } from '@/lib/prisma'
import { BadRequestError } from '../_errors/bad-request-error'
import { UnauthorizedError } from '../_errors/unauthorized-error'

export async function createModality(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.register(auth)

      app.post(
        '/modalities',
        {
          schema: {
            tags: ['Modalities'],
            summary: 'Create a new modality (GODADMIN only)',
            security: [{ bearerAuth: [] }],
            body: z.object({
              name: z.string().min(1),
              description: z.string().optional(),
              color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#3b82f6'),
              graduationLevels: z.array(z.string()).optional().default([]),
            }),
            response: {
              201: z.object({
                modalityId: z.string().uuid(),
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

          if (user?.email !== 'godadmin@meudojo.com') {
            throw new UnauthorizedError('Only GODADMIN can create modalities.')
          }

          const { name, description, color, graduationLevels } = request.body as {
            name: string
            description?: string
            color: string
            graduationLevels?: string[]
          }

          // Verificar se já existe uma modalidade com o mesmo nome
          const existingModality = await prisma.modality.findFirst({
            where: {
              name: {
                equals: name,
                mode: 'insensitive'
              }
            }
          })

          if (existingModality) {
            throw new BadRequestError('A modality with this name already exists.')
          }

          const modality = await prisma.modality.create({
            data: {
              name,
              description,
              color,
              graduationLevels: graduationLevels || [],
            },
          })

          return reply.status(201).send({
            modalityId: modality.id,
          })
        }
      )
    })
}