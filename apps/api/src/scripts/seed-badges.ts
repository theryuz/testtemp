import { prisma } from '../lib/prisma';

async function seedBadges() {
  try {
    console.log('🏆 Iniciando seed dos badges...');

    const badges = [
      // Badges de Início
      {
        code: 'WELCOME',
        name: 'Bem-vindo',
        description: 'Parabéns por se juntar ao Meu Dojo!',
        icon: '👋',
        color: '#3B82F6',
        category: 'PARTICIPATION',
        points: 10,
        rarity: 'COMMON',
        criteria: {
          type: 'USER_REGISTRATION',
          conditions: {}
        }
      },
      {
        code: 'FIRST_LOGIN',
        name: 'Primeiro Acesso',
        description: 'Realizou seu primeiro login no sistema',
        icon: '🚪',
        color: '#10B981',
        category: 'PARTICIPATION',
        points: 5,
        rarity: 'COMMON',
        criteria: {
          type: 'FIRST_LOGIN',
          conditions: {}
        }
      },

      // Badges de Graduação
      {
        code: 'FIRST_GRADUATION',
        name: 'Primeira Graduação',
        description: 'Conquistou sua primeira graduação!',
        icon: '🥋',
        color: '#F59E0B',
        category: 'GRADUATION',
        points: 50,
        rarity: 'UNCOMMON',
        criteria: {
          type: 'GRADUATION_COUNT',
          conditions: {
            count: 1
          }
        }
      },
      {
        code: 'GRADUATION_MASTER',
        name: 'Mestre das Graduações',
        description: 'Conquistou 5 graduações em diferentes modalidades',
        icon: '🏆',
        color: '#8B5CF6',
        category: 'GRADUATION',
        points: 200,
        rarity: 'RARE',
        criteria: {
          type: 'GRADUATION_COUNT',
          conditions: {
            count: 5,
            differentModalities: true
          }
        }
      },
      {
        code: 'BLACK_BELT',
        name: 'Faixa Preta',
        description: 'Alcançou a faixa preta em uma modalidade',
        icon: '🖤',
        color: '#1F2937',
        category: 'GRADUATION',
        points: 500,
        rarity: 'LEGENDARY',
        criteria: {
          type: 'GRADUATION_LEVEL',
          conditions: {
            level: 'Preta'
          }
        }
      },

      // Badges de Avaliação
      {
        code: 'FIRST_EVALUATION_PASSED',
        name: 'Primeira Aprovação',
        description: 'Passou na sua primeira avaliação',
        icon: '✅',
        color: '#059669',
        category: 'PERFORMANCE',
        points: 30,
        rarity: 'COMMON',
        criteria: {
          type: 'EVALUATION_PASSED',
          conditions: {
            count: 1
          }
        }
      },
      {
        code: 'PERFECT_SCORE',
        name: 'Nota Perfeita',
        description: 'Obteve pontuação máxima em uma avaliação',
        icon: '💯',
        color: '#DC2626',
        category: 'PERFORMANCE',
        points: 100,
        rarity: 'RARE',
        criteria: {
          type: 'PERFECT_EVALUATION',
          conditions: {}
        }
      },
      {
        code: 'EVALUATION_STREAK',
        name: 'Sequência Perfeita',
        description: 'Passou em 10 avaliações consecutivas',
        icon: '🔥',
        color: '#EA580C',
        category: 'EVALUATION',
        points: 150,
        rarity: 'EPIC',
        criteria: {
          type: 'EVALUATION_STREAK',
          conditions: {
            count: 10
          }
        }
      },

      // Badges de Frequência
      {
        code: 'ATTENDANCE_WEEK',
        name: 'Semana Completa',
        description: 'Participou de todas as aulas da semana',
        icon: '📅',
        color: '#0EA5E9',
        category: 'FREQUENCY',
        points: 25,
        rarity: 'COMMON',
        criteria: {
          type: 'WEEKLY_ATTENDANCE',
          conditions: {
            percentage: 100
          }
        }
      },
      {
        code: 'ATTENDANCE_MONTH',
        name: 'Mês Dedicado',
        description: 'Frequência de 90% ou mais no mês',
        icon: '🗓️',
        color: '#7C3AED',
        category: 'FREQUENCY',
        points: 75,
        rarity: 'UNCOMMON',
        criteria: {
          type: 'MONTHLY_ATTENDANCE',
          conditions: {
            percentage: 90
          }
        }
      },
      {
        code: 'PERFECT_ATTENDANCE',
        name: 'Frequência Perfeita',
        description: '100% de presença por 3 meses consecutivos',
        icon: '⭐',
        color: '#F59E0B',
        category: 'FREQUENCY',
        points: 200,
        rarity: 'EPIC',
        criteria: {
          type: 'PERFECT_ATTENDANCE_STREAK',
          conditions: {
            months: 3
          }
        }
      },

      // Badges de Aprendizado
      {
        code: 'FIRST_LESSON_COMPLETED',
        name: 'Primeiro Aprendizado',
        description: 'Completou sua primeira lição educacional',
        icon: '📚',
        color: '#16A34A',
        category: 'PARTICIPATION',
        points: 15,
        rarity: 'COMMON',
        criteria: {
          type: 'LESSON_COMPLETED',
          conditions: {
            count: 1
          }
        }
      },
      {
        code: 'MODULE_MASTER',
        name: 'Mestre do Módulo',
        description: 'Completou um módulo educacional inteiro',
        icon: '🎓',
        color: '#0891B2',
        category: 'PERFORMANCE',
        points: 50,
        rarity: 'UNCOMMON',
        criteria: {
          type: 'MODULE_COMPLETED',
          conditions: {
            count: 1
          }
        }
      },
      {
        code: 'KNOWLEDGE_SEEKER',
        name: 'Buscador do Conhecimento',
        description: 'Completou 10 módulos educacionais',
        icon: '🧠',
        color: '#7C2D12',
        category: 'LEARNING',
        points: 300,
        rarity: 'RARE',
        criteria: {
          type: 'MODULE_COMPLETED',
          conditions: {
            count: 10
          }
        }
      },

      // Badges Sociais
      {
        code: 'FIRST_MESSAGE',
        name: 'Primeira Conversa',
        description: 'Enviou sua primeira mensagem no chat',
        icon: '💬',
        color: '#EC4899',
        category: 'PARTICIPATION',
        points: 10,
        rarity: 'COMMON',
        criteria: {
          type: 'MESSAGE_SENT',
          conditions: {
            count: 1
          }
        }
      },
      {
        code: 'SOCIAL_BUTTERFLY',
        name: 'Borboleta Social',
        description: 'Participou de 5 grupos diferentes',
        icon: '🦋',
        color: '#F97316',
        category: 'PARTICIPATION',
        points: 75,
        rarity: 'UNCOMMON',
        criteria: {
          type: 'GROUP_PARTICIPATION',
          conditions: {
            count: 5
          }
        }
      },

      // Badges de Pontuação
      {
        code: 'FIRST_HUNDRED',
        name: 'Primeira Centena',
        description: 'Alcançou 100 pontos no sistema',
        icon: '💯',
        color: '#0D9488',
        category: 'PERFORMANCE',
        points: 20,
        rarity: 'COMMON',
        criteria: {
          type: 'POINTS_REACHED',
          conditions: {
            points: 100
          }
        }
      },
      {
        code: 'THOUSAND_POINTS',
        name: 'Mil Pontos',
        description: 'Acumulou 1000 pontos no sistema',
        icon: '🎯',
        color: '#7C3AED',
        category: 'PERFORMANCE',
        points: 100,
        rarity: 'UNCOMMON',
        criteria: {
          type: 'POINTS_REACHED',
          conditions: {
            points: 1000
          }
        }
      },
      {
        code: 'POINT_MASTER',
        name: 'Mestre dos Pontos',
        description: 'Acumulou 10000 pontos no sistema',
        icon: '👑',
        color: '#DC2626',
        category: 'POINTS',
        points: 500,
        rarity: 'LEGENDARY',
        criteria: {
          type: 'POINTS_REACHED',
          conditions: {
            points: 10000
          }
        }
      },

      // Badges Especiais
      {
        code: 'EARLY_ADOPTER',
        name: 'Pioneiro',
        description: 'Um dos primeiros usuários do sistema',
        icon: '🚀',
        color: '#6366F1',
        category: 'PARTICIPATION',
        points: 100,
        rarity: 'RARE',
        criteria: {
          type: 'EARLY_ADOPTER',
          conditions: {
            userNumber: 100
          }
        }
      },
      {
        code: 'ANNIVERSARY',
        name: 'Aniversariante',
        description: 'Completou 1 ano no sistema',
        icon: '🎂',
        color: '#EC4899',
        category: 'PARTICIPATION',
        points: 150,
        rarity: 'EPIC',
        criteria: {
          type: 'ANNIVERSARY',
          conditions: {
            years: 1
          }
        }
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
        console.log(`✅ Badge criado: ${badgeData.name}`);
      } else {
        console.log(`⚠️  Badge já existe: ${badgeData.name}`);
      }
    }

    console.log('✅ Seed dos badges concluído com sucesso!');

  } catch (error) {
    console.error('❌ Erro ao executar seed dos badges:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedBadges();