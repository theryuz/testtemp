import type { FastifyInstance } from 'fastify'
import { exec } from 'child_process'
import { promisify } from 'util'
import { auth } from '../../middlewares/auth'

const execAsync = promisify(exec)

export async function migrateDatabase(app: FastifyInstance) {
  app.register(auth).post('/admin/migrate-database', async (request, reply) => {
    if (request.user.role !== 'GODADMIN') {
      return reply.status(403).send({ message: 'Acesso negado' })
    }

    try {
      console.log('=== EXECUTANDO MIGRAÇÃO DO BANCO DE DADOS ===')
      
      // Verificar se o Prisma está disponível
      console.log('🔍 Verificando disponibilidade do Prisma...')
      
      try {
        const { stdout: versionStdout } = await execAsync('npx prisma --version', {
          cwd: process.cwd()
        })
        console.log('✅ Prisma disponível:', versionStdout.split('\n')[0])
      } catch (versionError) {
        console.log('⚠️ Erro ao verificar versão do Prisma:', versionError.message)
      }

      // Executar prisma db push (para desenvolvimento)
      console.log('📤 Executando prisma db push...')
      const { stdout: pushStdout, stderr: pushStderr } = await execAsync('npx prisma db push --force-reset', {
        cwd: process.cwd(),
        timeout: 30000 // 30 segundos de timeout
      })
      
      console.log('📤 Push Stdout:', pushStdout)
      if (pushStderr) console.log('📤 Push Stderr:', pushStderr)

      // Executar prisma generate
      console.log('⚙️ Executando prisma generate...')
      const { stdout: genStdout, stderr: genStderr } = await execAsync('npx prisma generate', {
        cwd: process.cwd(),
        timeout: 30000
      })
      
      console.log('⚙️ Generate Stdout:', genStdout)
      if (genStderr) console.log('⚙️ Generate Stderr:', genStderr)

      // Testar conexão após migração
      console.log('🔗 Testando conexão após migração...')
      await app.prisma.$connect()
      
      // Verificar tabelas criadas
      const tables = await app.prisma.$queryRaw`
        SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;
      `
      console.log('📋 Tabelas encontradas:', tables)

      // Contar usuários
      const userCount = await app.prisma.user.count()
      console.log('👥 Total de usuários:', userCount)

      console.log('=== MIGRAÇÃO CONCLUÍDA COM SUCESSO ===')

      return reply.send({
        message: 'Migração executada com sucesso',
        success: true,
        operations: {
          dbPush: { stdout: pushStdout, stderr: pushStderr },
          generate: { stdout: genStdout, stderr: genStderr }
        },
        database: {
          tables: tables,
          userCount: userCount
        }
      })
    } catch (error) {
      console.error('❌ Erro na migração:', error)
      return reply.status(500).send({
        message: 'Erro ao executar migração',
        success: false,
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      })
    }
  })
}