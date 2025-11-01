import { prisma } from '../lib/prisma';

async function seedInitialData() {
  try {
    console.log('🌱 Iniciando seed dos dados iniciais...');

    // Inserir modalidades padrão
    const modalities = [
      {
        name: 'Judô',
        description: 'Arte marcial japonesa focada em arremessos e imobilizações',
        color: '#1e40af',
        graduationLevels: [
          'Branca', 'Amarela', 'Laranja', 'Verde', 'Azul', 'Marrom', 'Preta 1º Dan', 'Preta 2º Dan'
        ]
      },
      {
        name: 'Karatê',
        description: 'Arte marcial japonesa focada em golpes lineares',
        color: '#dc2626',
        graduationLevels: [
          'Branca', 'Amarela', 'Vermelha', 'Laranja', 'Verde', 'Roxa', 'Marrom', 'Preta 1º Dan'
        ]
      },
      {
        name: 'Jiu-Jitsu',
        description: 'Arte marcial focada em luta no solo e finalizações',
        color: '#7c3aed',
        graduationLevels: [
          'Branca', 'Azul', 'Roxa', 'Marrom', 'Preta', 'Coral', 'Vermelha'
        ]
      },
      {
        name: 'Muay Thai',
        description: 'Arte marcial tailandesa conhecida como "a arte das oito armas"',
        color: '#ea580c',
        graduationLevels: [
          'Iniciante', 'Básico', 'Intermediário', 'Avançado', 'Instrutor'
        ]
      },
      {
        name: 'Taekwondo',
        description: 'Arte marcial coreana focada em chutes e técnicas de perna',
        color: '#059669',
        graduationLevels: [
          'Branca', 'Amarela', 'Laranja', 'Verde', 'Azul', 'Vermelha', 'Marrom', 'Preta 1º Dan'
        ]
      }
    ];

    for (const modalityData of modalities) {
      const existingModality = await prisma.modality.findFirst({
        where: { name: modalityData.name }
      });

      if (!existingModality) {
        await prisma.modality.create({
          data: {
            ...modalityData,
            graduationLevels: modalityData.graduationLevels
          }
        });
        console.log(`✅ Modalidade criada: ${modalityData.name}`);
      } else {
        console.log(`⚠️  Modalidade já existe: ${modalityData.name}`);
      }
    }

    // Inserir badges padrão
    const badges = [
      {
        name: 'Primeira Aula',
        description: 'Participou da primeira aula',
        category: 'PARTICIPATION',
        color: '#10b981',
        criteria: { attendance_count: 1 }
      },
      {
        name: 'Frequentador',
        description: 'Presença em 7 aulas consecutivas',
        category: 'FREQUENCY',
        color: '#3b82f6',
        criteria: { consecutive_days: 7 }
      },
      {
        name: 'Dedicado',
        description: 'Presença em 15 aulas consecutivas',
        category: 'FREQUENCY',
        color: '#8b5cf6',
        criteria: { consecutive_days: 15 }
      },
      {
        name: 'Mestre da Frequência',
        description: 'Presença em 30 aulas consecutivas',
        category: 'FREQUENCY',
        color: '#f59e0b',
        criteria: { consecutive_days: 30 }
      },
      {
        name: 'Excelente Performance',
        description: 'Nota A em 5 avaliações',
        category: 'PERFORMANCE',
        color: '#ef4444',
        criteria: { grade_a_count: 5 }
      },
      {
        name: 'Primeira Graduação',
        description: 'Primeira promoção de faixa',
        category: 'GRADUATION',
        color: '#6366f1',
        criteria: { graduation_count: 1 }
      },
      {
        name: 'Comunicativo',
        description: 'Enviou 50 mensagens',
        category: 'PARTICIPATION',
        color: '#06b6d4',
        criteria: { message_count: 50 }
      },
      {
        name: 'Veterano',
        description: 'Membro há mais de 1 ano',
        category: 'PARTICIPATION',
        color: '#84cc16',
        criteria: { membership_days: 365 }
      }
    ];

    for (const badgeData of badges) {
      const existingBadge = await prisma.badge.findFirst({
        where: { name: badgeData.name }
      });

      if (!existingBadge) {
        await prisma.badge.create({
          data: {
            name: badgeData.name,
            description: badgeData.description,
            iconUrl: null,
            category: badgeData.category as any,
            criteria: badgeData.criteria
          }
        });
        console.log(`🏆 Badge criado: ${badgeData.name}`);
      } else {
        console.log(`⚠️  Badge já existe: ${badgeData.name}`);
      }
    }

    console.log('✅ Seed dos dados iniciais concluído com sucesso!');

  } catch (error) {
    console.error('❌ Erro ao executar seed dos dados iniciais:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedInitialData();