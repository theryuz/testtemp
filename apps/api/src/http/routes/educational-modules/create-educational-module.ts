import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { prisma } from '@/lib/prisma'
import { BadRequestError } from '../_errors/bad-request-error'
import { UnauthorizedError } from '../_errors/unauthorized-error'

export async function createEducationalModule(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.register(auth)

      app.post(
        '/educational-modules',
        {
          schema: {
            tags: ['Educational Modules'],
            summary: 'Create educational module (GODADMIN only)',
            security: [{ bearerAuth: [] }],
            body: z.object({
              modalityId: z.string().uuid(),
              title: z.string().min(1),
              description: z.string().optional(),
              requiredLevel: z.string().min(1),
              orderIndex: z.number().int().min(0),
              lessons: z.array(
                z.object({
                  title: z.string().min(1),
                  content: z.string().min(1),
                  videoUrl: z.string().url().optional(),
                  orderIndex: z.number().int().min(0),
                })
              ).optional().default([]),
            }),
            response: {
              201: z.object({
                moduleId: z.string().uuid(),
                message: z.string(),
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
            throw new UnauthorizedError('Only GODADMIN can create educational modules.')
          }

          const { modalityId, title, description, requiredLevel, orderIndex, lessons } = request.body as {
            modalityId: string
            title: string
            description?: string
            requiredLevel: string
            orderIndex: number
            lessons: Array<{
              title: string
              content: string
              videoUrl?: string
              orderIndex: number
            }>
          }

          // Verificar se a modalidade existe
          const modality = await prisma.modality.findUnique({
            where: { id: modalityId },
          })

          if (!modality) {
            throw new BadRequestError('Modality not found.')
          }

          // Verificar se o nível requerido é válido para a modalidade
          const graduationLevels = modality.graduationLevels as string[]
          if (!graduationLevels.includes(requiredLevel)) {
            throw new BadRequestError(
              `Invalid required level. Valid levels for ${modality.name}: ${graduationLevels.join(', ')}`
            )
          }

          // Verificar se já existe um módulo com o mesmo título na modalidade
          const existingModule = await prisma.educationalModule.findFirst({
            where: {
              modalityId,
              title: {
                equals: title,
                mode: 'insensitive'
              }
            }
          })

          if (existingModule) {
            throw new BadRequestError('A module with this title already exists for this modality.')
          }

          // Criar módulo educacional com lições
          const module = await prisma.educationalModule.create({
            data: {
              modalityId,
              title,
              description,
              requiredLevel,
              orderIndex,
              lessons: {
                create: lessons.map((lesson: { title: string; content: string; videoUrl?: string; orderIndex: number }) => ({
                  title: lesson.title,
                  content: lesson.content,
                  videoUrl: lesson.videoUrl,
                  orderIndex: lesson.orderIndex,
                }))
              }
            },
          })

          return reply.status(201).send({
            moduleId: module.id,
            message: 'Educational module created successfully',
          })
        }
      )
    })
}