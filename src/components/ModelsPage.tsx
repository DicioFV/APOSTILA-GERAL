// ========================================
// GALERIA DE MODELOS / TEMAS
// Mostra todos os temas disponíveis
// ========================================

import { useApp } from '@/context/AppContext';
import { THEMES, COURSE_TYPE_LABELS } from '@/config/themes';
import type { VisualTheme, CourseType } from '@/types';
import { generateApostila } from '@/utils/apostilaGenerator';
import { generateId } from '@/utils/fileProcessor';

export default function ModelsPage() {
  const { dispatch } = useApp();

  const themes = Object.entries(THEMES) as [VisualTheme, typeof THEMES[VisualTheme]][];
  const courseTypes = Object.entries(COURSE_TYPE_LABELS) as [CourseType, string][];

  const handleSelectModel = (themeKey: VisualTheme, courseType: CourseType) => {
    const config = {
      courseName: `Exemplo — ${COURSE_TYPE_LABELS[courseType]}`,
      moduleName: 'Módulo Demonstração',
      moduleNumber: 1,
      professorName: 'Professor Exemplo',
      brandName: 'Apostila IA Premium',
      subtitle: 'Material de exemplo',
      mainTopic: 'Fundamentos',
      targetAudience: 'Todos os públicos',
      studentLevel: 'iniciante' as const,
      courseType,
      visualTheme: themeKey,
    };

    const sampleBlocks = [
      { id: generateId(), type: 'title' as const, content: 'Introdução ao Tema', order: 0 },
      { id: generateId(), type: 'paragraph' as const, content: 'Este é um exemplo de como a apostila ficará com este tema visual. Observe as cores, tipografia e espaçamento.', order: 1 },
      { id: generateId(), type: 'subtitle' as const, content: 'Conceitos Principais', order: 2 },
      { id: generateId(), type: 'paragraph' as const, content: 'Aqui entraria o conteúdo principal da sua aula, com explicações didáticas e claras para o aluno.', order: 3 },
      { id: generateId(), type: 'tip' as const, content: 'Pratique todos os dias por pelo menos 20 minutos para melhor resultado!', order: 4 },
      { id: generateId(), type: 'list' as const, content: '', items: ['Ponto importante 1', 'Ponto importante 2', 'Ponto importante 3'], order: 5 },
      { id: generateId(), type: 'highlight' as const, content: 'Este é um quadro de destaque para informações importantes.', order: 6 },
    ];

    const pages = generateApostila(sampleBlocks, config);
    dispatch({ type: 'SET_CONFIG', payload: config });
    dispatch({ type: 'SET_RAW_CONTENT', payload: sampleBlocks });
    dispatch({ type: 'SET_PAGES', payload: pages });
    dispatch({ type: 'SET_STEP', payload: 'preview' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a1a] via-[#1a1a2e] to-[#16213e] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'home' })}
            className="text-gray-400 hover:text-yellow-400 transition-colors"
          >
            ← Voltar
          </button>
          <h2 className="text-lg font-semibold text-yellow-400" style={{ fontFamily: 'Playfair Display, serif' }}>
            🎨 Modelos de Apostilas
          </h2>
          <div className="w-20" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <p className="text-gray-400 text-center mb-8">
          Clique em qualquer combinação de tema + tipo de curso para ver uma apostila de exemplo.
        </p>

        {/* Theme cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {themes.map(([key, theme]) => (
            <div
              key={key}
              className="rounded-2xl overflow-hidden border border-white/10 hover:border-yellow-500/30 transition-all duration-300 hover:-translate-y-1"
            >
              {/* Theme preview header */}
              <div
                className="p-6 text-center"
                style={{ background: theme.coverBg }}
              >
                <h3
                  className="text-xl font-bold mb-1"
                  style={{ color: theme.coverText, fontFamily: theme.fontTitle }}
                >
                  {theme.label}
                </h3>
                <p className="text-sm opacity-80" style={{ color: theme.coverText }}>
                  {theme.description}
                </p>
                <div className="flex justify-center gap-2 mt-3">
                  <div className="w-6 h-6 rounded-full border-2 border-white/30" style={{ background: theme.primary }} />
                  <div className="w-6 h-6 rounded-full border-2 border-white/30" style={{ background: theme.secondary }} />
                  <div className="w-6 h-6 rounded-full border-2 border-white/30" style={{ background: theme.accent }} />
                  <div className="w-6 h-6 rounded-full border-2 border-white/30" style={{ background: theme.highlightBorder }} />
                </div>
              </div>

              {/* Course type buttons */}
              <div className="bg-white/5 p-4">
                <p className="text-xs text-gray-400 mb-3">Escolha o tipo de curso:</p>
                <div className="flex flex-wrap gap-2">
                  {courseTypes.slice(0, 5).map(([ctKey, ctLabel]) => (
                    <button
                      key={ctKey}
                      onClick={() => handleSelectModel(key, ctKey)}
                      className="px-3 py-1.5 rounded-lg bg-white/5 text-xs text-gray-300 hover:bg-yellow-500/20 hover:text-yellow-300 transition-all"
                    >
                      {ctLabel}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {courseTypes.slice(5).map(([ctKey, ctLabel]) => (
                    <button
                      key={ctKey}
                      onClick={() => handleSelectModel(key, ctKey)}
                      className="px-3 py-1.5 rounded-lg bg-white/5 text-xs text-gray-300 hover:bg-yellow-500/20 hover:text-yellow-300 transition-all"
                    >
                      {ctLabel}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick start */}
        <div className="mt-12 text-center">
          <p className="text-gray-400 mb-4">Ou crie sua própria apostila do zero:</p>
          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'upload' })}
            className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black rounded-2xl font-semibold text-lg hover:shadow-lg hover:shadow-yellow-500/30 transition-all"
          >
            ✨ Criar Nova Apostila
          </button>
        </div>
      </div>
    </div>
  );
}
