// ========================================
// GERADOR DE APOSTILAS
// Transforma blocos de conteúdo em páginas
// organizadas e didáticas
// ========================================

import { ApostilaConfig, ApostilaPage, ContentBlock, FinalCheck } from '@/types';
import { generateId } from './fileProcessor';

/** Mensagens motivacionais por tipo de curso */
const WELCOME_MESSAGES: Record<string, string> = {
  violao: 'Bem-vindo a esta jornada musical! Pegue seu violão, abra seu coração e prepare-se para aprender de forma prática e prazerosa. Cada acorde que você aprende é um passo a mais na sua evolução como músico.',
  teclado: 'Bem-vindo ao mundo do teclado! Aqui você vai descobrir como transformar teclas em melodias, acordes em harmonia e prática em arte. Vamos juntos nessa caminhada musical!',
  piano: 'Bem-vindo ao universo do piano! Este instrumento magnífico será seu companheiro de estudo. Com dedicação e prática diária, você vai se surpreender com seu progresso.',
  canto: 'Bem-vindo ao estudo da voz! Sua voz é um instrumento único e especial. Vamos cuidar dela e desenvolver todo o seu potencial juntos.',
  teoria_musical: 'Bem-vindo ao estudo da teoria musical! Compreender a linguagem da música vai transformar completamente sua forma de tocar e ouvir.',
  harpa_crista: 'Bem-vindo ao estudo da Harpa Cristã! Estes hinos são tesouros da fé que atravessaram gerações. Que cada nota louve ao Senhor.',
  devocional: 'Bem-vindo a este momento de estudo e reflexão! Que este material abençoe sua vida e fortaleça sua caminhada de fé.',
  curso_gospel: 'Bem-vindo a este curso! Que o Senhor guie cada momento do seu estudo e que a música seja um instrumento de adoração em suas mãos.',
  curso_livre: 'Bem-vindo a este curso! Estamos felizes em ter você aqui. Aproveite cada página deste material para crescer e aprender.',
  personalizado: 'Bem-vindo! Este material foi preparado com carinho para auxiliar no seu aprendizado. Aproveite cada conteúdo ao máximo.',
};

const GOSPEL_PHRASES = [
  '"Cantai ao Senhor um cântico novo" — Salmo 96:1',
  '"Louvai ao Senhor com harpa, cantai-lhe louvores" — Salmo 33:2',
  '"Tudo o que respira louve ao Senhor" — Salmo 150:6',
  '"A música é um dom de Deus para alegrar o coração"',
  '"Onde estiverem dois ou três reunidos, ali estou no meio deles" — Mateus 18:20',
];

/** Cria as páginas da apostila a partir dos blocos de conteúdo */
export function generateApostila(
  blocks: ContentBlock[],
  config: ApostilaConfig
): ApostilaPage[] {
  const pages: ApostilaPage[] = [];
  let pageOrder = 0;

  const isGospel = ['harpa_crista', 'devocional', 'curso_gospel'].includes(config.courseType);

  // Filtrar títulos originais (não adicionados manualmente) para o sumário
  const originalTitles = blocks.filter(
    b => b.type === 'title' && b.sourceFile !== 'Adicionado manualmente' && b.sourceFile !== 'Duplicado'
  );

  // Limite de páginas de conteúdo baseado nos títulos originais
  const maxContentPages = Math.max(5, originalTitles.length * 2);

  // 1. CAPA
  pages.push({
    id: generateId(),
    type: 'cover',
    title: config.courseName,
    order: pageOrder++,
    blocks: [
      {
        id: generateId(),
        type: 'title',
        content: config.courseName,
        order: 0,
      },
      {
        id: generateId(),
        type: 'subtitle',
        content: config.subtitle || `Módulo ${config.moduleNumber} — ${config.moduleName}`,
        order: 1,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: config.professorName ? `Professor(a): ${config.professorName}` : '',
        order: 2,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: config.brandName || '',
        order: 3,
      },
    ],
  });

  // 2. BOAS-VINDAS
  pages.push({
    id: generateId(),
    type: 'welcome',
    title: 'Boas-Vindas',
    order: pageOrder++,
    blocks: [
      {
        id: generateId(),
        type: 'title',
        content: 'Boas-Vindas! 🎵',
        order: 0,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: WELCOME_MESSAGES[config.courseType] || WELCOME_MESSAGES.personalizado,
        order: 1,
      },
      ...(isGospel
        ? [
            {
              id: generateId(),
              type: 'highlight' as const,
              content: GOSPEL_PHRASES[Math.floor(Math.random() * GOSPEL_PHRASES.length)],
              order: 2,
            },
          ]
        : []),
      {
        id: generateId(),
        type: 'paragraph',
        content: `Este material foi preparado para alunos de nível ${config.studentLevel}. ${
          config.targetAudience ? `Público-alvo: ${config.targetAudience}.` : ''
        }`,
        order: 3,
      },
    ],
  });

  // 3. COMO USAR
  pages.push({
    id: generateId(),
    type: 'how_to_use',
    title: 'Como Usar Esta Apostila',
    order: pageOrder++,
    blocks: [
      {
        id: generateId(),
        type: 'title',
        content: 'Como Usar Esta Apostila',
        order: 0,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: 'Esta apostila foi organizada para facilitar seu aprendizado. Aqui estão algumas dicas importantes:',
        order: 1,
      },
      {
        id: generateId(),
        type: 'list',
        content: '',
        items: [
          'Leia cada aula com atenção, sem pular etapas.',
          'Pratique os exercícios propostos antes de avançar.',
          'Use os quadros de destaque para memorizar conceitos importantes.',
          'Faça as atividades de fixação ao final de cada módulo.',
          'Revise o conteúdo usando o resumo e o checklist.',
          'Consulte o gabarito para conferir suas respostas.',
          isGospel ? 'Dedique um momento de oração antes de estudar.' : 'Mantenha uma rotina de estudos consistente.',
        ],
        order: 2,
      },
      {
        id: generateId(),
        type: 'tip',
        content: '💡 Dica do Professor: Reserve pelo menos 20 minutos por dia para praticar. A constância é mais importante que a intensidade!',
        order: 3,
      },
    ],
  });

  // 4. SUMÁRIO (será preenchido depois)
  pages.push({
    id: generateId(),
    type: 'table_of_contents',
    title: 'Sumário',
    order: pageOrder++,
    blocks: [
      {
        id: generateId(),
        type: 'title',
        content: 'Sumário',
        order: 0,
      },
    ],
  });

  // 5. APRESENTAÇÃO DO MÓDULO
  pages.push({
    id: generateId(),
    type: 'module_intro',
    title: `Módulo ${config.moduleNumber}: ${config.moduleName}`,
    order: pageOrder++,
    blocks: [
      {
        id: generateId(),
        type: 'title',
        content: `Módulo ${config.moduleNumber}: ${config.moduleName}`,
        order: 0,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: `Neste módulo, vamos estudar: ${config.mainTopic || config.moduleName}. Ao final, você terá dominado os conceitos e poderá aplicá-los na prática.`,
        order: 1,
      },
    ],
  });

  // 6. OBJETIVOS
  pages.push({
    id: generateId(),
    type: 'objectives',
    title: 'Objetivos de Aprendizagem',
    order: pageOrder++,
    blocks: [
      {
        id: generateId(),
        type: 'title',
        content: '🎯 Objetivos de Aprendizagem',
        order: 0,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: 'Ao concluir este módulo, você será capaz de:',
        order: 1,
      },
      {
        id: generateId(),
        type: 'list',
        content: '',
        items: generateObjectives(blocks, config),
        order: 2,
      },
    ],
  });

  // 7. PÁGINAS DE CONTEÚDO (limitado para não exceder o dobro dos títulos originais)
  const contentBlocks = groupBlocksIntoLessons(blocks);
  const limitedContentBlocks = contentBlocks.slice(0, maxContentPages);
  
  limitedContentBlocks.forEach((lesson, index) => {
    pages.push({
      id: generateId(),
      type: 'content',
      title: lesson.title || `Aula ${index + 1}`,
      order: pageOrder++,
      blocks: lesson.blocks,
    });
  });

  // 8. EXERCÍCIOS
  const exerciseBlocks = blocks.filter(b => b.type === 'exercise' || /exerc/i.test(b.content));
  if (exerciseBlocks.length > 0 || blocks.length > 3) {
    pages.push({
      id: generateId(),
      type: 'exercise',
      title: 'Exercícios Práticos',
      order: pageOrder++,
      blocks: [
        {
          id: generateId(),
          type: 'title',
          content: '✏️ Exercícios Práticos',
          order: 0,
        },
        ...(exerciseBlocks.length > 0
          ? exerciseBlocks
          : generateExercises(blocks, config)),
      ],
    });
  }

  // 9. ATIVIDADE DE FIXAÇÃO
  pages.push({
    id: generateId(),
    type: 'activity',
    title: 'Atividade de Fixação',
    order: pageOrder++,
    blocks: [
      {
        id: generateId(),
        type: 'title',
        content: '📝 Atividade de Fixação',
        order: 0,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: 'Responda as questões abaixo para verificar seu aprendizado:',
        order: 1,
      },
      ...generateActivityQuestions(blocks, config),
    ],
  });

  // 10. REVISÃO
  pages.push({
    id: generateId(),
    type: 'review',
    title: 'Revisão do Módulo',
    order: pageOrder++,
    blocks: [
      {
        id: generateId(),
        type: 'title',
        content: '📋 Revisão do Módulo',
        order: 0,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: 'Vamos revisar os principais pontos estudados neste módulo:',
        order: 1,
      },
      {
        id: generateId(),
        type: 'list',
        content: '',
        items: blocks
          .filter(b => b.type === 'title' || b.type === 'subtitle')
          .map(b => b.content)
          .slice(0, 10),
        order: 2,
      },
    ],
  });

  // 11. CHECKLIST
  pages.push({
    id: generateId(),
    type: 'checklist',
    title: 'Checklist do Aluno',
    order: pageOrder++,
    blocks: [
      {
        id: generateId(),
        type: 'title',
        content: '✅ Checklist do Aluno',
        order: 0,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: 'Marque cada item que você já completou:',
        order: 1,
      },
      {
        id: generateId(),
        type: 'list',
        content: '',
        items: [
          '☐ Li todo o conteúdo da apostila',
          '☐ Entendi os conceitos principais',
          '☐ Fiz todos os exercícios práticos',
          '☐ Completei a atividade de fixação',
          '☐ Revisei os pontos importantes',
          '☐ Pratiquei pelo menos 3 vezes',
          '☐ Estou pronto(a) para o próximo módulo',
        ],
        order: 2,
      },
    ],
  });

  // 12. GABARITO
  pages.push({
    id: generateId(),
    type: 'answer_key',
    title: 'Gabarito',
    order: pageOrder++,
    blocks: [
      {
        id: generateId(),
        type: 'title',
        content: '🔑 Gabarito',
        order: 0,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: 'Confira as respostas dos exercícios e atividades:',
        order: 1,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: 'As respostas dependem do conteúdo de cada exercício. Consulte seu professor para orientações específicas.',
        order: 2,
      },
    ],
  });

  // 13. GLOSSÁRIO
  const glossaryTerms = extractGlossaryTerms(blocks, config);
  if (glossaryTerms.length > 0) {
    pages.push({
      id: generateId(),
      type: 'glossary',
      title: 'Glossário',
      order: pageOrder++,
      blocks: [
        {
          id: generateId(),
          type: 'title',
          content: '📖 Glossário',
          order: 0,
        },
        ...glossaryTerms.map((term, i) => ({
          id: generateId(),
          type: 'paragraph' as const,
          content: term,
          order: i + 1,
        })),
      ],
    });
  }

  // 14. CONCLUSÃO
  pages.push({
    id: generateId(),
    type: 'conclusion',
    title: 'Parabéns!',
    order: pageOrder++,
    blocks: [
      {
        id: generateId(),
        type: 'title',
        content: '🎉 Parabéns!',
        order: 0,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: `Você concluiu o Módulo ${config.moduleNumber} — ${config.moduleName}! Seu esforço e dedicação são admiráveis.`,
        order: 1,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: isGospel
          ? 'Que o Senhor continue abençoando seu estudo e que a música seja sempre um instrumento de louvor e adoração em sua vida!'
          : 'Continue praticando e estudando. Cada dia de prática te leva mais perto da excelência. O próximo módulo te espera!',
        order: 2,
      },
      {
        id: generateId(),
        type: 'highlight',
        content: isGospel
          ? '"Tudo posso naquele que me fortalece" — Filipenses 4:13'
          : '🌟 "A prática leva à perfeição. Continue seu caminho, você está no rumo certo!"',
        order: 3,
      },
    ],
  });

  // 15. CTA
  pages.push({
    id: generateId(),
    type: 'cta',
    title: 'Próximos Passos',
    order: pageOrder++,
    blocks: [
      {
        id: generateId(),
        type: 'title',
        content: '🚀 Próximos Passos',
        order: 0,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: `Pronto para o Módulo ${config.moduleNumber + 1}? Continue sua jornada de aprendizado!`,
        order: 1,
      },
      {
        id: generateId(),
        type: 'paragraph',
        content: config.brandName
          ? `Acompanhe mais conteúdos em ${config.brandName}.`
          : 'Entre em contato com seu professor para saber mais sobre os próximos módulos.',
        order: 2,
      },
    ],
  });

  // Atualizar sumário - usar apenas títulos de páginas que correspondem a títulos originais
  const tocPage = pages.find(p => p.type === 'table_of_contents');
  if (tocPage) {
    // Páginas fixas (boas-vindas, como usar, etc.) + páginas de conteúdo baseadas em títulos originais
    const fixedPages = pages.filter(p => 
      ['welcome', 'how_to_use', 'module_intro', 'objectives'].includes(p.type)
    );
    
    // Páginas de conteúdo que correspondem a títulos do arquivo original
    const contentPages = pages.filter(p => p.type === 'content');
    const originalContentPages = contentPages.filter(cp => 
      originalTitles.some(ot => cp.title === ot.content || cp.blocks.some(b => b.type === 'title' && originalTitles.some(ot2 => ot2.content === b.content)))
    );
    
    // Se não houver correspondência direta, usar todas as páginas de conteúdo (mas limitadas)
    const pagesToShow = originalContentPages.length > 0 ? originalContentPages : contentPages;
    
    // Páginas finais
    const finalPages = pages.filter(p => 
      ['exercise', 'activity', 'review', 'checklist', 'answer_key', 'glossary', 'conclusion'].includes(p.type)
    );
    
    const allTocPages = [...fixedPages, ...pagesToShow, ...finalPages];
    
    tocPage.blocks.push({
      id: generateId(),
      type: 'list',
      content: '',
      items: allTocPages.map((p, i) => `${i + 1}. ${p.title}`),
      order: 1,
    });

    // Adicionar nota se houver conteúdo extra não listado
    if (contentPages.length > pagesToShow.length) {
      tocPage.blocks.push({
        id: generateId(),
        type: 'note',
        content: `Nota: Esta apostila contém ${contentPages.length - pagesToShow.length} seção(ões) adicional(is) não listada(s) no sumário original.`,
        order: 2,
      });
    }
  }

  return pages;
}

/** Agrupa blocos em lições/aulas */
function groupBlocksIntoLessons(blocks: ContentBlock[]): { title: string; blocks: ContentBlock[] }[] {
  const lessons: { title: string; blocks: ContentBlock[] }[] = [];
  let current: { title: string; blocks: ContentBlock[] } = { title: 'Aula 1', blocks: [] };

  blocks.forEach((block, index) => {
    if (block.type === 'title' && index > 0) {
      if (current.blocks.length > 0) {
        lessons.push(current);
      }
      current = { title: block.content, blocks: [block] };
    } else {
      if (block.type === 'title' && index === 0) {
        current.title = block.content;
      }
      current.blocks.push(block);
    }
  });

  if (current.blocks.length > 0) {
    lessons.push(current);
  }

  // Se não há lições, criar uma com todo o conteúdo
  if (lessons.length === 0 && blocks.length > 0) {
    lessons.push({ title: 'Conteúdo Principal', blocks });
  }

  return lessons;
}

/** Gera objetivos de aprendizagem baseados no conteúdo */
function generateObjectives(blocks: ContentBlock[], config: ApostilaConfig): string[] {
  const titles = blocks.filter(b => b.type === 'title' || b.type === 'subtitle').map(b => b.content);
  const objectives = titles.slice(0, 5).map(t => `Compreender: ${t}`);

  if (objectives.length < 3) {
    objectives.push(`Dominar os fundamentos de ${config.mainTopic || config.moduleName}`);
    objectives.push('Aplicar os conhecimentos adquiridos na prática');
    objectives.push('Realizar os exercícios propostos com confiança');
  }

  return objectives;
}

/** Gera exercícios automaticamente */
function generateExercises(blocks: ContentBlock[], config: ApostilaConfig): ContentBlock[] {
  const exercises: ContentBlock[] = [];
  const titles = blocks.filter(b => b.type === 'title' || b.type === 'subtitle');

  exercises.push({
    id: generateId(),
    type: 'paragraph',
    content: 'Pratique o que você aprendeu com os exercícios abaixo:',
    order: 1,
  });

  titles.slice(0, 3).forEach((t, i) => {
    exercises.push({
      id: generateId(),
      type: 'exercise',
      content: `Exercício ${i + 1}: Com base no conteúdo sobre "${t.content}", explique com suas palavras o que você aprendeu.`,
      order: i + 2,
    });
  });

  if (['violao', 'teclado', 'piano'].includes(config.courseType)) {
    exercises.push({
      id: generateId(),
      type: 'exercise',
      content: `Exercício Prático: Pratique por 10 minutos o conteúdo estudado nesta aula. Anote suas dificuldades.`,
      order: exercises.length + 1,
    });
  }

  return exercises;
}

/** Gera perguntas de atividade */
function generateActivityQuestions(blocks: ContentBlock[], config: ApostilaConfig): ContentBlock[] {
  const questions: ContentBlock[] = [];
  const titles = blocks.filter(b => b.type === 'title' || b.type === 'subtitle');

  for (let i = 0; i < Math.min(5, Math.max(3, titles.length)); i++) {
    const topic = titles[i]?.content || config.mainTopic || 'o conteúdo estudado';
    questions.push({
      id: generateId(),
      type: 'exercise',
      content: `${i + 1}) O que você aprendeu sobre "${topic}"? Resuma em suas palavras.\n\n_____________________________________________\n\n_____________________________________________`,
      order: i + 2,
    });
  }

  return questions;
}

/** Extrai termos para o glossário */
function extractGlossaryTerms(_blocks: ContentBlock[], config: ApostilaConfig): string[] {
  const musicTerms: Record<string, string[]> = {
    violao: [
      '🎸 Acorde — Combinação de 3 ou mais notas tocadas simultaneamente.',
      '🎸 Cifra — Sistema de representação de acordes usando letras.',
      '🎸 Pestana — Técnica onde o dedo indicador pressiona todas as cordas.',
      '🎸 Batida — Padrão rítmico usado na mão direita.',
      '🎸 Dedilhado — Técnica de tocar as cordas individualmente.',
    ],
    teclado: [
      '🎹 Oitava — Intervalo entre uma nota e a próxima com mesmo nome.',
      '🎹 Acorde — Combinação de 3 ou mais notas tocadas juntas.',
      '🎹 Escala — Sequência de notas musicais em ordem.',
      '🎹 Inversão — Quando a nota mais grave do acorde não é a fundamental.',
      '🎹 Campo Harmônico — Conjunto de acordes formados a partir de uma escala.',
    ],
    piano: [
      '🎹 Dinâmica — Variação de intensidade do som.',
      '🎹 Pedal — Mecanismo que sustenta ou modifica o som.',
      '🎹 Legato — Técnica de tocar notas ligadas, sem pausas.',
      '🎹 Staccato — Técnica de tocar notas curtas e destacadas.',
    ],
    teoria_musical: [
      '🎵 Nota — Som com altura definida.',
      '🎵 Tom — Distância de 2 semitons.',
      '🎵 Semitom — Menor distância entre duas notas.',
      '🎵 Sustenido (#) — Eleva a nota em meio tom.',
      '🎵 Bemol (♭) — Abaixa a nota em meio tom.',
      '🎵 Compasso — Divisão da música em partes iguais.',
    ],
  };

  return musicTerms[config.courseType] || [
    '📖 Módulo — Unidade de estudo com conteúdo completo.',
    '📖 Exercício — Atividade prática para fixação do conteúdo.',
    '📖 Revisão — Resumo dos pontos principais estudados.',
  ];
}

/** Conferência final da apostila */
export function generateFinalCheck(pages: ApostilaPage[]): FinalCheck {
  const contentPages = pages.filter(p => p.type === 'content');
  const exercisePages = pages.filter(p => p.type === 'exercise' || p.type === 'activity');
  const imageBlocks = pages.flatMap(p => p.blocks.filter(b => b.type === 'image'));
  const emptyPages = pages.filter(p => p.blocks.length <= 1).map(p => p.title);
  const longTexts = pages
    .flatMap(p => p.blocks)
    .filter(b => b.content.length > 500)
    .map(b => b.content.substring(0, 50) + '...');

  const hasAnswerKey = pages.some(p => p.type === 'answer_key');
  const hasConclusion = pages.some(p => p.type === 'conclusion');
  const hasToc = pages.some(p => p.type === 'table_of_contents');

  const suggestions: string[] = [];
  if (contentPages.length < 2) suggestions.push('Adicione mais conteúdo para enriquecer a apostila.');
  if (!hasAnswerKey) suggestions.push('Adicione um gabarito para os exercícios.');
  if (imageBlocks.length === 0) suggestions.push('Considere adicionar imagens para ilustrar o conteúdo.');
  if (emptyPages.length > 0) suggestions.push(`As seguintes páginas parecem vazias: ${emptyPages.join(', ')}`);

  return {
    totalPages: pages.length,
    totalLessons: contentPages.length,
    totalExercises: exercisePages.length,
    totalImages: imageBlocks.length,
    pendingImages: 0,
    hasAnswerKey,
    hasConclusion,
    hasTableOfContents: hasToc,
    allPagesHaveFooter: true,
    longTexts,
    emptyPages,
    unusedContent: [],
    suggestions,
    isReady: suggestions.length <= 2,
  };
}
