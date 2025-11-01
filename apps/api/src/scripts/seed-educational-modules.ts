import { prisma } from '../lib/prisma';

async function seedEducationalModules() {
  try {
    console.log('🌱 Iniciando seed dos módulos educacionais...');

    // Buscar modalidades existentes
    const modalities = await prisma.modality.findMany();

    if (modalities.length === 0) {
      console.log('⚠️  Nenhuma modalidade encontrada. Execute o seed inicial primeiro.');
      return;
    }

    // Módulos educacionais para Judô
    const judoModality = modalities.find(m => m.name === 'Judô');
    if (judoModality) {
      const judoModules = [
        {
          title: 'Fundamentos do Judô',
          description: 'Introdução aos princípios básicos do judô',
          requiredLevel: 'Branca',
          orderIndex: 1,
          lessons: [
            {
              title: 'História do Judô',
              content: 'O judô foi criado em 1882 por Jigoro Kano no Japão. Baseado em técnicas de jujitsu, o judô significa "caminho suave" e enfatiza o uso da força do oponente contra ele mesmo. Os princípios fundamentais incluem seiryoku zenyo (máxima eficiência com mínimo esforço) e jita kyoei (prosperidade e benefício mútuos).',
              orderIndex: 1,
            },
            {
              title: 'Etiqueta e Respeito (Rei)',
              content: 'O rei (cumprimento) é fundamental no judô. Demonstra respeito pelo dojo, pelo sensei e pelos parceiros de treino. Existem diferentes tipos de rei: ritsurei (cumprimento em pé) e zarei (cumprimento sentado). O judoca deve sempre cumprimentar ao entrar e sair do tatame.',
              orderIndex: 2,
            },
            {
              title: 'Posições Básicas (Shisei)',
              content: 'As posições básicas no judô incluem: shizentai (posição natural), jigotai (posição defensiva) e migi/hidari shizentai (posições naturais direita e esquerda). A postura correta é essencial para manter o equilíbrio e executar técnicas efetivamente.',
              orderIndex: 3,
            }
          ]
        },
        {
          title: 'Técnicas de Projeção (Nage-waza)',
          description: 'Aprendendo as técnicas básicas de arremesso',
          requiredLevel: 'Amarela',
          orderIndex: 2,
          lessons: [
            {
              title: 'Classificação das Técnicas',
              content: 'As técnicas de projeção são divididas em: Te-waza (técnicas de braço), Koshi-waza (técnicas de quadril), Ashi-waza (técnicas de perna) e Sutemi-waza (técnicas de sacrifício). Cada categoria tem características específicas de execução e aplicação.',
              orderIndex: 1,
            },
            {
              title: 'O-goshi (Grande Quadril)',
              content: 'O O-goshi é uma técnica fundamental de koshi-waza. Execução: 1) Aproxime-se do uke, 2) Coloque o braço direito ao redor da cintura, 3) Gire o quadril para dentro, 4) Levante e projete o uke por cima do quadril. É importante manter o equilíbrio durante toda a execução.',
              orderIndex: 2,
            }
          ]
        },
        {
          title: 'Técnicas de Solo (Ne-waza)',
          description: 'Fundamentos da luta no solo',
          requiredLevel: 'Laranja',
          orderIndex: 3,
          lessons: [
            {
              title: 'Posições de Controle',
              content: 'No ne-waza, existem várias posições de controle: kesa-gatame (controle lateral), yoko-shiho-gatame (controle lateral completo), kami-shiho-gatame (controle superior) e tate-shiho-gatame (controle montado). Cada posição oferece diferentes oportunidades de finalização.',
              orderIndex: 1,
            },
            {
              title: 'Escapadas Básicas',
              content: 'Para escapar das imobilizações: 1) Mantenha a calma, 2) Crie espaço com os quadris, 3) Use as pernas para criar alavanca, 4) Gire para uma posição mais favorável. A técnica é mais importante que a força bruta.',
              orderIndex: 2,
            }
          ]
        }
      ];

      for (const moduleData of judoModules) {
        const existingModule = await prisma.educationalModule.findFirst({
          where: {
            modalityId: judoModality.id,
            title: moduleData.title
          }
        });

        if (!existingModule) {
          await prisma.educationalModule.create({
            data: {
              modalityId: judoModality.id,
              title: moduleData.title,
              description: moduleData.description,
              requiredLevel: moduleData.requiredLevel,
              orderIndex: moduleData.orderIndex,
              lessons: {
                create: moduleData.lessons
              }
            }
          });
          console.log(`✅ Módulo criado: ${moduleData.title} (Judô)`);
        } else {
          console.log(`⚠️  Módulo já existe: ${moduleData.title} (Judô)`);
        }
      }
    }

    // Módulos educacionais para Karatê
    const karateModality = modalities.find(m => m.name === 'Karatê');
    if (karateModality) {
      const karateModules = [
        {
          title: 'Fundamentos do Karatê',
          description: 'Princípios básicos e filosofia do karatê',
          requiredLevel: 'Branca',
          orderIndex: 1,
          lessons: [
            {
              title: 'Origem e História',
              content: 'O karatê se originou em Okinawa, influenciado pelas artes marciais chinesas. Significa "mão vazia" e enfatiza técnicas de golpes lineares usando punhos, pés, cotovelos e joelhos. Foi sistematizado por mestres como Gichin Funakoshi, que trouxe o karatê para o Japão continental.',
              orderIndex: 1,
            },
            {
              title: 'Posições Básicas (Dachi)',
              content: 'As posições fundamentais incluem: Heisoku-dachi (pés juntos), Musubi-dachi (calcanhares juntos), Hachiji-dachi (posição natural), Zenkutsu-dachi (posição frontal) e Kokutsu-dachi (posição recuada). Cada posição tem propósitos específicos para ataque, defesa e movimentação.',
              orderIndex: 2,
            }
          ]
        },
        {
          title: 'Técnicas Básicas (Kihon)',
          description: 'Fundamentos de socos, chutes e bloqueios',
          requiredLevel: 'Amarela',
          orderIndex: 2,
          lessons: [
            {
              title: 'Socos Básicos (Tsuki)',
              content: 'Os socos fundamentais incluem: Choku-tsuki (soco direto), Oi-tsuki (soco com avanço) e Gyaku-tsuki (soco reverso). A técnica correta envolve rotação do quadril, extensão completa do braço e retração rápida. A força vem do corpo todo, não apenas do braço.',
              orderIndex: 1,
            },
            {
              title: 'Bloqueios (Uke)',
              content: 'Técnicas defensivas básicas: Age-uke (bloqueio ascendente), Gedan-barai (bloqueio descendente), Soto-uke (bloqueio externo) e Uchi-uke (bloqueio interno). Cada bloqueio protege uma área específica do corpo e pode ser seguido de contra-ataque.',
              orderIndex: 2,
            }
          ]
        }
      ];

      for (const moduleData of karateModules) {
        const existingModule = await prisma.educationalModule.findFirst({
          where: {
            modalityId: karateModality.id,
            title: moduleData.title
          }
        });

        if (!existingModule) {
          await prisma.educationalModule.create({
            data: {
              modalityId: karateModality.id,
              title: moduleData.title,
              description: moduleData.description,
              requiredLevel: moduleData.requiredLevel,
              orderIndex: moduleData.orderIndex,
              lessons: {
                create: moduleData.lessons
              }
            }
          });
          console.log(`✅ Módulo criado: ${moduleData.title} (Karatê)`);
        } else {
          console.log(`⚠️  Módulo já existe: ${moduleData.title} (Karatê)`);
        }
      }
    }

    // Módulos educacionais para Jiu-Jitsu
    const jiujitsuModality = modalities.find(m => m.name === 'Jiu-Jitsu');
    if (jiujitsuModality) {
      const jiujitsuModules = [
        {
          title: 'Fundamentos do Jiu-Jitsu',
          description: 'Base teórica e princípios do jiu-jitsu brasileiro',
          requiredLevel: 'Branca',
          orderIndex: 1,
          lessons: [
            {
              title: 'História do BJJ',
              content: 'O Jiu-Jitsu Brasileiro foi desenvolvido pela família Gracie, adaptando técnicas do judô e jujitsu japonês. Enfatiza a luta no solo, onde um praticante menor pode vencer um oponente maior usando técnica, timing e alavancagem. Os princípios incluem eficiência energética e controle posicional.',
              orderIndex: 1,
            },
            {
              title: 'Hierarquia Posicional',
              content: 'No BJJ, as posições são hierarquizadas: Montada e Costas (dominantes), Guarda Fechada (neutra), Meia-guarda (transição) e posições inferiores. O objetivo é sempre melhorar a posição antes de buscar finalizações. "Posição antes de submissão" é um princípio fundamental.',
              orderIndex: 2,
            }
          ]
        }
      ];

      for (const moduleData of jiujitsuModules) {
        const existingModule = await prisma.educationalModule.findFirst({
          where: {
            modalityId: jiujitsuModality.id,
            title: moduleData.title
          }
        });

        if (!existingModule) {
          await prisma.educationalModule.create({
            data: {
              modalityId: jiujitsuModality.id,
              title: moduleData.title,
              description: moduleData.description,
              requiredLevel: moduleData.requiredLevel,
              orderIndex: moduleData.orderIndex,
              lessons: {
                create: moduleData.lessons
              }
            }
          });
          console.log(`✅ Módulo criado: ${moduleData.title} (Jiu-Jitsu)`);
        } else {
          console.log(`⚠️  Módulo já existe: ${moduleData.title} (Jiu-Jitsu)`);
        }
      }
    }

    console.log('✅ Seed dos módulos educacionais concluído com sucesso!');

  } catch (error) {
    console.error('❌ Erro ao executar seed dos módulos educacionais:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedEducationalModules();