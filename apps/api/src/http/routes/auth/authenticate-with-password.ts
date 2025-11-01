import { compare } from 'bcryptjs'
import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { BadRequestError } from '@/http/routes/_errors/bad-request-error'
import { prisma } from '@/lib/prisma'

export async function authenticateWithPassword(app: FastifyInstance) {
  app.withTypeProvider<ZodTypeProvider>().post(
    '/sessions/password',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Authenticate with e-mail & password',
        body: z.object({
          email: z.string().email(),
          password: z.string(),
        }),
        response: {
          201: z.object({
            token: z.string(),
          }),
        },
      },
    },
    async (request, reply) => {
      const { email, password } = request.body as { email: string; password: string }

      console.log('Tentativa de login:', { email, passwordLength: password.length })

      try {
        const userFromEmail = await prisma.user.findUnique({
          where: {
            email,
          },
        })

        if (!userFromEmail) {
          console.log('Usuário não encontrado:', email)
          throw new BadRequestError('Invalid credentials.')
        }

        console.log('Usuário encontrado:', { 
          id: userFromEmail.id, 
          email: userFromEmail.email, 
          hasPasswordHash: !!userFromEmail.passwordHash
        })

        // Verificar se tem senha
        const storedPassword = userFromEmail.passwordHash
        
        if (!storedPassword) {
          console.log('Usuário sem senha:', email)
          throw new BadRequestError(
            'User does not have a password, use social login.',
          )
        }

        const isPasswordValid = await compare(
          password,
          storedPassword,
        )

        console.log('Validação de senha:', isPasswordValid)

        if (!isPasswordValid) {
          console.log('Senha inválida para:', email)
          throw new BadRequestError('Invalid credentials.')
        }

        // Verificar se o usuário é GODADMIN
        const isGodAdmin = userFromEmail.email === 'godadmin@meudojo.com'
        
        // Buscar funções contextuais do usuário
        let contextualRoles = []
        let primaryRole = 'MEMBER'
        
        if (isGodAdmin) {
          primaryRole = 'GODADMIN'
        } else {
          // Buscar funções contextuais do usuário
          const userRoles = await prisma.userModalityRole.findMany({
            where: { userId: userFromEmail.id },
            include: {
              institution: {
                select: {
                  id: true,
                  name: true,
                  slug: true
                }
              },
              modality: {
                select: {
                  id: true,
                  name: true
                }
              }
            }
          })
          
          contextualRoles = userRoles.map(role => ({
            institutionId: role.institutionId,
            institutionSlug: role.institution.slug,
            modalityId: role.modalityId,
            role: role.role
          }))
          
          // Determinar role primário baseado nas funções contextuais
          if (contextualRoles.some(r => r.role === 'OWNER')) {
            primaryRole = 'OWNER'
          } else if (contextualRoles.some(r => r.role === 'ADMIN')) {
            primaryRole = 'ADMIN'
          } else if (contextualRoles.some(r => r.role === 'INSTRUCTOR')) {
            primaryRole = 'INSTRUCTOR'
          } else if (contextualRoles.some(r => r.role === 'STUDENT')) {
            primaryRole = 'STUDENT'
          }
        }
        
        const token = await reply.jwtSign(
          {
            sub: userFromEmail.id,
            role: primaryRole,
            contextualRoles: contextualRoles
          },
          {
            sign: {
              expiresIn: '7d',
            },
          },
        )

        console.log('Login bem-sucedido:', email)

        return reply.status(201).send({ 
          token,
          user: {
            id: userFromEmail.id,
            name: userFromEmail.name,
            email: userFromEmail.email,
            role: primaryRole,
            contextualRoles: contextualRoles
          }
        })
      } catch (error) {
        console.error('Erro no login:', error)
        throw error
      }
    },
  )
}
