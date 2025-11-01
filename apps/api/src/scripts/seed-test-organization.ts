import { prisma } from '../lib/prisma';

async function seedTestOrganization() {
  try {
    console.log('🌱 Criando organização de teste...');

    // Buscar modalidades existentes
    const modalities = await prisma.modality.findMany({
      take: 3 // Pegar apenas 3 modalidades para teste
    });

    if (modalities.length === 0) {
      console.log('❌ Nenhuma modalidade encontrada. Execute o seed inicial primeiro.');
      return;
    }

    // Buscar ou criar usuário GODADMIN
    let godAdminUser = await prisma.user.findFirst({
      where: { email: 'godadmin@meudojo.com' }
    });

    if (!godAdminUser) {
      godAdminUser = await prisma.user.create({
        data: {
          name: 'God Admin',
          email: 'godadmin@meudojo.com',
          passwordHash: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi' // password: password
        }
      });
      console.log('✅ Usuário GODADMIN criado');
    }

    // Criar organização de teste
    const organization = await prisma.organization.create({
      data: {
        name: 'Dojo Teste',
        slug: 'dojo-teste',
        ownerId: godAdminUser.id,
        status: 'ACTIVE'
      }
    });

    console.log(`✅ Organização criada: ${organization.name} (ID: ${organization.id})`);

    // Associar modalidades à organização
    for (const modality of modalities) {
      const existingAssociation = await prisma.institutionModality.findFirst({
        where: {
          institutionId: organization.id,
          modalityId: modality.id
        }
      });

      if (!existingAssociation) {
        await prisma.institutionModality.create({
          data: {
            institutionId: organization.id,
            modalityId: modality.id
          }
        });
        console.log(`✅ Modalidade ${modality.name} associada à organização`);
      } else {
        console.log(`⚠️  Modalidade ${modality.name} já associada`);
      }
    }

    console.log('✅ Seed da organização de teste concluído!');
    console.log(`📋 Organização ID: ${organization.id}`);
    console.log(`📋 Modalidades associadas: ${modalities.length}`);

  } catch (error) {
    console.error('❌ Erro ao criar organização de teste:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedTestOrganization();