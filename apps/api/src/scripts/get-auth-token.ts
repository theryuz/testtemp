import { prisma } from '../lib/prisma';
import jwt from 'jsonwebtoken';
import { env } from '@meudojo/env';

async function getAuthToken() {
  try {
    console.log('🔑 Gerando token de autenticação...');

    // Buscar usuário GODADMIN
    const godAdminUser = await prisma.user.findFirst({
      where: { email: 'godadmin@meudojo.com' }
    });

    if (!godAdminUser) {
      console.log('❌ Usuário GODADMIN não encontrado');
      return;
    }

    // Gerar token JWT
    const token = jwt.sign(
      { sub: godAdminUser.id },
      env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    console.log('✅ Token gerado com sucesso!');
    console.log(`📋 User ID: ${godAdminUser.id}`);
    console.log(`📋 Email: ${godAdminUser.email}`);
    console.log(`🔑 Token: ${token}`);
    console.log('\n--- Para testar o endpoint ---');
    console.log(`curl -X GET "http://localhost:3333/admin/organizations/d7cbf79e-c8b3-40fa-841b-355f983c69ff" -H "Authorization: Bearer ${token}"`);

  } catch (error) {
    console.error('❌ Erro ao gerar token:', error);
  } finally {
    await prisma.$disconnect();
  }
}

getAuthToken();