import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { prisma } from '@/lib/prisma'

export async function getClasses(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.register(auth)

      app.get(
        '/organizations/:slug/classes',
        {
          schema: {
            tags: ['Classes'],
            summary: 'Get classes from organization',
            security: [{ bearerAuth: [] }],
            params: z.object({
              slug: z.string(),
            }),
            querystring: z.object({
              modalityId: z.string().uuid().optional(),
              status: z.enum(['ACTIVE', 'INACTIVE', 'COMPLETED']).optional(),
            }),
            response: {
              200: z.object({
                classes: z.array(
                  z.object({
                    id: z.string().uuid(),
                    name: z.string(),
                    schedule: z.record(z.any()),
                    maxStudents: z.number(),
                    status: z.enum(['ACTIVE', 'INACTIVE', 'COMPLETED']),
                    createdAt: z.date(),
                    updatedAt: z.date(),
                    modality: z.object({
                      id: z.string().uuid(),
                      name: z.string(),
                      color: z.string(),
                    }),
                    instructor: z.object({
                      id: z.string().uuid(),
                      name: z.string().nullable(),
                      email: z.string(),
                      avatarUrl: z.string().nullable(),
                    }),
                    _count: z.object({
                      classStudents: z.number(),
                    }),
                  })
                ),
              }),
            },
          },
        },
        async (request, reply) => {
          const { slug } = request.params as { slug: string }
          const { modalityId, status } = request.query as { modalityId?: string; status?: 'ACTIVE' | 'INACTIVE' | 'COMPLETED' }

          const { organization } = await request.getUserMembership(slug)

          const classes = await prisma.class.findMany({
            where: {
              institutionId: organization.id,
              ...(modalityId && { modalityId }),
              ...(status && { status }),
            },
            include: {
              modality: {
                select: {
                  id: true,
                  name: true,
                  color: true,
                },
              },
              instructor: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  avatarUrl: true,
                },
              },
              _count: {
                select: {
                  classStudents: true,
                },
              },
            },
            orderBy: {
              name: 'asc',
            },
          })

          return reply.status(200).send({
            classes: classes.map(classItem => ({
              ...classItem,
              schedule: classItem.schedule as Record<string, any>
            }))
          })
        }
      )
    })
}