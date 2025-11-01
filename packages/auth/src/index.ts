import {
  AbilityBuilder,
  type CreateAbility,
  createMongoAbility,
  type MongoAbility,
} from '@casl/ability';
import { z } from 'zod';

import { type User } from './models/user';
import { permissions, userPermissions } from './permissions';
import { userSubject } from './subjects/user';
import { teamSubject } from './subjects/team';
import { organizationSubject } from './subjects/organization';
import { inviteSubject } from './subjects/invite';
import { billingSubject } from './subjects/billing';
import { reportSubject } from './subjects/report'
import { classSubject } from './subjects/class';
import { studentSubject } from './subjects/student';
import { attendanceSubject, evaluationSubject, financialSubject, educationalModuleSubject, subscriptionSubject } from './subjects/martial-arts';

export * from './models/user';
export * from './models/organization';
export * from './models/team';
export * from './models/billing';
export * from './models/class';
export * from './models/invite';
export * from './models/report';
export * from './models/student';
export * from './models/attendance';
export * from './models/evaluation';
export * from './models/financial';
export * from './models/educational-module';
export * from './models/subscription';
export * from './roles';
export { userPermissions } from './permissions';

const appAbilitiesSchema = z.union([
  teamSubject,
  userSubject,
  organizationSubject,
  inviteSubject,
  billingSubject,
  reportSubject,
  classSubject,
  studentSubject,
  attendanceSubject,
  evaluationSubject,
  financialSubject,
  educationalModuleSubject,
  subscriptionSubject,

  z.tuple([z.literal('manage'), z.literal('all')]),
]);

type AppAbilities = z.infer<typeof appAbilitiesSchema>;

export type AppAbility = MongoAbility<AppAbilities>;
export const createAppAbility = createMongoAbility as CreateAbility<AppAbility>;

export function defineAbilityFor(user: User) {
  const builder = new AbilityBuilder(createAppAbility);

  if (typeof permissions[user.role] !== 'function') {
    throw new Error(`Permissions for role ${user.role} not found.`);
  }

  permissions[user.role](user, builder);

  const ability = builder.build({
    detectSubjectType(subject) {
      return subject.__typename;
    },
  });

  ability.can = ability.can.bind(ability);
  ability.cannot = ability.cannot.bind(ability);

  return ability;
}

// New function for martial arts system user roles
export function defineAbilityForUserRole(user: User & { userRole: import('./roles').UserRole }) {
  const builder = new AbilityBuilder(createAppAbility);

  if (typeof userPermissions[user.userRole] !== 'function') {
    throw new Error(`Permissions for user role ${user.userRole} not found.`);
  }

  userPermissions[user.userRole](user, builder);

  const ability = builder.build({
    detectSubjectType(subject) {
      return subject.__typename;
    },
  });

  ability.can = ability.can.bind(ability);
  ability.cannot = ability.cannot.bind(ability);

  return ability;
}
