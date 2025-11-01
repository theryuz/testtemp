import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { prisma } from '@/lib/prisma'
import { BadRequestError } from '../_errors/bad-request-error'
import { UnauthorizedError } from '../_errors/unauthorized-error'

export async function createGraduation(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.register(auth)

      app.post(
        '/organizations/:slug/graduations',
        {
          schema: {
            tags: ['Graduations'],
            summary: 'Create a new graduation for a student',
            security: [{ bearerAuth: [] }],
            params: z.object({
              slug: z.string(),
            }),
            body: z.object({
              studentId: z.string().uuid(),
              modalityId: z.string().uuid(),
              level: z.string().min(1),
              achievedAt: z.string().datetime().optional(),
            }),
            response: {
              201: z.object({
                graduationId: z.string().uuid(),
                message: z.string(),
              }),
            },
          },
        },
        async (request, reply) => {
          const { slug } = request.params as { slug: string }
          const { studentId, modalityId, level, achievedAt } = request.body as {
            studentId: string
            modalityId: string
            level: string
            achievedAt?: string
          }

          const { organization, membership } = await request.getUserMembership(slug)

          // Verificar permissões - apenas ADMIN, OWNER, GODADMIN ou INSTRUCTOR podem criar graduações
          if (!['ADMIN', 'OWNER', 'GODADMIN', 'TRAINER'].includes(membership.role)) {
            throw new UnauthorizedError('You do not have permission to create graduations.')
          }

          // Verificar se a modalidade existe
          const modality = await prisma.modality.findUnique({
            where: { id: modalityId },
          })

          if (!modality) {
            throw new BadRequestError('Modality not found.')
          }

          // Verificar se o estudante existe e faz parte da instituição
          const studentMembership = await prisma.userInstitution.findFirst({
            where: {
              userId: studentId,
              institutionId: organization.id,
            },
          })

          if (!studentMembership) {
            // Fallback para o sistema legado
            const legacyStudent = await prisma.member.findFirst({
              where: {
                userId: studentId,
                organizationId: organization.id,
              },
            })

            if (!legacyStudent) {
              throw new BadRequestError('Student not found in this institution.')
            }
          }

          // Verificar se o nível é válido para a modalidade
          const graduationLevels = modality.graduationLevels as string[]
          if (!graduationLevels.includes(level)) {
            throw new BadRequestError(`Invalid graduation level for ${modality.name}. Valid levels: ${graduationLevels.join(', ')}`)
          }

          // Verificar se já existe uma graduação mais recente
          const existingGraduation = await prisma.userGraduation.findFirst({
            where: {
              userId: studentId,
              modalityId,
              institutionId: organization.id,
            },
            orderBy: {
              achievedAt: 'desc',
            },
          })

          if (existingGraduation) {
            const existingLevelIndex = graduationLevels.indexOf(existingGraduation.level)
            const newLevelIndex = graduationLevels.indexOf(level)

            if (newLevelIndex <= existingLevelIndex) {
              throw new BadRequestError('Cannot assign a graduation level lower than or equal to the current level.')
            }
          }

          // Criar graduação
          const graduation = await prisma.userGraduation.create({
            data: {
              userId: studentId,
              modalityId,
              level,
              achievedAt: achievedAt ? new Date(achievedAt) : new Date(),
              institutionId: organization.id,
            },
          })

          // Atualizar pontuação do usuário (sistema de gamificação)
          await prisma.userPoints.upsert({
            where: {
              userId_institutionId: {
                userId: studentId,
                institutionId: organization.id,
              },
            },
            create: {
              userId: studentId,
              institutionId: organization.id,
              totalPoints: 500, // +500 pontos por graduação
              currentLevel: 'Iniciante',
            },
            update: {
              totalPoints: {
                increment: 500,
              },
            },
          })

          // Verificar se o usuário conquistou o badge "Primeira Graduação"
          const graduationCount = await prisma.userGraduation.count({
            where: {
              userId: studentId,
              institutionId: organization.id,
            },
          })

          if (graduationCount === 1) {
            const firstGraduationBadge = await prisma.badge.findFirst({
              where: {
                name: 'Primeira Graduação',
              },
            })

            if (firstGraduationBadge) {
              await prisma.userBadge.upsert({
                where: {
                  userId_badgeId: {
                    userId: studentId,
                    badgeId: firstGraduationBadge.id,
                  },
                },
                create: {
                  userId: studentId,
                  badgeId: firstGraduationBadge.id,
                },
                update: {}, // Não fazer nada se já existe
              })
            }
          }

          return reply.status(201).send({
            graduationId: graduation.id,
            message: 'Graduation created successfully',
          })
        }
      )
    })
}