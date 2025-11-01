import type { FastifyInstance } from 'fastify'
import bcrypt from 'bcryptjs'
import { auth } from '../../middlewares/auth'

export async function debugUsers(app: FastifyInstance) {
  app.register(auth).get('/admin/debug-users', async (request, reply) => {
    if (request.user.role !== 'GODADMIN') {
      return reply.status(403).send({ message: 'Acesso negado' })
    }

    try {
      // Buscar usuários de teste
      const testUsers = await app.prisma.user.findMany({
        where: {
          email: {
            in: ['aluno@teste.com', 'instrutor@teste.com', 'admin@teste.com']
          }
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          password: true // Para debug apenas
        }
      })

      // Testar hash da senha
      const testPassword = '123456'
      const testResults = []

      for (const user of testUsers) {
        const isValidPassword = await bcrypt.compare(testPassword, user.password)
        testResults.push({
          email: user.email,
          role: user.role,
          status: user.status,
          passwordValid: isValidPassword,
          hashedPassword: user.password.substring(0, 20) + '...', // Mostrar apenas parte do hash
          createdAt: user.createdAt
        })
      }

      return reply.send({
        message: 'Debug dos usuários de teste',
        users: testResults,
        totalFound: testUsers.length,
        testPassword: testPassword
      })
    } catch (error) {
      console.error('Erro no debug:', error)
      return reply.status(500).send({ 
        message: 'Erro interno do servidor',
        error: error.message 
      })
    }
  })
}