import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { prisma } from '@/lib/prisma'
import { BadRequestError } from '../_errors/bad-request-error'

export async function getPublicProfile(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.get(
        '/profiles/:userId/public',
        {
          schema: {
            tags: ['Profiles'],
            summary: 'Get public profile of a user',
            params: z.object({
              userId: z.string().uuid(),
            }),
            querystring: z.object({
              institutionId: z.string().uuid().optional(),
            }),
            response: {
              200: z.object({
                profile: z.object({
                  id: z.string().uuid(),
                  name: z.string().nullable(),
                  avatarUrl: z.string().nullable(),
                  age: z.number().nullable(),
                  profilePublic: z.boolean(),
                  graduations: z.array(
                    z.object({
                      id: z.string().uuid(),
                      level: z.string(),
                      achievedAt: z.date(),
                      modality: z.object({
                        id: z.string().uuid(),
                        name: z.string(),
                        color: z.string(),
                      }),
                      institution: z.object({
                        id: z.string().uuid(),
                        name: z.string(),
                      }),
                    })
                  ),
                  institutions: z.array(
                    z.object({
                      id: z.string().uuid(),
                      name: z.string(),
                      role: z.string(),
                      joinedAt: z.date(),
                    })
                  ),
                  badges: z.array(
                    z.object({
                      id: z.string().uuid(),
                      name: z.string(),
                      description: z.string().nullable(),
                      iconUrl: z.string().nullable(),
                      color: z.string(),
                      category: z.string(),
                      earnedAt: z.date(),
                    })
                  ),
                  stats: z.object({
                    totalClasses: z.number(),
                    totalAttendance: z.number(),
                    attendanceRate: z.number(),
                    totalPoints: z.number(),
                    currentLevel: z.string(),
                  }),
                }),
              }),
            },
          },
        },
        async (request, reply) => {
          const { userId } = request.params as { userId: string }
          const { institutionId } = request.query as { institutionId?: string }

          // Buscar usuário
          const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
              id: true,
              name: true,
              avatarUrl: true,
              age: true,
              profilePublic: true,
            },
          })

          if (!user) {
            throw new BadRequestError('User not found.')
          }

          // Se o perfil não é público, retornar apenas informações básicas
          if (!user.profilePublic) {
            return reply.status(200).send({
              profile: {
                id: user.id,
                name: user.name,
                avatarUrl: user.avatarUrl,
                age: null,
                profilePublic: false,
                graduations: [],
                institutions: [],
                badges: [],
                stats: {
                  totalClasses: 0,
                  totalAttendance: 0,
                  attendanceRate: 0,
                  totalPoints: 0,
                  currentLevel: 'Privado',
                },
              },
            })
          }

          // Buscar graduações
          const graduations = await prisma.userGraduation.findMany({
            where: {
              userId,
              ...(institutionId && { institutionId }),
            },
            include: {
              modality: {
                select: {
                  id: true,
                  name: true,
                  color: true,
                },
              },
              institution: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
            orderBy: {
              achievedAt: 'desc',
            },
          })

          // Buscar instituições do usuário
          const userInstitutions = await prisma.userInstitution.findMany({
            where: {
              userId,
              ...(institutionId && { institutionId }),
            },
            include: {
              institution: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
            orderBy: {
              joinedAt: 'desc',
            },
          })

          // Buscar badges conquistados
          const userBadges = await prisma.userBadge.findMany({
            where: {
              userId,
            },
            include: {
              badge: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                  iconUrl: true,
                  color: true,
                  category: true,
                },
              },
            },
            orderBy: {
              earnedAt: 'desc',
            },
          })

          // Calcular estatísticas
          const totalAttendance = await prisma.attendance.count({
            where: {
              studentId: userId,
              present: true,
              ...(institutionId && {
                class: {
                  institutionId,
                },
              }),
            },
          })

          const totalClasses = await prisma.attendance.count({
            where: {
              studentId: userId,
              ...(institutionId && {
                class: {
                  institutionId,
                },
              }),
            },
          })

          const attendanceRate = totalClasses > 0 ? (totalAttendance / totalClasses) * 100 : 0

          // Buscar pontuação total
          const userPoints = await prisma.userPoints.findFirst({
            where: {
              userId,
              ...(institutionId && { institutionId }),
            },
          })

          return reply.status(200).send({
            profile: {
              id: user.id,
              name: user.name,
              avatarUrl: user.avatarUrl,
              age: user.age,
              profilePublic: user.profilePublic,
              graduations: graduations.map(grad => ({
                id: grad.id,
                level: grad.level,
                achievedAt: grad.achievedAt,
                modality: grad.modality,
                institution: grad.institution,
              })),
              institutions: userInstitutions.map(ui => ({
                id: ui.institution.id,
                name: ui.institution.name,
                role: ui.role,
                joinedAt: ui.joinedAt,
              })),
              badges: userBadges.map(ub => ({
                id: ub.badge.id,
                name: ub.badge.name,
                description: ub.badge.description,
                iconUrl: ub.badge.iconUrl,
                color: ub.badge.color,
                category: ub.badge.category,
                earnedAt: ub.earnedAt,
              })),
              stats: {
                totalClasses,
                totalAttendance,
                attendanceRate: Math.round(attendanceRate * 100) / 100,
                totalPoints: userPoints?.totalPoints || 0,
                currentLevel: userPoints?.currentLevel || 'Iniciante',
              },
            },
          })
        }
      )
    })
}