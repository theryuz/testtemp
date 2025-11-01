import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';
import { env } from '@meudojo/env';
import { ConversationType } from '@prisma/client';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
  institutionId?: string;
}

interface ChatMessage {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  chatId: string;
  timestamp: Date;
  type: 'text' | 'image' | 'file';
  metadata?: any;
}

interface ChatRoom {
  id: string;
  name: string;
  type: ConversationType;
  participants: string[];
  institutionId?: string;
  modalityId?: string;
}

export class ChatServer {
  private io: SocketIOServer;
  private connectedUsers = new Map<string, AuthenticatedSocket>();
  private userRooms = new Map<string, Set<string>>();

  constructor(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        methods: ['GET', 'POST'],
        credentials: true
      }
    });

    this.setupMiddleware();
    this.setupEventHandlers();
  }

  private setupMiddleware() {
    // Middleware de autenticação
    this.io.use(async (socket: AuthenticatedSocket, next: any) => {
      try {
        const token = (socket as any).handshake.auth.token;
        if (!token) {
          return next(new Error('Token de autenticação necessário'));
        }

        const decoded = jwt.verify(token, env.JWT_SECRET) as { sub: string; role: string; };
        const user = await prisma.user.findUnique({
          where: { id: decoded.sub },
          include: {
            userInstitutions: {
              include: {
                institution: true
              }
            }
          }
        });

        if (!user) {
          return next(new Error('Usuário não encontrado'));
        }

        socket.userId = user.id;
        socket.userRole = decoded.role;
        socket.institutionId = user.userInstitutions[0]?.institutionId;
        
        next();
      } catch (error) {
        next(new Error('Token inválido'));
      }
    });
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket: AuthenticatedSocket) => {
      console.log(`Usuário conectado: ${socket.userId}`);
      
      // Armazenar conexão do usuário
      if (socket.userId) {
        this.connectedUsers.set(socket.userId, socket);
        this.joinUserRooms(socket);
      }

      // Eventos de chat
      (socket as Socket).on('join_chat', (chatId: string) => this.handleJoinChat(socket, chatId));
      (socket as Socket).on('leave_chat', (chatId: string) => this.handleLeaveChat(socket, chatId));
      (socket as Socket).on('send_message', (data: any) => this.handleSendMessage(socket, data));
      (socket as Socket).on('typing_start', (chatId: string) => this.handleTypingStart(socket, chatId));
      (socket as Socket).on('typing_stop', (chatId: string) => this.handleTypingStop(socket, chatId));
      (socket as Socket).on('mark_as_read', (data: any) => this.handleMarkAsRead(socket, data));
      
      // Eventos de salas
      (socket as Socket).on('create_group', (data: any) => this.handleCreateGroup(socket, data));
      (socket as Socket).on('invite_to_group', (data: any) => this.handleInviteToGroup(socket, data));
      
      // Desconexão
      (socket as Socket).on('disconnect', () => this.handleDisconnect(socket));
    });
  }

  private async joinUserRooms(socket: AuthenticatedSocket) {
    if (!socket.userId) return;

    try {
      // Buscar conversas do usuário
      const userConversations = await prisma.conversation.findMany({
        where: {
          participants: {
            array_contains: socket.userId
          }
        }
      });

      const roomIds = new Set<string>();
      
      for (const conversation of userConversations) {
        const roomId = `chat_${conversation.id}`;
        (socket as Socket).join(roomId);
        roomIds.add(roomId);
      }

      // Entrar em salas da instituição
      if (socket.institutionId) {
        const institutionRoom = `institution_${socket.institutionId}`;
        (socket as Socket).join(institutionRoom);
        roomIds.add(institutionRoom);
      }

      this.userRooms.set(socket.userId, roomIds);
      
      // Notificar usuário sobre salas disponíveis
      (socket as Socket).emit('rooms_joined', Array.from(roomIds));
      
    } catch (error) {
      console.error('Erro ao entrar nas salas:', error);
    }
  }

  private async handleJoinChat(socket: AuthenticatedSocket, chatId: string) {
    if (!socket.userId) return;

    try {
      // Verificar se o usuário tem acesso à conversa
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: chatId,
          participants: {
            array_contains: socket.userId
          }
        }
      });

      if (!conversation) {
        (socket as Socket).emit('error', { message: 'Acesso negado ao chat' });
        return;
      }

      const roomId = `chat_${chatId}`;
      (socket as Socket).join(roomId);
      
      // Buscar mensagens recentes
      const messages = await prisma.message.findMany({
        where: { conversationId: chatId },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              avatarUrl: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 50
      });

      (socket as Socket).emit('chat_history', {
        chatId,
        messages: messages.reverse()
      });

      // Notificar outros participantes
      (socket as Socket).to(roomId).emit('user_joined', {
        userId: socket.userId,
        chatId
      });
      
    } catch (error) {
      console.error('Erro ao entrar no chat:', error);
      (socket as Socket).emit('error', { message: 'Erro ao entrar no chat' });
    }
  }

  private handleLeaveChat(socket: AuthenticatedSocket, chatId: string) {
    const roomId = `chat_${chatId}`;
    (socket as Socket).leave(roomId);
    
    (socket as Socket).to(roomId).emit('user_left', {
      userId: socket.userId,
      chatId
    });
  }

  private async handleSendMessage(socket: AuthenticatedSocket, data: any) {
    if (!socket.userId) return;

    try {
      const { chatId, content, type = 'text', metadata } = data;

      // Verificar acesso à conversa
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: chatId,
          participants: {
            array_contains: socket.userId
          }
        }
      });

      if (!conversation) {
        (socket as Socket).emit('error', { message: 'Acesso negado ao chat' });
        return;
      }

      // Criar mensagem no banco
      const message = await prisma.message.create({
        data: {
          conversationId: chatId,
          senderId: socket.userId,
          content,
          attachments: metadata || []
        },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              avatarUrl: true
            }
          }
        }
      });

      // Enviar mensagem para todos os participantes
      const roomId = `chat_${chatId}`;
      this.io.to(roomId).emit('new_message', {
        id: message.id,
        content: message.content,
        senderId: message.senderId,
        senderName: message.sender.name,
        senderAvatar: message.sender.avatarUrl,
        chatId: message.conversationId,
        timestamp: message.createdAt,
        type: 'text',
        metadata: message.attachments
      });

      // Atualizar conversa (timestamp é atualizado automaticamente)
      await prisma.conversation.update({
        where: { id: chatId },
        data: { name: conversation.name }
      });
      
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      (socket as Socket).emit('error', { message: 'Erro ao enviar mensagem' });
    }
  }

  private handleTypingStart(socket: AuthenticatedSocket, chatId: string) {
    const roomId = `chat_${chatId}`;
    (socket as Socket).to(roomId).emit('user_typing', {
      userId: socket.userId,
      chatId,
      typing: true
    });
  }

  private handleTypingStop(socket: AuthenticatedSocket, chatId: string) {
    const roomId = `chat_${chatId}`;
    (socket as Socket).to(roomId).emit('user_typing', {
      userId: socket.userId,
      chatId,
      typing: false
    });
  }

  private async handleMarkAsRead(socket: AuthenticatedSocket, data: any) {
    if (!socket.userId) return;

    try {
      const { chatId, messageId } = data;

      // TODO: Implementar sistema de leitura de mensagens
      // Atualmente não há modelo MessageRead no schema
      
      // Notificar outros participantes
      const roomId = `chat_${chatId}`;
      (socket as Socket).to(roomId).emit('message_read', {
        userId: socket.userId,
        messageId,
        chatId
      });
      
    } catch (error) {
      console.error('Erro ao marcar como lida:', error);
    }
  }

  private async handleCreateGroup(socket: AuthenticatedSocket, data: any) {
    if (!socket.userId) return;

    try {
      const { name, participantIds } = data;

      // Criar conversa em grupo
      const conversation = await prisma.conversation.create({
        data: {
          name,
          type: 'GROUP' as ConversationType,
          participants: [socket.userId, ...participantIds]
        }
      });

      // Notificar todos os participantes
      const roomId = `chat_${conversation.id}`;
      for (const participantId of conversation.participants as string[]) {
        const userSocket = this.connectedUsers.get(participantId);
        if (userSocket) {
          (userSocket as Socket).join(roomId);
          (userSocket as Socket).emit('group_created', {
            conversation: {
              id: conversation.id,
              name: conversation.name,
              type: conversation.type,
              participants: conversation.participants
            }
          });
        }
      }
      
    } catch (error) {
      console.error('Erro ao criar grupo:', error);
      (socket as Socket).emit('error', { message: 'Erro ao criar grupo' });
    }
  }

  private async handleInviteToGroup(socket: AuthenticatedSocket, data: any) {
    if (!socket.userId) return;

    try {
      const { chatId, userIds } = data;

      // Verificar se o usuário tem acesso à conversa
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: chatId,
          participants: {
            array_contains: socket.userId
          }
        }
      });

      if (!conversation) {
        (socket as Socket).emit('error', { message: 'Acesso negado à conversa' });
        return;
      }

      // Adicionar novos participantes à conversa
      const currentParticipants = conversation.participants as string[];
      const newParticipants = [...currentParticipants, ...userIds];
      
      await prisma.conversation.update({
        where: { id: chatId },
        data: {
          participants: newParticipants
        }
      });

      // Notificar novos participantes
      for (const userId of userIds) {
        const userSocket = this.connectedUsers.get(userId);
        if (userSocket) {
          const roomId = `chat_${chatId}`;
          (userSocket as Socket).join(roomId);
          (userSocket as Socket).emit('invited_to_group', { chatId });
        }
      }

      // Notificar todos os participantes
      const roomId = `chat_${chatId}`;
      this.io.to(roomId).emit('users_added', {
        chatId,
        addedUserIds: userIds
      });
      
    } catch (error) {
      console.error('Erro ao convidar para grupo:', error);
      (socket as Socket).emit('error', { message: 'Erro ao convidar usuários' });
    }
  }

  private handleDisconnect(socket: AuthenticatedSocket) {
    console.log(`Usuário desconectado: ${socket.userId}`);
    
    if (socket.userId) {
      this.connectedUsers.delete(socket.userId);
      this.userRooms.delete(socket.userId);
      
      // Notificar outros usuários sobre a desconexão
      (socket as Socket).broadcast.emit('user_disconnected', {
        userId: socket.userId
      });
    }
  }

  // Métodos públicos para enviar mensagens do servidor
  public sendNotificationToUser(userId: string, notification: any) {
    const userSocket = this.connectedUsers.get(userId);
    if (userSocket) {
      (userSocket as Socket).emit('notification', notification);
    }
  }

  public sendNotificationToInstitution(institutionId: string, notification: any) {
    this.io.to(`institution_${institutionId}`).emit('notification', notification);
  }

  public broadcastToModality(modalityId: string, event: string, data: any) {
    this.io.to(`modality_${modalityId}`).emit(event, data);
  }
}