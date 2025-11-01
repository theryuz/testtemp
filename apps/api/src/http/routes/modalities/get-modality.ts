import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { prisma } from '@/lib/prisma'
import { BadRequestError } from '../_errors/bad-request-error'

export async function getModality(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.get(
        '/modalities/:modalityId',
        {
          schema: {
            tags: ['Modalities'],
            summary: 'Get modality details',
            params: z.object({
              modalityId: z.string().uuid(),
            }),
            response: {
              200: z.object({
                modality: z.object({
                  id: z.string().uuid(),
                  name: z.string(),
                  description: z.string().nullable(),
                  color: z.string(),
                  graduationLevels: z.array(z.string()),
                  createdAt: z.date(),
                  updatedAt: z.date(),
                }),
              }),
            },
          },
        },
        async (request, reply) => {
          const { modalityId } = request.params as { modalityId: string }

          const modality = await prisma.modality.findUnique({
            where: {
              id: modalityId,
            },
          })

          if (!modality) {
            throw new BadRequestError('Modality not found.')
          }

          return reply.status(200).send({
            modality: {
              ...modality,
              graduationLevels: modality.graduationLevels as string[]
            }
          })
        }
      )
    })
}