import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { prisma } from '@/lib/prisma'
import { BadRequestError } from '../_errors/bad-request-error'

export async function updateUserProfile(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.register(auth)

      app.put(
        '/profile/update',
        {
          schema: {
            tags: ['Profiles'],
            summary: 'Update user profile',
            security: [{ bearerAuth: [] }],
            body: z.object({
              name: z.string().min(1).optional(),
              avatarUrl: z.string().url().nullable().optional(),
              age: z.number().int().min(1).max(120).nullable().optional(),
              profilePublic: z.boolean().optional(),
            }),
            response: {
              200: z.object({
                message: z.string(),
                profile: z.object({
                  id: z.string().uuid(),
                  name: z.string().nullable(),
                  avatarUrl: z.string().nullable(),
                  age: z.number().nullable(),
                  profilePublic: z.boolean(),
                  updatedAt: z.date(),
                }),
              }),
            },
          },
        },
        async (request, reply) => {
          const userId = await request.getCurrentUserId()
          const { name, avatarUrl, age, profilePublic } = request.body as {
            name?: string
            avatarUrl?: string | null
            age?: number | null
            profilePublic?: boolean
          }

          // Verificar se o usuário existe
          const existingUser = await prisma.user.findUnique({
            where: { id: userId },
          })

          if (!existingUser) {
            throw new BadRequestError('User not found.')
          }

          // Preparar dados para atualização
          const updateData: any = {}
          
          if (name !== undefined) {
            updateData.name = name
          }
          
          if (avatarUrl !== undefined) {
            updateData.avatarUrl = avatarUrl
          }
          
          if (age !== undefined) {
            updateData.age = age
          }
          
          if (profilePublic !== undefined) {
            updateData.profilePublic = profilePublic
          }

          // Atualizar perfil
          const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: updateData,
            select: {
              id: true,
              name: true,
              avatarUrl: true,
              age: true,
              profilePublic: true,
              updatedAt: true,
            },
          })

          return reply.status(200).send({
            message: 'Profile updated successfully',
            profile: updatedUser,
          })
        }
      )
    })
}