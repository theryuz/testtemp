import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { hash } from 'bcryptjs'

import { auth } from '@/http/middlewares/auth'
import { BadRequestError } from '@/http/routes/_errors/bad-request-error'
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error'
import { prisma } from '@/lib/prisma'

export async function createUser(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .post(
      '/admin/users',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Create a new user (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          body: z.object({
            name: z.string().min(1, 'Nome é obrigatório'),
            email: z.string().email('Email inválido'),
            password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres').optional(),
            phone: z.string().optional(),
            cpf: z.string().optional(),
          }),
          response: {
            201: z.object({
              message: z.string(),
              user: z.object({
                id: z.string(),
                name: z.string(),
                email: z.string(),
                phone: z.string().nullable(),
                cpf: z.string().nullable(),
                createdAt: z.date(),
              }),
            }),
          },
        },
      },
      async (request, reply) => {
        const { sub: currentUserId } = request.user
        const { name, email, password, phone, cpf } = request.body

        // Verificar se o usuário atual é GODADMIN
        const currentUser = await prisma.user.findUnique({
          where: { id: currentUserId },
          select: { email: true }
        })

        const isGodAdmin = currentUser?.email === 'godadmin@meudojo.com'

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can create users.'
          )
        }

        // Verificar se o email já existe
        const existingUser = await prisma.user.findUnique({
          where: { email }
        })

        if (existingUser) {
          throw new BadRequestError('Usuário com este email já existe.')
        }

        // Gerar senha padrão se não fornecida
        const defaultPassword = password || '123456'
        const passwordHash = await hash(defaultPassword, 8)

        // Criar o usuário
        const user = await prisma.user.create({
          data: {
            name,
            email,
            passwordHash,
            phone: phone || null,
            cpf: cpf || null,
          },
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            cpf: true,
            createdAt: true,
          },
        })

        return reply.status(201).send({
          message: 'Usuário criado com sucesso',
          user,
        })
      }
    )
}