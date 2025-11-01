import 'fastify';

import type { Member, Organization, UserInstitution, UserGraduation, Modality, UserRole, Role } from '@prisma/client';

// Tipo flexível para membership que aceita tanto Role quanto UserRole
type FlexibleMembership = {
  id: string;
  role: Role | UserRole;
  organizationId: string;
  userId: string;
  beltColor?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
};

declare module 'fastify' {
  export interface FastifyRequest {
    user: {
      sub: string;
      role: string;
    };
    getCurrentUserId(): Promise<string>;
    getUserMembership(
      slug: string
    ): Promise<{ organization: Organization; membership: FlexibleMembership }>;
    getUserContext(institutionSlug: string, modalityId?: string): Promise<{
      user: {
        id: string
        name: string | null
        email: string
        profilePublic: boolean
        avatarUrl?: string | null
      }
      institution: Organization
      userRole: UserRole
      graduations: (UserGraduation & { modality: Modality })[]
      modality: Modality | null
    }>
  }
}
