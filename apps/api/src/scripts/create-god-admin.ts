import { hash } from 'bcryptjs';
import { prisma } from '../lib/prisma';

async function createGodAdmin() {
  try {
    // Verificar se já existe um usuário god-admin
    const existingGodAdmin = await prisma.user.findFirst({
      where: {
        email: 'godadmin@meudojo.com'
      }
    });

    if (existingGodAdmin) {
      console.log('God Admin já existe!');
      return;
    }

    // Criar hash da senha
    const passwordHash = await hash('godadmin123', 6);

    // Criar usuário god-admin
    const godAdmin = await prisma.user.create({
      data: {
        name: 'God Admin',
        email: 'godadmin@meudojo.com',
        passwordHash,
      }
    });

    console.log('God Admin criado com sucesso!');
    console.log('Email: godadmin@meudojo.com');
    console.log('Senha: godadmin123');
    console.log('ID:', godAdmin.id);

  } catch (error) {
    console.error('Erro ao criar God Admin:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createGodAdmin();