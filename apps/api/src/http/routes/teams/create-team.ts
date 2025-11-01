import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';

import { auth } from '@/http/middlewares/auth';
import { UnauthorizedError } from '@/http/routes/_errors/unauthorized-error';
import { prisma } from '@/lib/prisma';
import { getUserPermissions } from '@/utils/get-user-permissions';
import { createSlug } from '@/utils/create-slug';

export async function createTeam(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .post(
      '/organizations/:slug/teams',
      {
        schema: {
          tags: ['Teams'],
          summary: 'Create a new team',
          security: [{ bearerAuth: [] }],
          params: z.object({
            slug: z.string(),
          }),
          body: z.object({
            name: z.string().min(1, 'Team name is required'),
            description: z.string().min(1, 'Team description is required'),
            startTime: z.string().min(1, 'Start time is required'),
            endTime: z.string().min(1, 'End time is required'),
            weekdays: z
              .array(z.string())
              .min(1, 'At least one weekday is required'),
          }),
          response: {
            201: z.object({
              teamId: z.string().uuid(),
            }),
          },
        },
      },
      async (request, reply) => {
        const { slug } = request.params as { slug: string };
        const userId = await request.getCurrentUserId();
        const { organization, membership } =
          await request.getUserMembership(slug);

        const { cannot } = getUserPermissions(userId, membership.role as any);

        if (cannot('create', 'Team')) {
          throw new UnauthorizedError(
            `You're not allowed to create teams in this organization.`
          );
        }

        const { name, description, startTime, endTime, weekdays } = request.body as {
          name: string;
          description: string;
          startTime: string;
          endTime: string;
          weekdays: string[];
        };
          request.body;

        const team = await prisma.team.create({
          data: {
            name,
            description,
            slug: createSlug(name),
            startTime,
            endTime,
            weekdays,
            organizationId: organization.id,
            ownerId: userId,
          },
        });

        return reply.status(201).send({
          teamId: team.id,
        });
      }
    );
}
