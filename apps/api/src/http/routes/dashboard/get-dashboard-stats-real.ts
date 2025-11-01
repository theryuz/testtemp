import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';

export async function getDashboardStatsReal(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/organizations/:slug/dashboard/stats',
      {
        schema: {
          tags: ['Dashboard'],
          summary: 'Get real dashboard statistics',
          security: [{ bearerAuth: [] }],
          params: z.object({
            slug: z.string(),
          }),
          querystring: z.object({
            modalityId: z.string().uuid().optional(),
          }),
          response: {
            200: z.object({
              totalStudents: z.number(),
              totalClasses: z.number(),
              attendanceRate: z.number(),
              totalBadges: z.number(),
              recentActivities: z.array(
                z.object({
                  id: z.string(),
                  type: z.string(),
                  description: z.string(),
                  timestamp: z.string(),
                })
              ),
            }),
          },
        },
      },
      async (request, reply) => {
        const { slug } = request.params as { slug: string };
        const { modalityId } = request.query as { modalityId?: string };
        const userId = await request.getCurrentUserId();
        const { organization } = await request.getUserMembership(slug);

        // Buscar total de estudantes
        const totalStudents = await prisma.classStudent.count({
          where: {
            class: {
              institutionId: organization.id,
              ...(modalityId && { modalityId }),
            },
          },
        });

        // Buscar total de turmas
        const totalClasses = await prisma.class.count({
          where: {
            institutionId: organization.id,
            ...(modalityId && { modalityId }),
            status: 'ACTIVE',
          },
        });

        // Calcular taxa de frequência
        const totalAttendanceRecords = await prisma.attendance.count({
          where: {
            class: {
              institutionId: organization.id,
              ...(modalityId && { modalityId }),
            },
          },
        });

        const presentAttendanceRecords = await prisma.attendance.count({
          where: {
            class: {
              institutionId: organization.id,
              ...(modalityId && { modalityId }),
            },
            status: 'PRESENT',
          },
        });

        const attendanceRate = totalAttendanceRecords > 0 
          ? Math.round((presentAttendanceRecords / totalAttendanceRecords) * 100 * 100) / 100
          : 0;

        // Buscar total de badges conquistados
        const totalBadges = await prisma.userBadge.count({
          where: {
            user: {
              userInstitutions: {
                some: {
                  institutionId: organization.id,
                },
              },
            },
          },
        });

        // Buscar atividades recentes
        const recentAttendances = await prisma.attendance.findMany({
          where: {
            class: {
              institutionId: organization.id,
              ...(modalityId && { modalityId }),
            },
            studentId: userId,
          },
          include: {
            class: {
              include: {
                modality: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 3,
        });

        const recentBadges = await prisma.userBadge.findMany({
          where: {
            userId,
          },
          include: {
            badge: true,
          },
          orderBy: {
            earnedAt: 'desc',
          },
          take: 2,
        });

        const recentActivities = [
          ...recentAttendances.map((attendance) => ({
            id: attendance.id,
            type: 'attendance',
            description: `Presença marcada na aula de ${attendance.class.modality.name}`,
            timestamp: attendance.createdAt.toISOString(),
          })),
          ...recentBadges.map((userBadge) => ({
            id: userBadge.id,
            type: 'badge',
            description: `Conquistou o badge "${userBadge.badge.name}"`,
            timestamp: userBadge.earnedAt.toISOString(),
          })),
        ]
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
          .slice(0, 5)
          .map((activity) => ({
            ...activity,
            timestamp: new Intl.RelativeTimeFormat('pt-BR').format(
              Math.floor((new Date(activity.timestamp).getTime() - Date.now()) / (1000 * 60 * 60)),
              'hour'
            ),
          }));

        return reply.status(200).send({
          totalStudents,
          totalClasses,
          attendanceRate,
          totalBadges,
          recentActivities,
        });
      }
    );
}