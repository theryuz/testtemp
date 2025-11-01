import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { auth } from '@/http/middlewares/auth';
import { BadRequestError } from '../_errors/bad-request-error';
import { UnauthorizedError } from '../_errors/unauthorized-error';

const getEvaluationResultsParamsSchema = z.object({
  evaluationId: z.string().uuid('ID da avaliação inválido')
});

const getEvaluationResultsQuerySchema = z.object({
  studentId: z.string().uuid().optional(),
  passed: z.coerce.boolean().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10)
});

const getEvaluationResultsResponseSchema = z.object({
  evaluation: z.object({
    id: z.string().uuid(),
    title: z.string(),
    description: z.string().nullable(),
    evaluationType: z.string().nullable(),
    maxScore: z.number().nullable(),
    passingScore: z.number().nullable(),
    modalityId: z.string().uuid().nullable()
  }),
  results: z.array(z.object({
    student: z.object({
      id: z.string().uuid(),
      name: z.string().nullable(),
      email: z.string(),
      avatarUrl: z.string().nullable()
    }),
    criterionResults: z.array(z.object({
      criterion: z.object({
        id: z.string().uuid(),
        name: z.string(),
        description: z.string().nullable(),
        weight: z.number(),
        maxPoints: z.number(),
        evaluationScale: z.enum(['NUMERIC', 'LETTER', 'PASS_FAIL', 'CUSTOM'])
      }),
      score: z.number(),
      scaleValue: z.string().nullable(),
      comments: z.string().nullable()
    }))
  })),
  statistics: z.object({
    totalResults: z.number(),
    passedCount: z.number(),
    failedCount: z.number(),
    passRate: z.number(),
    averageScore: z.number(),
    averagePercentage: z.number()
  }),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number()
  })
});

export async function getEvaluationResults(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/evaluation-results/:evaluationId',
      {
        schema: {
          tags: ['evaluations'],
          summary: 'Get evaluation results',
          security: [{ bearerAuth: [] }],
          params: getEvaluationResultsParamsSchema,
          querystring: getEvaluationResultsQuerySchema,
          response: {
            200: getEvaluationResultsResponseSchema
          }
        }
      },
      async (request, reply) => {
        const { sub: userId, role } = request.user as { sub: string; role: 'GODADMIN' | 'ADMIN' | 'TRAINER' | 'MEMBER' | 'BILLING' };
        const { evaluationId } = request.params;
        const { studentId, passed, page = 1, limit = 10 } = request.query as {
          studentId?: string
          passed?: boolean
          page?: number
          limit?: number
        };

        // Buscar a avaliação
        const evaluation = await prisma.evaluation.findUnique({
          where: { id: evaluationId },
          select: {
            id: true,
            title: true,
            description: true,
            evaluationType: true,
            maxScore: true,
            passingScore: true,
            modalityId: true
          }
        });

        if (!evaluation) {
          throw new BadRequestError('Avaliação não encontrada');
        }

        // Verificar se o usuário tem acesso (se não for GODADMIN)
        if (role !== 'GODADMIN') {
          const userInstitution = await prisma.userInstitution.findFirst({
            where: {
              userId
            }
          });

          if (!userInstitution) {
            throw new UnauthorizedError('Você não tem acesso a esta avaliação');
          }
        }

        // Aplicar filtros opcionais
        let whereClause: any = {
          evaluationId
        };

        if (studentId) {
          whereClause.studentId = studentId;
        }
        // Campo 'passed' não existe no modelo, será calculado baseado no totalScore

        // Buscar resultados com paginação
        const [results, total] = await Promise.all([
          prisma.evaluationResult.findMany({
            where: whereClause,
            include: {
              student: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  avatarUrl: true
                }
              },
              criterionResults: {
                include: {
                  criterion: {
                    select: {
                      id: true,
                      name: true,
                      description: true,
                      weight: true,
                      maxPoints: true,
                      evaluationScale: true
                    }
                  }
                },
                orderBy: {
                  criterion: {
                    orderIndex: 'asc'
                  }
                }
              }
            },
            orderBy: {
              createdAt: 'desc'
            },
            skip: (page - 1) * limit,
            take: limit
          }),
          prisma.evaluationResult.count({ where: whereClause })
        ]);

        // Calcular estatísticas
        let statistics = {
          totalResults: 0,
          passedCount: 0,
          failedCount: 0,
          passRate: 0,
          averageScore: 0,
          averagePercentage: 0
        };

        if (true) {
          const allResults = await prisma.evaluationResult.findMany({
            where: { evaluationId },
            select: {
              totalScore: true
            }
          });

          if (allResults.length > 0 && evaluation.maxScore && evaluation.passingScore) {
            const passedCount = allResults.filter(r => Number(r.totalScore) >= evaluation.passingScore!).length;
            const averageScore = allResults.reduce((sum, r) => sum + Number(r.totalScore), 0) / allResults.length;
            const averagePercentage = (averageScore / evaluation.maxScore) * 100;
            
            statistics = {
              totalResults: allResults.length,
              passedCount,
              failedCount: allResults.length - passedCount,
              passRate: (passedCount / allResults.length) * 100,
              averageScore,
              averagePercentage
            };
          }
        }

        const totalPages = Math.ceil(total / limit);

        // Transformar os dados para corresponder ao schema
        const transformedResults = results.map(result => ({
          student: result.student,
          criterionResults: result.criterionResults.map(cr => ({
            criterion: {
              ...cr.criterion,
              evaluationScale: cr.criterion.evaluationScale as 'NUMERIC' | 'LETTER' | 'PASS_FAIL' | 'CUSTOM'
            },
            score: cr.score,
            scaleValue: null, // Campo não existe no modelo atual
            comments: cr.notes || null // Mapear notes para comments
          }))
        }));

        return reply.send({
          evaluation,
          results: transformedResults,
          statistics,
          pagination: {
            page,
            limit,
            total,
            totalPages
          }
        });
      }
    );
}