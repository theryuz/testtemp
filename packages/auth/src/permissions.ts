import { AbilityBuilder } from '@casl/ability';

import { type AppAbility } from '.';
import { type User } from './models/user';
import { type Role, type UserRole } from './roles';

type PermissionsByRole = (
  user: User,
  builder: AbilityBuilder<AppAbility>
) => void;

type PermissionsByUserRole = (
  user: User,
  builder: AbilityBuilder<AppAbility>
) => void;

// Legacy permissions (mantidos para compatibilidade)
export const permissions: Record<Role, PermissionsByRole> = {
  GODADMIN(_, { can }) {
    can('manage', 'all');
  },
  ADMIN(user, { can, cannot }) {
    can('manage', 'all');

    cannot(['transfer_ownership', 'update'], 'Organization');
    can(['transfer_ownership', 'update'], 'Organization', {
      ownerId: { $eq: user.id as string },
    });
  },
  TRAINER(user, { can }) {
    can('get', 'User');
    can(['create', 'get'], 'Team');
    can(['update', 'delete'], 'Team', {
      ownerId: { $eq: user.id as string },
    });
  },
  MEMBER(_, { can }) {
    can('get', 'User');
    can('get', 'Team');
  },
  BILLING(_, { can }) {
    can('manage', 'Billing');
  },
};

// New permissions for martial arts system
export const userPermissions: Record<UserRole, PermissionsByUserRole> = {
  OWNER(_, { can }) {
    // Proprietário tem controle total da instituição
    can('manage', 'all');
  },
  ADMIN(_, { can }) {
    // Administrador pode gerenciar alunos, turmas, financeiro e relatórios
    can('manage', 'User');
    can('manage', 'Class');
    can('manage', 'Student');
    can('manage', 'Attendance');
    can('manage', 'Evaluation');
    can('manage', 'Financial');
    can('manage', 'Report');
    can('update', 'Organization');
  },
  INSTRUCTOR(user, { can }) {
    // Instrutor pode gerenciar suas turmas, frequência e avaliações
    can('get', 'User');
    can('get', 'Class', { instructorId: { $eq: user.id as string } });
    can('manage', 'Attendance', { instructorId: { $eq: user.id as string } });
    can('manage', 'Evaluation', { instructorId: { $eq: user.id as string } });
    can('get', 'Student');
    can('get', 'Report');
  },
  STUDENT(user, { can }) {
    // Aluno pode acessar seus próprios dados, módulos educacionais e assinatura
    can('get', 'User', { id: { $eq: user.id } } as any);
    can('update', 'User', { id: { $eq: user.id } } as any);
    can('get', 'EducationalModule');
    can('get', 'Attendance', { studentId: { $eq: user.id } } as any);
    can('get', 'Evaluation', { studentId: { $eq: user.id } } as any);
    can('manage', 'Subscription', { userId: { $eq: user.id } } as any);
  },
  FINANCIAL(_, { can }) {
    // Responsável financeiro pode gerenciar pagamentos e assinaturas
    can('manage', 'Financial');
    can('manage', 'Subscription');
    can('get', 'User');
    can('get', 'Report');
  },
};
