import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { auth } from '@/http/middlewares/auth';
import { UnauthorizedError } from '../_errors/unauthorized-error';

const getChatsQuerySchema = z.object({
  type: z.enum(['PRIVATE', 'GROUP', 'CLASS', 'INSTITUTIONAL']).optional(),
  classId: z.string().uuid().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20)
});

const getChatsResponseSchema = z.object({
  conversations: z.array(z.object({
    id: z.string().uuid(),
    name: z.string().nullable(),
    type: z.enum(['PRIVATE', 'GROUP', 'CLASS', 'INSTITUTIONAL']),
    classId: z.string().uuid().nullable(),
    participants: z.any(),
    createdAt: z.date(),
    lastMessage: z.object({
      id: z.string().uuid(),
      content: z.string(),
      createdAt: z.date(),
      sender: z.object({
        id: z.string().uuid(),
        name: z.string().nullable(),
        avatarUrl: z.string().nullable()
      })
    }).nullable(),
    unreadCount: z.number()
  })),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number()
  })
});

export async function getChats(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/chats',
      {
        schema: {
          tags: ['chat'],
          summary: 'Get user chats',
          security: [{ bearerAuth: [] }],
          querystring: getChatsQuerySchema,
          response: {
            200: getChatsResponseSchema
          }
        }
      },
      async (request, reply) => {
        const { sub: userId } = request.user;
        const { type, classId, page, limit } = request.query;

        // Construir filtros
        const where: any = {};

        if (type) {
          where.type = type;
        }

        if (classId) {
          where.classId = classId;
        }

        // Buscar conversas com paginação
        const [conversations, total] = await Promise.all([
          prisma.conversation.findMany({
            where: {
              ...where,
              participants: {
                path: '$',
                array_contains: [userId]
              }
            },
            include: {
              messages: {
                include: {
                  sender: {
                    select: {
                      id: true,
                      name: true,
                      avatarUrl: true
                    }
                  }
                },
                orderBy: {
                  createdAt: 'desc'
                },
                take: 1
              }
            },
            orderBy: {
              createdAt: 'desc'
            },
            skip: (page - 1) * limit,
            take: limit
          }),
          prisma.conversation.count({ 
            where: {
              ...where,
              participants: {
                path: '$',
                array_contains: [userId]
              }
            }
          })
        ]);

        // Calcular mensagens não lidas para cada conversa
        const conversationsWithUnreadCount = await Promise.all(
          conversations.map(async (conversation) => {
            // Contar mensagens não lidas (simplificado - sem sistema de leitura por enquanto)
            const unreadCount = await prisma.message.count({
              where: {
                conversationId: conversation.id,
                senderId: { not: userId },
                isRead: false
              }
            });

            const lastMessage = conversation.messages[0];
            
            return {
              id: conversation.id,
              name: conversation.name,
              type: conversation.type,
              classId: conversation.classId,
              participants: Array.isArray(conversation.participants) 
                ? conversation.participants as string[]
                : [],
              createdAt: conversation.createdAt,
              lastMessage: lastMessage ? {
                id: lastMessage.id,
                content: lastMessage.content,
                createdAt: lastMessage.createdAt,
                sender: {
                  id: lastMessage.sender.id,
                  name: lastMessage.sender.name,
                  avatarUrl: lastMessage.sender.avatarUrl
                }
              } : null,
              unreadCount
            };
          })
        );

        const totalPages = Math.ceil(total / limit);

        return reply.send({
          conversations: conversationsWithUnreadCount,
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