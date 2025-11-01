import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { auth } from '@/http/middlewares/auth';
import { BadRequestError } from '../_errors/bad-request-error';
import { UnauthorizedError } from '../_errors/unauthorized-error';

const createChatBodySchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').optional(),
  type: z.enum(['PRIVATE', 'GROUP', 'CLASS', 'INSTITUTIONAL']),
  participantIds: z.array(z.string().uuid()).min(1, 'Pelo menos um participante é obrigatório'),
  classId: z.string().uuid().optional()
});

const createChatResponseSchema = z.object({
  conversationId: z.string().uuid(),
  conversation: z.object({
    id: z.string().uuid(),
    name: z.string().nullable(),
    type: z.enum(['PRIVATE', 'GROUP', 'CLASS', 'INSTITUTIONAL']),
    classId: z.string().uuid().nullable(),
    participants: z.any(),
    createdAt: z.date()
  })
});

export async function createChat(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .post(
      '/chats',
      {
        schema: {
          tags: ['chat'],
          summary: 'Create chat',
          security: [{ bearerAuth: [] }],
          body: createChatBodySchema,
          response: {
            200: createChatResponseSchema,
            201: createChatResponseSchema
          }
        }
      },
      async (request, reply) => {
        const { sub: userId, role } = request.user;
        const {
          name,
          type,
          participantIds,
          classId
        } = request.body;

        // Validações específicas por tipo de conversa
        if (type === 'PRIVATE' && participantIds.length !== 1) {
          throw new BadRequestError('Conversa privada deve ter exatamente 1 participante além do criador');
        }

        if (type === 'GROUP' && !name) {
          throw new BadRequestError('Conversa em grupo deve ter um nome');
        }

        if ((type === 'CLASS' || type === 'INSTITUTIONAL') && !['ADMIN', 'OWNER', 'GODADMIN'].includes(role)) {
          throw new UnauthorizedError('Apenas administradores podem criar conversas institucionais');
        }

        if (type === 'CLASS' && !classId) {
          throw new BadRequestError('Conversa de aula deve especificar a aula');
        }

        // Verificar se todos os participantes existem
        const participants = await prisma.user.findMany({
          where: {
            id: { in: participantIds }
          },
          select: {
            id: true,
            name: true,
            avatarUrl: true
          }
        });

        if (participants.length !== participantIds.length) {
          throw new BadRequestError('Um ou mais participantes não foram encontrados');
        }

        // Para conversa privada, verificar se já existe
        if (type === 'PRIVATE') {
          const allParticipants = [userId, ...participantIds].sort();
          
          const existingConversation = await prisma.conversation.findFirst({
            where: {
              type: 'PRIVATE'
            }
          });

          if (existingConversation) {
            const existingParticipants = Array.isArray(existingConversation.participants) 
              ? (existingConversation.participants as string[]).sort()
              : [];
            
            if (JSON.stringify(allParticipants) === JSON.stringify(existingParticipants)) {
              return reply.status(200).send({
                conversationId: existingConversation.id,
                conversation: existingConversation
              });
            }
          }
        }

        // Verificar acesso à aula se necessário
        if (classId) {
          const classAccess = await prisma.class.findFirst({
            where: {
              id: classId,
              OR: [
                { instructorId: userId },
                { classStudents: { some: { studentId: userId } } }
              ]
            }
          });

          if (!classAccess && role !== 'GODADMIN') {
            throw new UnauthorizedError('Você não tem acesso a esta aula');
          }
        }

        // Criar a conversa
        const allParticipants = [userId, ...participantIds];
        
        const conversation = await prisma.conversation.create({
          data: {
            name: type === 'PRIVATE' ? null : name,
            type,
            classId,
            participants: allParticipants
          }
        });

        return reply.status(201).send({
          conversationId: conversation.id,
          conversation
        });
      }
    );
}