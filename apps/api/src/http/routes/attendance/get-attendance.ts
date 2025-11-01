import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { prisma } from '@/lib/prisma'
import { BadRequestError } from '../_errors/bad-request-error'
import { UnauthorizedError } from '../_errors/unauthorized-error'

export async function getAttendance(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.register(auth)

      app.get(
        '/organizations/:slug/classes/:classId/attendance',
        {
          schema: {
            tags: ['Attendance'],
            summary: 'Get attendance records for a class',
            security: [{ bearerAuth: [] }],
            params: z.object({
              slug: z.string(),
              classId: z.string().uuid(),
            }),
            querystring: z.object({
              startDate: z.string().datetime().optional(),
              endDate: z.string().datetime().optional(),
              studentId: z.string().uuid().optional(),
            }),
            response: {
              200: z.object({
                attendance: z.array(
                  z.object({
                    id: z.string().uuid(),
                    date: z.date(),
                    present: z.boolean(),
                    notes: z.string().nullable(),
                    createdAt: z.date(),
                    student: z.object({
                      id: z.string().uuid(),
                      name: z.string().nullable(),
                      email: z.string(),
                      avatarUrl: z.string().nullable(),
                    }),
                  })
                ),
              }),
            },
          },
        },
        async (request, reply) => {
          const { slug, classId } = request.params as { slug: string; classId: string }
          const { startDate, endDate, studentId } = request.query as {
            startDate?: string
            endDate?: string
            studentId?: string
          }

          const { organization, membership } = await request.getUserMembership(slug)

          // Verificar se a turma existe e pertence à organização
          const classInfo = await prisma.class.findFirst({
            where: {
              id: classId,
              institutionId: organization.id,
            },
          })

          if (!classInfo) {
            throw new BadRequestError('Class not found.')
          }

          // Verificar permissões
          const userId = await request.getCurrentUserId()
          const canViewAll = ['ADMIN', 'OWNER', 'GODADMIN'].includes(membership.role) || 
                            classInfo.instructorId === userId

          if (!canViewAll && membership.role === 'STUDENT') {
            // Estudantes só podem ver sua própria frequência
            if (!studentId || studentId !== userId) {
              throw new UnauthorizedError('Students can only view their own attendance.')
            }
          }

          const whereClause: any = {
            classId,
            ...(startDate && { date: { gte: new Date(startDate) } }),
            ...(endDate && { date: { lte: new Date(endDate) } }),
            ...(studentId && { studentId }),
          }

          if (startDate && endDate) {
            whereClause.date = {
              gte: new Date(startDate),
              lte: new Date(endDate),
            }
          }

          const attendance = await prisma.attendance.findMany({
            where: whereClause,
            include: {
              student: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  avatarUrl: true,
                },
              },
            },
            orderBy: [
              { date: 'desc' },
              { student: { name: 'asc' } },
            ],
          })

          return reply.status(200).send({
            attendance,
          })
        }
      )
    })
}