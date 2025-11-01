import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { BadRequestError } from '@/http/routes/_errors/bad-request-error';
import { prisma } from '@/lib/prisma';

export async function manageUserContextualRoles(app: FastifyInstance) {
  // Endpoint para gerenciar funções contextuais do usuário
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .put(
      '/admin/users/:userId/contextual-roles',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Manage user contextual roles by modality and institution (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          params: z.object({
            userId: z.string().uuid('ID do usuário deve ser um UUID válido'),
          }),
          body: z.object({
            roles: z.array(
              z.object({
                institutionId: z.string().uuid('ID da instituição deve ser um UUID válido'),
                modalityId: z.string().uuid('ID da modalidade deve ser um UUID válido'),
                role: z.enum(['OWNER', 'ADMIN', 'INSTRUCTOR', 'STUDENT', 'FINANCIAL'], {
                  errorMap: () => ({ message: 'Função deve ser OWNER, ADMIN, INSTRUCTOR, STUDENT ou FINANCIAL' })
                })
              })
            )
          }),
          response: {
            200: z.object({
              message: z.string(),
              roles: z.array(
                z.object({
                  id: z.string(),
                  institutionId: z.string(),
                  modalityId: z.string(),
                  role: z.string(),
                  institution: z.object({
                    id: z.string(),
                    name: z.string(),
                  }),
                  modality: z.object({
                    id: z.string(),
                    name: z.string(),
                  })
                })
              )
            })
          }
        }
      },
      async (request, reply) => {
        const userId = await request.getCurrentUserId();
        const { userId: targetUserId } = request.params;
        const { roles } = request.body;

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        });

        const isGodAdmin = user?.email === 'godadmin@meudojo.com';

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can manage user contextual roles.'
          );
        }

        // Verificar se o usuário alvo existe
        const targetUser = await prisma.user.findUnique({
          where: { id: targetUserId },
          select: { id: true, name: true },
        });

        if (!targetUser) {
          throw new BadRequestError('Usuário não encontrado.');
        }

        // Validar se todas as instituições e modalidades existem
        for (const roleData of roles) {
          const institution = await prisma.organization.findUnique({
            where: { id: roleData.institutionId },
          });

          if (!institution) {
            throw new BadRequestError(`Instituição com ID ${roleData.institutionId} não encontrada.`);
          }

          const modality = await prisma.modality.findUnique({
            where: { id: roleData.modalityId },
          });

          if (!modality) {
            throw new BadRequestError(`Modalidade com ID ${roleData.modalityId} não encontrada.`);
          }

          // Verificar se a modalidade está disponível na instituição
          const institutionModality = await prisma.institutionModality.findUnique({
            where: {
              institutionId_modalityId: {
                institutionId: roleData.institutionId,
                modalityId: roleData.modalityId,
              },
            },
          });

          if (!institutionModality) {
            throw new BadRequestError(
              `A modalidade ${modality.name} não está disponível na instituição ${institution.name}.`
            );
          }
        }

        // Remover todas as funções contextuais existentes do usuário
        await prisma.userModalityRole.deleteMany({
          where: { userId: targetUserId },
        });

        // Criar as novas funções contextuais
        const createdRoles = await Promise.all(
          roles.map(async (roleData) => {
            return await prisma.userModalityRole.create({
              data: {
                userId: targetUserId,
                institutionId: roleData.institutionId,
                modalityId: roleData.modalityId,
                role: roleData.role,
              },
              include: {
                institution: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
                modality: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            });
          })
        );

        return reply.status(200).send({
          message: `Funções contextuais do usuário ${targetUser.name} atualizadas com sucesso.`,
          roles: createdRoles,
        });
      }
    );

  // Endpoint para listar funções contextuais de um usuário
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/admin/users/:userId/contextual-roles',
      {
        schema: {
          tags: ['Admin'],
          summary: 'Get user contextual roles (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          params: z.object({
            userId: z.string().uuid('ID do usuário deve ser um UUID válido'),
          }),
          response: {
            200: z.object({
              roles: z.array(
                z.object({
                  id: z.string(),
                  institutionId: z.string(),
                  modalityId: z.string(),
                  role: z.string(),
                  institution: z.object({
                    id: z.string(),
                    name: z.string(),
                  }),
                  modality: z.object({
                    id: z.string(),
                    name: z.string(),
                  })
                })
              )
            })
          }
        }
      },
      async (request, reply) => {
        const userId = await request.getCurrentUserId();
        const { userId: targetUserId } = request.params;

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        });

        const isGodAdmin = user?.email === 'godadmin@meudojo.com';

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can view user contextual roles.'
          );
        }

        // Buscar funções contextuais do usuário
        const roles = await prisma.userModalityRole.findMany({
          where: { userId: targetUserId },
          include: {
            institution: {
              select: {
                id: true,
                name: true,
              },
            },
            modality: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: [
            { institution: { name: 'asc' } },
            { modality: { name: 'asc' } },
          ],
        });

        return reply.status(200).send({ roles });
      }
    );

  // Endpoint para listar combinações disponíveis de instituição-modalidade
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/admin/institution-modality-combinations',
      {
        schema: {
          tags: ['Admin'],
          summary: 'List available institution-modality combinations (GODADMIN only)',
          security: [{ bearerAuth: [] }],
          response: {
            200: z.object({
              combinations: z.array(
                z.object({
                  institutionId: z.string(),
                  institutionName: z.string(),
                  modalityId: z.string(),
                  modalityName: z.string(),
                })
              )
            })
          }
        }
      },
      async (request, reply) => {
        const userId = await request.getCurrentUserId();

        // Verificar se o usuário é GODADMIN
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        });

        const isGodAdmin = user?.email === 'godadmin@meudojo.com';

        if (!isGodAdmin) {
          throw new UnauthorizedError(
            'Only GODADMIN can view institution-modality combinations.'
          );
        }

        // Buscar todas as combinações disponíveis
        const combinations = await prisma.institutionModality.findMany({
          include: {
            institution: {
              select: {
                id: true,
                name: true,
              },
            },
            modality: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: [
            { institution: { name: 'asc' } },
            { modality: { name: 'asc' } },
          ],
        });

        const formattedCombinations = combinations.map((combo) => ({
          institutionId: combo.institution.id,
          institutionName: combo.institution.name,
          modalityId: combo.modality.id,
          modalityName: combo.modality.name,
        }));

        return reply.status(200).send({ combinations: formattedCombinations });
      }
    );
}