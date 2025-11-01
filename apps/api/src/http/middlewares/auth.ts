import type { FastifyInstance } from 'fastify'
import { fastifyPlugin } from 'fastify-plugin'

import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error'
import { prisma } from '@/lib/prisma'

export const auth = fastifyPlugin(async (app: FastifyInstance) => {
  app.addHook('preHandler', async (request) => {
    // Definir request.user baseado no JWT
    try {
      const payload = await request.jwtVerify<{ 
        sub: string; 
        role?: string;
        contextualRoles?: Array<{
          institutionId: string;
          institutionSlug: string;
          modalityId: string;
          role: string;
        }>;
      }>()
      request.user = {
        sub: payload.sub,
        role: payload.role || 'MEMBER', // Default role se não especificado
        contextualRoles: payload.contextualRoles || []
      }
    } catch {
      // Se não conseguir verificar o JWT, lançar erro para rotas protegidas
      throw new UnauthorizedError('Invalid or missing authentication token')
    }

    request.getCurrentUserId = async () => {
      try {
        const { sub } = await request.jwtVerify<{ sub: string }>()

        return sub
      } catch {
        throw new UnauthorizedError('Invalid token')
      }
    }

    request.getUserMembership = async (slug: string) => {
      const userId = await request.getCurrentUserId()

      // Verificar se o usuário é GODADMIN
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true }
      })

      const isGodAdmin = user?.email === 'godadmin@meudojo.com'

      // Se for GODADMIN, permitir acesso a qualquer organização ativa
      if (isGodAdmin) {
        const organization = await prisma.organization.findUnique({
          where: { 
            slug
          }
        })

        if (!organization || organization.status !== 'ACTIVE') {
          throw new UnauthorizedError(`Organization not found or inactive.`)
        }

        // Criar membership virtual para GODADMIN
        const virtualMembership = {
          id: 'godadmin-virtual-membership',
          role: 'GODADMIN' as const,
          userId,
          organizationId: organization.id,
          beltColor: null,
          createdAt: new Date(),
          updatedAt: new Date()
        }

        return {
          organization,
          membership: virtualMembership,
        }
      }

      // Primeiro, verificar se existe membership no novo sistema (UserInstitution)
      const userInstitution = await prisma.userInstitution.findFirst({
        where: {
          userId,
          institution: {
            slug,
            status: 'ACTIVE'
          },
        },
        include: {
          institution: true,
        },
      })

      if (userInstitution) {
        const { institution, ...membership } = userInstitution

        return {
          organization: institution,
          membership: {
            id: membership.id,
            role: membership.role,
            organizationId: membership.institutionId,
            userId: membership.userId,
            beltColor: null, // No novo sistema, belt color está em UserGraduation
          },
        }
      }

      // Fallback para o sistema legado (Member)
      const member = await prisma.member.findFirst({
        where: {
          userId,
          organization: {
            slug,
          },
        },
        include: {
          organization: true,
        },
      })

      if (!member || member.organization.status !== 'ACTIVE') {
        throw new UnauthorizedError(`You're not a member of this organization.`)
      }

      const { organization, ...membership } = member

      return {
        organization,
        membership: {
          id: membership.id,
          role: membership.role,
          organizationId: membership.organizationId,
          userId: membership.userId,
          beltColor: membership.beltColor,
        },
      }
    }

    // Nova função para o sistema de artes marciais
    request.getUserContext = async (institutionSlug: string, modalityId?: string) => {
      const userId = await request.getCurrentUserId()

      // Verificar se o usuário é GODADMIN
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true, profilePublic: true }
      })

      const isGodAdmin = user?.email === 'godadmin@meudojo.com'

      if (isGodAdmin) {
        const institution = await prisma.organization.findUnique({
          where: { slug: institutionSlug, status: 'ACTIVE' }
        })

        if (!institution) {
          throw new UnauthorizedError('Institution not found or inactive.')
        }

        return {
          user: { id: userId, ...user },
          institution,
          userRole: 'OWNER' as const,
          graduations: [],
          modality: modalityId ? await prisma.modality.findUnique({ where: { id: modalityId } }) : null
        }
      }

      // Buscar informações do usuário no sistema de artes marciais
      const userInstitution = await prisma.userInstitution.findFirst({
        where: {
          userId,
          institution: {
            slug: institutionSlug,
            status: 'ACTIVE'
          }
        },
        include: {
          institution: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              profilePublic: true,
              avatarUrl: true
            }
          }
        }
      })

      if (!userInstitution) {
        throw new UnauthorizedError('You are not a member of this institution.')
      }

      // Buscar graduações do usuário
      const graduations = await prisma.userGraduation.findMany({
        where: {
          userId,
          institutionId: userInstitution.institution.id,
          ...(modalityId && { modalityId })
        },
        include: {
          modality: true
        },
        orderBy: {
          achievedAt: 'desc'
        }
      })

      // Buscar modalidade se especificada
      const modality = modalityId ? await prisma.modality.findUnique({
        where: { id: modalityId }
      }) : null

      return {
        user: userInstitution.user,
        institution: userInstitution.institution,
        userRole: userInstitution.role,
        graduations,
        modality
      }
    }
  })
})
