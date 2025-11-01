import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { auth } from '@/http/middlewares/auth'

export async function getUserContext(app: FastifyInstance) {
  app
    .withTypeProvider<ZodTypeProvider>()
    .register(auth)
    .get(
      '/user-context/:slug',
      {
        schema: {
          tags: ['Auth'],
          summary: 'Get user context for martial arts system',
          security: [{ bearerAuth: [] }],
          params: z.object({
            slug: z.string(),
          }),
          querystring: z.object({
            modalityId: z.string().optional(),
          }),
          response: {
            200: z.object({
              user: z.object({
                id: z.string(),
                name: z.string().nullable(),
                email: z.string(),
                profilePublic: z.boolean().optional(),
                avatarUrl: z.string().nullable().optional(),
              }),
              institution: z.object({
                id: z.string(),
                name: z.string(),
                slug: z.string(),
                avatarUrl: z.string().nullable(),
                status: z.string(),
              }),
              userRole: z.string(),
              graduations: z.array(z.object({
                id: z.string(),
                level: z.string(),
                achievedAt: z.date().transform(date => date.toISOString()),
                modality: z.object({
                  id: z.string(),
                  name: z.string(),
                  description: z.string().nullable(),
                  color: z.string(),
                }),
              })),
              modality: z.object({
                id: z.string(),
                name: z.string(),
                description: z.string().nullable(),
                color: z.string(),
              }).nullable(),
            }),
          },
        },
      },
      async (request) => {
        const { slug } = request.params
        const { modalityId } = request.query
        
        const context = await request.getUserContext(slug, modalityId)
        return context
      }
    )
}