import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { auth } from '@/http/middlewares/auth';
import { BadRequestError } from '../_errors/bad-request-error';
import { UnauthorizedError } from '../_errors/unauthorized-error';

const createEvaluationBodySchema = z.object({
  title: z.string().min(1, 'Título é obrigatório'),
  description: z.string().optional(),
  modalityId: z.string().uuid('ID da modalidade inválido'),
  evaluationType: z.enum(['GRADUATION', 'PERFORMANCE', 'TECHNIQUE', 'KNOWLEDGE']),
  maxScore: z.number().min(1, 'Pontuação máxima deve ser maior que 0'),
  passingScore: z.number().min(0, 'Nota mínima deve ser maior ou igual a 0'),
  criteria: z.array(z.object({
    name: z.string().min(1, 'Nome do critério é obrigatório'),
    description: z.string().optional(),
    weight: z.number().min(0.1, 'Peso deve ser maior que 0.1').max(1, 'Peso deve ser menor ou igual a 1'),
    maxPoints: z.number().min(1, 'Pontos máximos devem ser maior que 0'),
    evaluationScale: z.enum(['NUMERIC', 'LETTER', 'PASS_FAIL', 'CUSTOM']),
    scaleOptions: z.array(z.object({
      value: z.string(),
      points: z.number(),
      description: z.string().optional()
    })).optional()
  })).min(1, 'Pelo menos um critério é obrigatório')
});

const createEvaluationResponseSchema = z.object({
  evaluationId: z.string().uuid()
});

export async function createEvaluation(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .post(
      '/evaluations',
      {
        schema: {
          tags: ['evaluations'],
          summary: 'Create evaluation',
          security: [{ bearerAuth: [] }],
          body: createEvaluationBodySchema,
          response: {
            201: createEvaluationResponseSchema
          }
        }
      },
      async (request, reply) => {
        const { sub: userId, role } = request.user;
        const {
          title,
          description,
          modalityId,
          evaluationType,
          maxScore,
          passingScore,
          criteria
        } = request.body;

        // Verificar permissões - apenas instrutores e acima podem criar avaliações
        if (!['ADMIN', 'OWNER', 'GODADMIN', 'TRAINER'].includes(role)) {
          throw new UnauthorizedError('Apenas instrutores podem criar avaliações');
        }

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

        // Validar se a nota mínima não é maior que a pontuação máxima
        if (passingScore > maxScore) {
          throw new BadRequestError('Nota mínima não pode ser maior que a pontuação máxima');
        }

        // Validar se a soma dos pesos dos critérios é 1.0
        const totalWeight = criteria.reduce((sum, criterion) => sum + criterion.weight, 0);
        if (Math.abs(totalWeight - 1.0) > 0.01) {
          throw new BadRequestError('A soma dos pesos dos critérios deve ser igual a 1.0');
        }

        // Validar se a soma dos pontos máximos dos critérios não excede a pontuação máxima
        const totalMaxPoints = criteria.reduce((sum, criterion) => sum + criterion.maxPoints, 0);
        if (totalMaxPoints > maxScore) {
          throw new BadRequestError('A soma dos pontos máximos dos critérios não pode exceder a pontuação máxima da avaliação');
        }

        // Criar a avaliação com critérios
        const evaluation = await prisma.evaluation.create({
          data: {
            title,
            description,
            modalityId,
            createdById: userId,
            evaluationType,
            maxScore,
            passingScore,
            evaluationCriteria: {
              create: criteria.map((criterion, index) => ({
                name: criterion.name,
                description: criterion.description,
                weight: criterion.weight,
                maxPoints: criterion.maxPoints,
                evaluationScale: criterion.evaluationScale,
                orderIndex: index + 1,
                scaleOptions: criterion.scaleOptions ? {
                  create: criterion.scaleOptions.map((option, optionIndex) => ({
                    value: option.value,
                    points: option.points,
                    description: option.description,
                    orderIndex: optionIndex + 1
                  }))
                } : undefined
              }))
            }
          }
        });

        return reply.status(201).send({
          evaluationId: evaluation.id
        });
      }
    );
}