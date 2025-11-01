import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { auth } from '@/http/middlewares/auth';
import { BadRequestError } from '../_errors/bad-request-error';
import { UnauthorizedError } from '../_errors/unauthorized-error';

const getEvaluationsParamsSchema = z.object({
  modalityId: z.string().uuid('ID da modalidade inválido')
});

const getEvaluationsQuerySchema = z.object({
  type: z.enum(['GRADUATION', 'PERFORMANCE', 'TECHNIQUE', 'KNOWLEDGE']).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10)
});

const getEvaluationsResponseSchema = z.object({
  evaluations: z.array(z.object({
    id: z.string().uuid(),
    title: z.string(),
    description: z.string().nullable(),
    evaluationType: z.enum(['GRADUATION', 'PERFORMANCE', 'TECHNIQUE', 'KNOWLEDGE']),
    maxScore: z.number(),
    passingScore: z.number(),
    isActive: z.boolean(),
    createdAt: z.date(),
    createdBy: z.object({
      id: z.string().uuid(),
      name: z.string(),
      email: z.string()
    }),
    criteria: z.array(z.object({
      id: z.string().uuid(),
      name: z.string(),
      description: z.string().nullable(),
      weight: z.number(),
      maxPoints: z.number(),
      evaluationScale: z.enum(['NUMERIC', 'LETTER', 'PASS_FAIL', 'CUSTOM']),
      orderIndex: z.number()
    })),
    _count: z.object({
      results: z.number()
    })
  })),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number()
  })
});

export async function getEvaluations(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/evaluations/:modalityId',
      {
        schema: {
          tags: ['evaluations'],
          summary: 'Get evaluations by modality',
          security: [{ bearerAuth: [] }],
          params: getEvaluationsParamsSchema,
          querystring: getEvaluationsQuerySchema,
          response: {
            200: getEvaluationsResponseSchema
          }
        }
      },
      async (request, reply) => {
        const { sub: userId, role } = request.user as { sub: string; role: 'GODADMIN' | 'ADMIN' | 'TRAINER' | 'MEMBER' | 'BILLING' };
        const { modalityId } = request.params;
        const { type, page = 1, limit = 10 } = request.query as {
          type?: 'GRADUATION' | 'PERFORMANCE' | 'TECHNIQUE' | 'KNOWLEDGE'
          page?: number
          limit?: number
        };

        // Verificar se a modalidade existe
        const modality = await prisma.modality.findUnique({
          where: { id: modalityId }
        });

        if (!modality) {
          throw new BadRequestError('Modalidade não encontrada');
        }

        // Verificar se o usuário tem acesso à modalidade (se não for GODADMIN)
        if (role !== 'GODADMIN') {
          const userInstitution = await prisma.userInstitution.findFirst({
            where: {
              userId,
              institution: {
                institutionModalities: {
                  some: { modalityId }
                }
              }
            }
          });

          if (!userInstitution) {
            throw new UnauthorizedError('Você não tem acesso a esta modalidade');
          }
        }

        // Construir filtros
        const where = {
          modalityId,
          ...(type && { evaluationType: type })
        };

        // Buscar avaliações com paginação
        const [evaluations, total] = await Promise.all([
          prisma.evaluation.findMany({
            where,
            include: {
              createdBy: {
                select: {
                  id: true,
                  name: true,
                  email: true
                }
              },
              evaluationCriteria: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                  weight: true,
                  maxPoints: true,
                  evaluationScale: true,
                  orderIndex: true
                },
                orderBy: {
                  orderIndex: 'asc'
                }
              },
              _count: {
                select: {
                  evaluationResults: true
                }
              }
            },
            orderBy: {
              createdAt: 'desc'
            },
            skip: (page - 1) * limit,
            take: limit
          }),
          prisma.evaluation.count({ where })
        ]);

        const totalPages = Math.ceil(total / limit);

        // Mapear os dados para o formato esperado pelo schema
        const mappedEvaluations = evaluations.map(evaluation => ({
          ...evaluation,
          evaluationType: evaluation.evaluationType as 'GRADUATION' | 'PERFORMANCE' | 'TECHNIQUE' | 'KNOWLEDGE',
          maxScore: evaluation.maxScore || 0,
          passingScore: evaluation.passingScore || 0,
          createdBy: evaluation.createdBy ? {
            ...evaluation.createdBy,
            name: evaluation.createdBy.name || 'Unknown'
          } : { id: '', name: 'Unknown', email: 'unknown@example.com' },
          criteria: evaluation.evaluationCriteria.map(criterion => ({
            ...criterion,
            evaluationScale: criterion.evaluationScale as 'NUMERIC' | 'LETTER' | 'PASS_FAIL' | 'CUSTOM'
          })),
          _count: {
            results: evaluation._count.evaluationResults
          }
        }));

        return reply.send({
          evaluations: mappedEvaluations,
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