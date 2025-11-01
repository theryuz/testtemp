import { prisma } from '../lib/prisma';

async function getOrganizations() {
  try {
    console.log('🔍 Buscando organizações...');

    const organizations = await prisma.organization.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        createdAt: true,
        owner: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    console.log(`📋 Encontradas ${organizations.length} organizações:`);
    organizations.forEach((org, index) => {
      console.log(`${index + 1}. ${org.name} (${org.slug})`);
      console.log(`   ID: ${org.id}`);
      console.log(`   Status: ${org.status}`);
      console.log(`   Owner: ${org.owner.name} (${org.owner.email})`);
      console.log(`   Created: ${org.createdAt}`);
      console.log('---');
    });

  } catch (error) {
    console.error('❌ Erro ao buscar organizações:', error);
  } finally {
    await prisma.$disconnect();
  }
}

getOrganizations();