import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { hash } from 'bcryptjs'

import { auth } from '@/http/middlewares/auth'
import { BadRequestError } from '@/http/routes/_errors/bad-request-error'
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error'
import { prisma } from '@/lib/prisma'

export async function resetUserPassword(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .post(
      '/admin/users/:userId/reset-password',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Reset user password (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          params: z.object({
            userId: z.string().uuid('ID do usuário deve ser um UUID válido'),
          }),
          body: z.object({
            newPassword: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
          }),
          response: {
            200: z.object({
              message: z.string(),
            }),
          },
        },
      },
      async (request, reply) => {
        try {
          const currentUserId = await request.getCurrentUserId()
          const { userId } = request.params
          const { newPassword } = request.body as { newPassword: string }
          
          if (!newPassword || newPassword.length < 6) {
            return reply.status(400).send({
              message: 'Nova senha deve ter pelo menos 6 caracteres'
            })
          }

          // Verificar se o usuário atual é GODADMIN
          const currentUser = await prisma.user.findUnique({
            where: { id: currentUserId },
            select: { email: true }
          })

          const isGodAdmin = currentUser?.email === 'godadmin@meudojo.com'

          if (!isGodAdmin) {
            return reply.status(403).send({
              message: 'Only GODADMIN can reset user passwords.'
            })
          }

          // Verificar se o usuário alvo existe
          const targetUser = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, name: true, email: true }
          })

          if (!targetUser) {
            return reply.status(404).send({
              message: 'Usuário não encontrado.'
            })
          }

          // Não permitir que GODADMIN redefina sua própria senha por este endpoint
          if (userId === currentUserId) {
            return reply.status(400).send({
              message: 'Você não pode redefinir sua própria senha por este endpoint. Use o endpoint de alteração de perfil.'
            })
          }

          // Hash da nova senha
          const passwordHash = await hash(newPassword, 6)

          // Atualizar a senha do usuário
          await prisma.user.update({
            where: { id: userId },
            data: {
              passwordHash,
              updatedAt: new Date(),
            },
          })
          
          return reply.status(200).send({
            message: `Senha do usuário ${targetUser.name} (${targetUser.email}) foi redefinida com sucesso.`,
          })
        } catch (error) {
          console.error('Reset password error:', error)
          console.error('Error details:', {
            message: error.message,
            stack: error.stack,
            name: error.name
          })
          return reply.status(500).send({
            message: 'Erro interno do servidor',
            error: error.message
          })
        }
      },
    )
}