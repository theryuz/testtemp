import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { prisma } from '@/lib/prisma'
import { BadRequestError } from '../_errors/bad-request-error'
import { UnauthorizedError } from '../_errors/unauthorized-error'

export async function createClass(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.register(auth)

      app.post(
        '/organizations/:slug/classes',
        {
          schema: {
            tags: ['Classes'],
            summary: 'Create a new class',
            security: [{ bearerAuth: [] }],
            params: z.object({
              slug: z.string(),
            }),
            body: z.object({
              name: z.string().min(1),
              modalityId: z.string().uuid(),
              instructorId: z.string().uuid(),
              schedule: z.record(z.any()).default({}),
              maxStudents: z.number().int().positive().default(30),
            }),
            response: {
              201: z.object({
                classId: z.string().uuid(),
              }),
            },
          },
        },
        async (request, reply) => {
          const { slug } = request.params as { slug: string }
          const { name, modalityId, instructorId, schedule, maxStudents } = request.body as {
            name: string
            modalityId: string
            instructorId: string
            schedule: Record<string, any>
            maxStudents: number
          }

          const { organization, membership } = await request.getUserMembership(slug)

          // Verificar permissões - apenas ADMIN, OWNER ou GODADMIN podem criar turmas
          if (!['ADMIN', 'OWNER', 'GODADMIN'].includes(membership.role)) {
            throw new UnauthorizedError('You do not have permission to create classes.')
          }

          // Verificar se a modalidade existe
          const modality = await prisma.modality.findUnique({
            where: { id: modalityId }
          })

          if (!modality) {
            throw new BadRequestError('Modality not found.')
          }

          // Verificar se o instrutor existe e faz parte da instituição
          const instructorMembership = await prisma.userInstitution.findFirst({
            where: {
              userId: instructorId,
              institutionId: organization.id,
              role: { in: ['INSTRUCTOR', 'ADMIN', 'OWNER'] }
            }
          })

          if (!instructorMembership) {
            // Fallback para o sistema legado
            const legacyInstructor = await prisma.member.findFirst({
              where: {
                userId: instructorId,
                organizationId: organization.id,
                role: { in: ['TRAINER', 'ADMIN'] }
              }
            })

            if (!legacyInstructor) {
              throw new BadRequestError('Instructor not found or not authorized to teach.')
            }
          }

          // Verificar se já existe uma turma com o mesmo nome na instituição
          const existingClass = await prisma.class.findFirst({
            where: {
              name,
              institutionId: organization.id
            }
          })

          if (existingClass) {
            throw new BadRequestError('A class with this name already exists in this institution.')
          }

          const newClass = await prisma.class.create({
            data: {
              name,
              institutionId: organization.id,
              modalityId,
              instructorId,
              schedule,
              maxStudents,
            },
          })

          return reply.status(201).send({
            classId: newClass.id,
          })
        }
      )
    })
}