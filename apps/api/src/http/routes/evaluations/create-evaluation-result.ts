import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { auth } from '@/http/middlewares/auth';
import { BadRequestError } from '../_errors/bad-request-error';
import { UnauthorizedError } from '../_errors/unauthorized-error';

const createEvaluationResultBodySchema = z.object({
  evaluationId: z.string().uuid('ID da avaliação inválido'),
  studentId: z.string().uuid('ID do aluno inválido'),
  criteriaScores: z.array(z.object({
    criterionId: z.string().uuid('ID do critério inválido'),
    score: z.number().min(0, 'Pontuação deve ser maior ou igual a 0'),
    scaleValue: z.string().optional(),
    comments: z.string().optional()
  })).min(1, 'Pelo menos uma pontuação de critério é obrigatória'),
  generalComments: z.string().optional(),
  recommendations: z.string().optional()
});

const createEvaluationResultResponseSchema = z.object({
  resultId: z.string().uuid(),
  totalScore: z.number(),
  percentage: z.number(),
  passed: z.boolean(),
  grade: z.string()
});

export async function createEvaluationResult(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .post(
      '/evaluation-results',
      {
        schema: {
          tags: ['evaluations'],
          summary: 'Create evaluation result',
          security: [{ bearerAuth: [] }],
          body: createEvaluationResultBodySchema,
          response: {
            201: createEvaluationResultResponseSchema
          }
        }
      },
      async (request, reply) => {
        const { sub: userId, role } = (request as any).user;
        const {
          evaluationId,
          studentId,
          criteriaScores,
          generalComments,
          recommendations
        } = request.body as {
          evaluationId: string
          studentId: string
          criteriaScores: Array<{
            criterionId: string
            score: number
            scaleValue?: string
            comments?: string
          }>
          generalComments?: string
          recommendations?: string
        };

        // Verificar permissões - apenas instrutores e acima podem avaliar
        if (!['ADMIN', 'OWNER', 'GODADMIN', 'TRAINER'].includes(role)) {
          throw new UnauthorizedError('Apenas instrutores podem realizar avaliações');
        }

        // Buscar a avaliação com critérios
        const evaluation = await prisma.evaluation.findUnique({
          where: { id: evaluationId },
          include: {
            evaluationCriteria: {
              include: {
                scaleOptions: true
              }
            },
            modality: true
          }
        });

        if (!evaluation) {
          throw new BadRequestError('Avaliação não encontrada');
        }

        if (!evaluation.isActive) {
          throw new BadRequestError('Esta avaliação não está ativa');
        }

        // Verificar se a avaliação tem pontuação máxima e mínima definidas
        if (!evaluation.maxScore) {
          throw new BadRequestError('Avaliação deve ter uma pontuação máxima definida');
        }

        if (!evaluation.passingScore) {
          throw new BadRequestError('Avaliação deve ter uma pontuação mínima para aprovação definida');
        }

        // Verificar se o aluno existe e tem acesso à modalidade
        const student = await prisma.user.findUnique({
          where: { id: studentId },
          include: {
            userInstitutions: {
              where: evaluation.modalityId ? {
                institution: {
                  institutionModalities: {
                    some: {
                      modality: {
                        id: evaluation.modalityId
                      }
                    }
                  }
                }
              } : {}
            }
          }
        });

        if (!student) {
          throw new BadRequestError('Aluno não encontrado');
        }

        if (evaluation.modalityId && student.userInstitutions.length === 0) {
          throw new BadRequestError('Aluno não tem acesso a esta modalidade');
        }

        // Verificar se o avaliador tem acesso à modalidade (se não for GODADMIN)
        if (role !== 'GODADMIN' && evaluation.modalityId) {
          const evaluatorInstitution = await prisma.userInstitution.findFirst({
            where: {
              userId,
              institution: {
                institutionModalities: {
                  some: {
                    modality: {
                      id: evaluation.modalityId
                    }
                  }
                }
              }
            }
          });

          if (!evaluatorInstitution) {
            throw new UnauthorizedError('Você não tem acesso a esta modalidade');
          }
        }

        // Verificar se já existe uma avaliação para este aluno
        const existingResult = await prisma.evaluationResult.findFirst({
          where: {
            evaluationId,
            studentId
          }
        });

        if (existingResult) {
          throw new BadRequestError('Este aluno já foi avaliado nesta avaliação');
        }

        // Validar se todos os critérios foram avaliados
        const criteriaIds = evaluation.evaluationCriteria.map(c => c.id);
        const scoredCriteriaIds = criteriaScores.map(cs => cs.criterionId);
        
        const missingCriteria = criteriaIds.filter(id => !scoredCriteriaIds.includes(id));
        if (missingCriteria.length > 0) {
          throw new BadRequestError('Todos os critérios devem ser avaliados');
        }

        // Validar pontuações dos critérios
        for (const criteriaScore of criteriaScores) {
          const criterion = evaluation.evaluationCriteria.find(c => c.id === criteriaScore.criterionId);
          if (!criterion) {
            throw new BadRequestError(`Critério ${criteriaScore.criterionId} não encontrado`);
          }

          if (criteriaScore.score > criterion.maxPoints) {
            throw new BadRequestError(`Pontuação para ${criterion.name} não pode exceder ${criterion.maxPoints}`);
          }

          // Validar valor da escala se fornecido
          if (criteriaScore.scaleValue && criterion.scaleOptions.length > 0) {
            const validScaleValue = criterion.scaleOptions.find(so => so.value === criteriaScore.scaleValue);
            if (!validScaleValue) {
              throw new BadRequestError(`Valor de escala inválido para ${criterion.name}`);
            }
          }
        }

        // Calcular pontuação total ponderada
        let totalScore = 0;
        const maxScore = evaluation.maxScore!; // Já verificado acima
        const passingScore = evaluation.passingScore!; // Já verificado acima
        
        for (const criteriaScore of criteriaScores) {
          const criterion = evaluation.evaluationCriteria.find(c => c.id === criteriaScore.criterionId)!;
          const weightedScore = (criteriaScore.score / criterion.maxPoints) * criterion.weight * maxScore;
          totalScore += weightedScore;
        }

        // Calcular porcentagem e determinar se passou
        const percentage = (totalScore / maxScore) * 100;
        const passed = totalScore >= passingScore;

        // Determinar nota baseada na porcentagem
        const grade = getGradeFromPercentage(percentage);

        // Criar resultado da avaliação com critérios
        const result = await prisma.evaluationResult.create({
          data: {
            evaluationId,
            studentId,
            totalScore,
            scores: {
              percentage,
              passed,
              grade,
              criteriaScores: criteriaScores.map(cs => ({
                criterionId: cs.criterionId,
                score: cs.score,
                scaleValue: cs.scaleValue,
                comments: cs.comments
              }))
            },
            feedback: generalComments || recommendations ? 
              [generalComments, recommendations].filter(Boolean).join('\n\n') : 
              undefined,
            criterionResults: {
              create: criteriaScores.map(cs => ({
                criterionId: cs.criterionId,
                score: cs.score,
                notes: cs.comments
              }))
            }
          }
        });

        // Se for uma avaliação de graduação e o aluno passou, atualizar pontuação
        if (evaluation.evaluationType === 'GRADUATION' && passed) {
          // Atualizar pontos do usuário na tabela UserPoints
          const userPoints = await prisma.userPoints.findFirst({
            where: {
              userId: studentId,
              institutionId: student.userInstitutions[0]?.institutionId
            }
          });
          
          if (userPoints) {
            await prisma.userPoints.update({
              where: { id: userPoints.id },
              data: {
                totalPoints: {
                  increment: Math.floor(totalScore * 10) // 10 pontos por ponto da avaliação
                }
              }
            });
          }

          // Verificar conquista de badge "Primeira Avaliação Aprovada"
          const existingBadge = await prisma.userBadge.findFirst({
            where: {
              userId: studentId,
              badge: {
                name: 'Primeira Aprovação'
              }
            }
          });

          if (!existingBadge) {
            const badge = await prisma.badge.findFirst({
              where: { name: 'Primeira Aprovação' }
            });

            if (badge) {
              await prisma.userBadge.create({
                data: {
                  userId: studentId,
                  badgeId: badge.id
                }
              });
            }
          }
        }

        return reply.status(201).send({
          resultId: result.id,
          totalScore,
          percentage,
          passed,
          grade
        });
      }
    );
}

function getGradeFromPercentage(percentage: number): string {
  if (percentage >= 90) return 'A';
  if (percentage >= 80) return 'B';
  if (percentage >= 70) return 'C';
  if (percentage >= 60) return 'D';
  return 'F';
}