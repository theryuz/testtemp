import fastifyCors from '@fastify/cors';
import fastifyJwt from '@fastify/jwt';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUI from '@fastify/swagger-ui';
import { env } from '@meudojo/env';
import fastify from 'fastify';
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from 'fastify-type-provider-zod';

import { errorHandler } from '@/http/error-handler';
import { authenticateWithGithub } from '@/http/routes/auth/authenticate-with-github';
import { authenticateWithPassword } from '@/http/routes/auth/authenticate-with-password';
import { getProfile } from '@/http/routes/auth/get-profile';
import { getUserContext } from '@/http/routes/auth/get-user-context';
import { updateProfile } from '@/http/routes/auth/update-profile';
import { requestPasswordRecover } from '@/http/routes/auth/request-password-recover';
import { resetPassword } from '@/http/routes/auth/reset-password';
import { getOrganizationBilling } from '@/http/routes/billing/get-organization-billing';
import { acceptInvite } from '@/http/routes/invites/accept-invite';
import { createInvite } from '@/http/routes/invites/create-invite';
import { getInvite } from '@/http/routes/invites/get-invite';
import { getPendingInvites } from '@/http/routes/invites/get-pending-invites';
import { rejectInvite } from '@/http/routes/invites/reject-invite';
import { revokeInvite } from '@/http/routes/invites/revoke-invite';
import { getMembers } from '@/http/routes/members/get-members';
import { getInstructors } from '@/http/routes/members/get-instructors';
import { removeMember } from '@/http/routes/members/remove-member';
import { updateMember } from '@/http/routes/members/update-member';
import { createOrganization } from '@/http/routes/orgs/create-organization';
import { getMembership } from '@/http/routes/orgs/get-membership';
import { getOrganization } from '@/http/routes/orgs/get-organization';
import { getAllOrganizationsAdmin } from '@/http/routes/orgs/get-all-organizations-admin';
import { getOrganizations } from '@/http/routes/orgs/get-organizations';
import { shutdownOrganization } from '@/http/routes/orgs/shutdown-organization';
import { transferOrganization } from '@/http/routes/orgs/transfer-organization';
import { updateOrganization } from '@/http/routes/orgs/update-organization';

import { addMemberToTeam } from '@/http/routes/teams/add-member-to-team';
import { createTeam } from '@/http/routes/teams/create-team';
import { deleteTeam } from '@/http/routes/teams/delete-team';
import { getTeam } from '@/http/routes/teams/get-team';
import { getTeams } from '@/http/routes/teams/get-teams';
import { removeMemberFromTeam } from '@/http/routes/teams/remove-member-from-team';
import { updateMemberBelt } from '@/http/routes/teams/update-member-belt';
import { updateTeam } from '@/http/routes/teams/update-team';
import { getDashboardStats } from '@/http/routes/dashboard/get-dashboard-stats';
import { getDashboardStatsReal } from '@/http/routes/dashboard/get-dashboard-stats-real';

// New martial arts system routes
import { getModalities } from '@/http/routes/modalities/get-modalities';
import { getModality } from '@/http/routes/modalities/get-modality';
import { createModality } from '@/http/routes/modalities/create-modality';
import { getUserModalities } from '@/http/routes/modalities/get-user-modalities';
import { getClasses } from '@/http/routes/classes/get-classes';
import { createClass } from '@/http/routes/classes/create-class';
import { getAttendance } from '@/http/routes/attendance/get-attendance';
import { createAttendance } from '@/http/routes/attendance/create-attendance';
import { getPublicProfile } from '@/http/routes/profiles/get-public-profile';
import { updateUserProfile } from '@/http/routes/profiles/update-profile';
import { createGraduation } from '@/http/routes/graduations/create-graduation';
import { getEducationalModules } from './routes/educational-modules/get-educational-modules';
import { getLesson } from './routes/educational-modules/get-lesson';
import { createEducationalModule } from './routes/educational-modules/create-educational-module';
import { createEvaluation } from './routes/evaluations/create-evaluation';
import { getEvaluations } from './routes/evaluations/get-evaluations';
import { createEvaluationResult } from './routes/evaluations/create-evaluation-result';
import { getEvaluationResults } from './routes/evaluations/get-evaluation-results';

import { createAccount } from './routes/auth/create-account';
import { getInvites } from './routes/invites/get-invites';
import { getAllUsers } from './routes/admin/get-all-users';
import { linkUser } from './routes/admin/link-user';
import { getEducationalModulesAdmin } from './routes/admin/get-educational-modules';
import { createOrganizationAdmin } from './routes/admin/create-organization-admin';
import { resetUserPassword } from './routes/admin/reset-user-password';
import { manageUserInstitutions } from './routes/admin/manage-user-institutions';
import { manageUserModalities } from './routes/admin/manage-user-modalities';
import { createTestUsers } from './routes/admin/create-test-users';
import { debugUsers } from './routes/admin/debug-users';
import { migrateDatabase } from './routes/admin/migrate-database';
import { manageUserContextualRoles } from './routes/admin/manage-user-contextual-roles';
import { getOrganizationAdmin } from './routes/admin/get-organization-admin';
import { updateOrganizationAdmin } from './routes/admin/update-organization-admin';
import { manageInstitutionModalities } from './routes/admin/manage-institution-modalities';
import { createUser } from './routes/admin/create-user';
import { testEndpoint } from './routes/admin/test-endpoint';
import { getSystemConfig } from './routes/admin/get-system-config';
import { updateSystemConfig } from './routes/admin/update-system-config';

const app = fastify().withTypeProvider<ZodTypeProvider>();

app.setSerializerCompiler(serializerCompiler);
app.setValidatorCompiler(validatorCompiler);

app.setErrorHandler(errorHandler);

app.register(fastifySwagger, {
  openapi: {
    info: {
      title: 'Next.js SaaS',
      description: 'Full-stack SaaS with multi-tenant & RBAC.',
      version: '1.0.0',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  transform: jsonSchemaTransform,
});

app.register(fastifySwaggerUI, {
  routePrefix: '/docs',
});

app.register(fastifyJwt, {
  secret: env.JWT_SECRET,
});

app.register(fastifyCors, {
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:3001', 'http://127.0.0.1:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Cache-Control'],
});

app.register(createAccount);
app.register(authenticateWithPassword);
app.register(authenticateWithGithub);
app.register(getProfile);
app.register(getUserContext);
app.register(updateProfile);
app.register(requestPasswordRecover);
app.register(resetPassword);

app.register(createOrganization);
app.register(getMembership);
app.register(getOrganization);
app.register(getOrganizations);
app.register(getAllOrganizationsAdmin);
app.register(updateOrganization);
app.register(shutdownOrganization);
app.register(transferOrganization);

app.register(getMembers);
app.register(getInstructors);
app.register(updateMember);
app.register(removeMember);

app.register(createInvite);
app.register(getInvite);
app.register(getInvites);
app.register(acceptInvite);
app.register(rejectInvite);
app.register(revokeInvite);
app.register(getPendingInvites);

app.register(getOrganizationBilling);

app.register(createTeam);
app.register(getTeams);
app.register(getTeam);
app.register(updateTeam);
app.register(deleteTeam);
app.register(addMemberToTeam);
app.register(removeMemberFromTeam);
app.register(updateMemberBelt);

app.register(getDashboardStats);
app.register(getDashboardStatsReal);

// Register new martial arts system routes
app.register(getModalities);
app.register(getModality);
app.register(createModality);
app.register(getUserModalities);
app.register(getClasses);
app.register(createClass);
app.register(getAttendance);
app.register(createAttendance);
app.register(getPublicProfile);
app.register(updateUserProfile);
app.register(createGraduation);

// Educational modules routes
app.register(getEducationalModules);
app.register(getLesson);
app.register(createEducationalModule);

// Evaluation routes
app.register(createEvaluation);
app.register(getEvaluations);
app.register(createEvaluationResult);
app.register(getEvaluationResults);

// Admin routes
app.register(getAllUsers);
app.register(linkUser);
app.register(getEducationalModulesAdmin);
app.register(createOrganizationAdmin);
app.register(resetUserPassword);
app.register(manageUserInstitutions);
app.register(manageUserModalities);
app.register(createTestUsers);
app.register(debugUsers);
app.register(migrateDatabase);
app.register(manageUserContextualRoles);
app.register(getOrganizationAdmin);
app.register(updateOrganizationAdmin);
app.register(manageInstitutionModalities);
app.register(createUser);
app.register(testEndpoint);
app.register(getSystemConfig);
app.register(updateSystemConfig);

app.listen({ port: env.PORT, host: '0.0.0.0' }).then(() => {
  console.log('HTTP server running!');
});
