import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { prisma } from '@/lib/prisma'

export async function getModalities(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.get(
        '/modalities',
        {
          schema: {
            tags: ['Modalities'],
            summary: 'Get all modalities',
            response: {
              200: z.object({
                modalities: z.array(
                  z.object({
                    id: z.string().uuid(),
                    name: z.string(),
                    description: z.string().nullable(),
                    color: z.string(),
                    graduationLevels: z.array(z.string()),
                    createdAt: z.date(),
                    updatedAt: z.date(),
                    _count: z.object({
                      userGraduations: z.number(),
                      classes: z.number(),
                    }).optional(),
                  })
                ),
              }),
            },
          },
        },
        async (request, reply) => {
          const modalities = await prisma.modality.findMany({
            include: {
              _count: {
                select: {
                  userGraduations: true,
                  classes: true,
                }
              }
            },
            orderBy: {
              name: 'asc',
            },
          })

          return reply.status(200).send({
            modalities: modalities.map(modality => ({
              ...modality,
              graduationLevels: modality.graduationLevels as string[]
            }))
          })
        }
      )
    })
}