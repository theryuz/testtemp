import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'

import { auth } from '@/http/middlewares/auth'
import { prisma } from '@/lib/prisma'
import { BadRequestError } from '../_errors/bad-request-error'
import { UnauthorizedError } from '../_errors/unauthorized-error'

export async function createAttendance(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(async function (app) {
      app.register(auth)

      app.post(
        '/organizations/:slug/classes/:classId/attendance',
        {
          schema: {
            tags: ['Attendance'],
            summary: 'Record attendance for a class',
            security: [{ bearerAuth: [] }],
            params: z.object({
              slug: z.string(),
              classId: z.string().uuid(),
            }),
            body: z.object({
              attendanceRecords: z.array(
                z.object({
                  studentId: z.string().uuid(),
                  present: z.boolean(),
                  notes: z.string().optional(),
                })
              ),
              date: z.string().datetime(),
            }),
            response: {
              201: z.object({
                message: z.string(),
                recordsCreated: z.number(),
              }),
            },
          },
        },
        async (request, reply) => {
          const { slug, classId } = request.params as { slug: string; classId: string }
          const { attendanceRecords, date } = request.body as {
            attendanceRecords: Array<{
              studentId: string
              present: boolean
              notes?: string
            }>
            date: string
          }

          const { organization, membership } = await request.getUserMembership(slug)
          const userId = await request.getCurrentUserId()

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

          // Verificar permissões - apenas instrutor da turma, ADMIN, OWNER ou GODADMIN
          const canRecordAttendance = ['ADMIN', 'OWNER', 'GODADMIN'].includes(membership.role) || 
                                     classInfo.instructorId === userId

          if (!canRecordAttendance) {
            throw new UnauthorizedError('You do not have permission to record attendance for this class.')
          }

          const attendanceDate = new Date(date)
          const today = new Date()
          today.setHours(23, 59, 59, 999)

          // Não permitir registrar frequência para datas futuras
          if (attendanceDate > today) {
            throw new BadRequestError('Cannot record attendance for future dates.')
          }

          // Verificar se todos os estudantes pertencem à turma
          const studentIds = attendanceRecords.map((record: { studentId: string; present: boolean; notes?: string }) => record.studentId)
          const classStudents = await prisma.classStudent.findMany({
            where: {
              classId,
              studentId: { in: studentIds },
              status: 'ACTIVE',
            },
          })

          if (classStudents.length !== studentIds.length) {
            throw new BadRequestError('Some students are not enrolled in this class.')
          }

          // Verificar se já existe registro de frequência para esta data
          const existingAttendance = await prisma.attendance.findMany({
            where: {
              classId,
              date: {
                gte: new Date(attendanceDate.getFullYear(), attendanceDate.getMonth(), attendanceDate.getDate()),
                lt: new Date(attendanceDate.getFullYear(), attendanceDate.getMonth(), attendanceDate.getDate() + 1),
              },
              studentId: { in: studentIds },
            },
          })

          if (existingAttendance.length > 0) {
            throw new BadRequestError('Attendance already recorded for this date. Use update endpoint to modify.')
          }

          // Criar registros de frequência
          const attendanceData = attendanceRecords.map((record: { studentId: string; present: boolean; notes?: string }) => ({
            classId,
            studentId: record.studentId,
            date: attendanceDate,
            present: record.present,
            notes: record.notes || null,
          }))

          await prisma.attendance.createMany({
            data: attendanceData,
          })

          // Atualizar pontuação dos alunos presentes (sistema de gamificação)
          const presentStudents = attendanceRecords
            .filter((record: { studentId: string; present: boolean; notes?: string }) => record.present)
            .map((record: { studentId: string; present: boolean; notes?: string }) => record.studentId)

          if (presentStudents.length > 0) {
            await prisma.userPoints.updateMany({
              where: {
                userId: { in: presentStudents },
                institutionId: organization.id,
              },
              data: {
                totalPoints: {
                  increment: 10, // +10 pontos por presença
                },
              },
            })

            // Criar registros de pontuação para usuários que não têm
            for (const studentId of presentStudents) {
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
                  totalPoints: 10,
                  currentLevel: 'Iniciante',
                },
                update: {
                  totalPoints: {
                    increment: 10,
                  },
                },
              })
            }
          }

          return reply.status(201).send({
            message: 'Attendance recorded successfully',
            recordsCreated: attendanceRecords.length,
          })
        }
      )
    })
}