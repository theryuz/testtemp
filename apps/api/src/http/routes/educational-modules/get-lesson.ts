import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { prisma } from '@/lib/prisma'
import { BadRequestError } from '../_errors/bad-request-error'
import { UnauthorizedError } from '../_errors/unauthorized-error'

export async function getLesson(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.register(auth)

      app.get(
        '/organizations/:slug/lessons/:lessonId',
        {
          schema: {
            tags: ['Educational Modules'],
            summary: 'Get lesson content',
            security: [{ bearerAuth: [] }],
            params: z.object({
              slug: z.string(),
              lessonId: z.string().uuid(),
            }),
            response: {
              200: z.object({
                lesson: z.object({
                  id: z.string().uuid(),
                  title: z.string(),
                  content: z.string(),
                  videoUrl: z.string().nullable(),
                  orderIndex: z.number(),
                  module: z.object({
                    id: z.string().uuid(),
                    title: z.string(),
                    requiredLevel: z.string(),
                    modality: z.object({
                      id: z.string().uuid(),
                      name: z.string(),
                      color: z.string(),
                    }),
                  }),
                  navigation: z.object({
                    previousLesson: z.object({
                      id: z.string().uuid(),
                      title: z.string(),
                    }).nullable(),
                    nextLesson: z.object({
                      id: z.string().uuid(),
                      title: z.string(),
                    }).nullable(),
                  }),
                }),
              }),
            },
          },
        },
        async (request, reply) => {
          const { slug, lessonId } = request.params as { slug: string; lessonId: string }

          const { organization } = await request.getUserMembership(slug)
          const userId = await request.getCurrentUserId()

          // Buscar lição com módulo e modalidade
          const lesson = await prisma.lesson.findUnique({
            where: { id: lessonId },
            include: {
              module: {
                include: {
                  modality: {
                    select: {
                      id: true,
                      name: true,
                      color: true,
                      graduationLevels: true,
                    },
                  },
                },
              },
            },
          })

          if (!lesson) {
            throw new BadRequestError('Lesson not found.')
          }

          // Verificar se o usuário tem acesso ao módulo
          const userGraduation = await prisma.userGraduation.findFirst({
            where: {
              userId,
              modalityId: lesson.module.modalityId,
              institutionId: organization.id,
            },
            orderBy: {
              achievedAt: 'desc',
            },
          })

          const currentUserLevel = userGraduation?.level || 'Branca'
          const graduationLevels = lesson.module.modality.graduationLevels as string[]
          const userLevelIndex = graduationLevels.indexOf(currentUserLevel)
          const requiredLevelIndex = graduationLevels.indexOf(lesson.module.requiredLevel)

          if (userLevelIndex < requiredLevelIndex) {
            throw new UnauthorizedError(
              `You need ${lesson.module.requiredLevel} level to access this lesson.`
            )
          }

          // Buscar lições anterior e próxima
          const allLessons = await prisma.lesson.findMany({
            where: {
              moduleId: lesson.moduleId,
            },
            select: {
              id: true,
              title: true,
              orderIndex: true,
            },
            orderBy: {
              orderIndex: 'asc',
            },
          })

          const currentIndex = allLessons.findIndex(l => l.id === lessonId)
          const previousLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null
          const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null

          return reply.status(200).send({
            lesson: {
              id: lesson.id,
              title: lesson.title,
              content: lesson.content,
              videoUrl: lesson.videoUrl,
              orderIndex: lesson.orderIndex,
              module: {
                id: lesson.module.id,
                title: lesson.module.title,
                requiredLevel: lesson.module.requiredLevel,
                modality: {
                  id: lesson.module.modality.id,
                  name: lesson.module.modality.name,
                  color: lesson.module.modality.color,
                },
              },
              navigation: {
                previousLesson: previousLesson ? {
                  id: previousLesson.id,
                  title: previousLesson.title,
                } : null,
                nextLesson: nextLesson ? {
                  id: nextLesson.id,
                  title: nextLesson.title,
                } : null,
              },
            },
          })
        }
      )
    })
}