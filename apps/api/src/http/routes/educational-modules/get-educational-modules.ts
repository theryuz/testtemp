import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { prisma } from '@/lib/prisma'
import { BadRequestError } from '../_errors/bad-request-error'

export async function getEducationalModules(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.register(auth)

      app.get(
        '/organizations/:slug/modalities/:modalityId/educational-modules',
        {
          schema: {
            tags: ['Educational Modules'],
            summary: 'Get educational modules for a modality',
            security: [{ bearerAuth: [] }],
            params: z.object({
              slug: z.string(),
              modalityId: z.string().uuid(),
            }),
            querystring: z.object({
              userLevel: z.string().optional(),
            }),
            response: {
              200: z.object({
                modules: z.array(
                  z.object({
                    id: z.string().uuid(),
                    title: z.string(),
                    description: z.string().nullable(),
                    orderIndex: z.number(),
                    requiredLevel: z.string(),
                    isUnlocked: z.boolean(),
                    progress: z.object({
                      completedLessons: z.number(),
                      totalLessons: z.number(),
                      progressPercentage: z.number(),
                    }),
                    lessons: z.array(
                      z.object({
                        id: z.string().uuid(),
                        title: z.string(),
                        orderIndex: z.number(),
                        isCompleted: z.boolean(),
                        hasVideo: z.boolean(),
                      })
                    ),
                  })
                ),
              }),
            },
          },
        },
        async (request, reply) => {
          const { slug, modalityId } = request.params as { slug: string; modalityId: string }
          const { userLevel } = request.query as { userLevel?: string }

          const { organization } = await request.getUserMembership(slug)
          const userId = await request.getCurrentUserId()

          // Verificar se a modalidade existe
          const modality = await prisma.modality.findUnique({
            where: { id: modalityId },
          })

          if (!modality) {
            throw new BadRequestError('Modality not found.')
          }

          // Obter graduação atual do usuário na modalidade
          const userGraduation = await prisma.userGraduation.findFirst({
            where: {
              userId,
              modalityId,
              institutionId: organization.id,
            },
            orderBy: {
              achievedAt: 'desc',
            },
          })

          const currentUserLevel = userLevel || userGraduation?.level || 'Branca'
          const graduationLevels = modality.graduationLevels as string[]
          const userLevelIndex = graduationLevels.indexOf(currentUserLevel)

          // Buscar módulos educacionais
          const modules = await prisma.educationalModule.findMany({
            where: {
              modalityId,
            },
            include: {
              lessons: {
                orderBy: {
                  orderIndex: 'asc',
                },
              },
            },
            orderBy: {
              orderIndex: 'asc',
            },
          })

          // Processar módulos com informações de desbloqueio e progresso
          const processedModules = await Promise.all(
            modules.map(async (module) => {
              const requiredLevelIndex = graduationLevels.indexOf(module.requiredLevel)
              const isUnlocked = userLevelIndex >= requiredLevelIndex

              // Calcular progresso (simulado por enquanto)
              const totalLessons = module.lessons.length
              const completedLessons = Math.floor(totalLessons * 0.3) // 30% concluído por padrão
              const progressPercentage = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0

              return {
                id: module.id,
                title: module.title,
                description: module.description,
                orderIndex: module.orderIndex,
                requiredLevel: module.requiredLevel,
                isUnlocked,
                progress: {
                  completedLessons,
                  totalLessons,
                  progressPercentage: Math.round(progressPercentage),
                },
                lessons: module.lessons.map((lesson, index) => ({
                  id: lesson.id,
                  title: lesson.title,
                  orderIndex: lesson.orderIndex,
                  isCompleted: index < completedLessons,
                  hasVideo: !!lesson.videoUrl,
                })),
              }
            })
          )

          return reply.status(200).send({
            modules: processedModules,
          })
        }
      )
    })
}