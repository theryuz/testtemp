import type { FastifyInstance } from 'fastify'
import bcrypt from 'bcryptjs'
import { auth } from '../../middlewares/auth'

export async function createTestUsers(app: FastifyInstance) {
  app.register(auth).post('/admin/create-test-users', async (request, reply) => {
    if (request.user.role !== 'GODADMIN') {
      return reply.status(403).send({ message: 'Acesso negado' })
    }

    try {
      // Testar conexão com banco de dados
      console.log('=== DIAGNÓSTICO DE CRIAÇÃO DE USUÁRIOS ===')
      console.log('Testando conexão com banco de dados...')
      await app.prisma.$connect()
      console.log('✓ Conexão com banco estabelecida')

      // Verificar se tabela User existe
      try {
        const tableExists = await app.prisma.$queryRaw`
          SELECT name FROM sqlite_master WHERE type='table' AND name='User';
        `
        console.log('✓ Tabela User existe:', tableExists)
      } catch (tableError) {
        console.log('⚠️ Erro ao verificar tabela User:', tableError.message)
      }

      // Contar usuários existentes
      const userCount = await app.prisma.user.count()
      console.log('📊 Usuários existentes no banco:', userCount)

      // Gerar hash da senha com salt rounds adequado
      const password = '123456'
      const saltRounds = 10
      const hashedPassword = await bcrypt.hash(password, saltRounds)

      console.log('🔐 Hash gerado com sucesso')
      console.log('🔐 Testando hash:', await bcrypt.compare(password, hashedPassword))

      const testUsers = [
        {
          name: 'João Silva Santos',
          email: 'aluno@teste.com',
          password: hashedPassword,
          role: 'STUDENT',
          cpf: '12345678901',
          phone: '11999991111',
          birthDate: new Date('1995-05-15'),
          address: 'Rua das Flores, 123, São Paulo, SP, 01234-567',
          status: 'ACTIVE'
        },
        {
          name: 'Maria Oliveira Costa',
          email: 'instrutor@teste.com',
          password: hashedPassword,
          role: 'INSTRUCTOR',
          cpf: '98765432109',
          phone: '11999992222',
          birthDate: new Date('1985-08-20'),
          address: 'Avenida Central, 456, São Paulo, SP, 01234-890',
          status: 'ACTIVE'
        },
        {
          name: 'Carlos Roberto Admin',
          email: 'admin@teste.com',
          password: hashedPassword,
          role: 'ADMIN',
          cpf: '45678912345',
          phone: '11999993333',
          birthDate: new Date('1980-12-10'),
          address: 'Rua Administrativa, 789, São Paulo, SP, 01234-123',
          status: 'ACTIVE'
        }
      ]

      const createdUsers = []
      const errors = []

      for (const userData of testUsers) {
        try {
          console.log(`\n🔄 Processando usuário: ${userData.email}`)
          
          // Deletar usuário existente se houver
          const deletedCount = await app.prisma.user.deleteMany({
            where: { email: userData.email }
          })
          console.log(`🗑️ Usuários deletados para ${userData.email}:`, deletedCount.count)

          // Criar novo usuário
          console.log(`➕ Criando usuário: ${userData.email}`)
          const user = await app.prisma.user.create({
            data: userData
          })
          console.log(`✅ Usuário criado com ID: ${user.id}`)

          // Verificar se foi realmente criado no banco
          const verifyUser = await app.prisma.user.findUnique({
            where: { id: user.id }
          })
          console.log(`🔍 Verificação do usuário ${user.email}:`, verifyUser ? '✅ Encontrado' : '❌ Não encontrado')

          // Testar hash da senha
          const passwordTest = await bcrypt.compare(password, user.password)
          console.log(`🔐 Teste de senha para ${user.email}:`, passwordTest ? '✅ Válida' : '❌ Inválida')

          createdUsers.push({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            passwordValid: passwordTest,
            verified: !!verifyUser,
            status: 'created'
          })
        } catch (userError) {
          console.error(`❌ Erro ao criar usuário ${userData.email}:`, userError)
          errors.push({
            email: userData.email,
            error: userError.message
          })
        }
      }

      // Contar usuários após criação
      const finalUserCount = await app.prisma.user.count()
      console.log('📊 Total de usuários após criação:', finalUserCount)

      // Listar todos os usuários de teste no banco
      const allTestUsers = await app.prisma.user.findMany({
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
          createdAt: true
        }
      })
      console.log('👥 Usuários de teste encontrados no banco:', allTestUsers)

      console.log('=== DIAGNÓSTICO CONCLUÍDO ===')

      return reply.send({
        message: createdUsers.length > 0 ? 'Processo de criação concluído com sucesso' : 'Processo concluído com erros',
        success: createdUsers.length > 0,
        created: createdUsers,
        errors: errors,
        statistics: {
          initialUserCount: userCount,
          finalUserCount: finalUserCount,
          usersCreated: createdUsers.length,
          errorsCount: errors.length
        },
        testUsersInDatabase: allTestUsers,
        credentials: {
          password: password,
          accounts: [
            { email: 'aluno@teste.com', role: 'STUDENT' },
            { email: 'instrutor@teste.com', role: 'INSTRUCTOR' },
            { email: 'admin@teste.com', role: 'ADMIN' }
          ]
        }
      })
    } catch (error) {
      console.error('Erro ao criar usuários de teste:', error)
      return reply.status(500).send({ 
        message: 'Erro interno do servidor',
        error: error.message 
      })
    }
  })
}