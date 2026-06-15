// ========================================
// CONFIGURAÇÃO DA APOSTILA
// Formulário com dados do curso e tema
// ========================================

import { useApp } from '@/context/AppContext';
import { THEMES, COURSE_TYPE_LABELS, STUDENT_LEVEL_LABELS } from '@/config/themes';
import { generateApostila } from '@/utils/apostilaGenerator';
import { generateTraceability } from '@/utils/fileProcessor';
import type { VisualTheme, CourseType, StudentLevel } from '@/types';

export default function ConfigPanel() {
  const { state, dispatch } = useApp();
  const { config, rawContent } = state;

  const handleGenerate = () => {
    const pages = generateApostila(rawContent, config);
    const pageNames = pages.map(p => p.title);
    const traceability = generateTraceability(rawContent, pageNames);
    dispatch({ type: 'SET_PAGES', payload: pages });
    dispatch({ type: 'SET_TRACEABILITY', payload: traceability });
    dispatch({ type: 'SET_STEP', payload: 'preview' });
  };

  const themeEntries = Object.entries(THEMES) as [VisualTheme, typeof THEMES[VisualTheme]][];
  const courseEntries = Object.entries(COURSE_TYPE_LABELS) as [CourseType, string][];
  const levelEntries = Object.entries(STUDENT_LEVEL_LABELS) as [StudentLevel, string][];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a1a] via-[#1a1a2e] to-[#16213e] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: rawContent.length > 2 ? 'analysis' : 'upload' })}
            className="text-gray-400 hover:text-yellow-400 transition-colors"
          >
            ← Voltar
          </button>
          <h2 className="text-lg font-semibold text-yellow-400" style={{ fontFamily: 'Playfair Display, serif' }}>
            Configurar Apostila
          </h2>
          <div className="w-20" />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        {/* Course Info */}
        <section className="rounded-2xl bg-white/5 border border-white/10 p-6 space-y-4">
          <h3 className="text-xl font-semibold text-yellow-400 mb-4">📝 Dados da Apostila</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField label="Nome do Curso" value={config.courseName}
              onChange={(v) => dispatch({ type: 'SET_CONFIG', payload: { courseName: v } })}
              placeholder="Ex: Curso de Violão Gospel" />
            <InputField label="Nome do Módulo" value={config.moduleName}
              onChange={(v) => dispatch({ type: 'SET_CONFIG', payload: { moduleName: v } })}
              placeholder="Ex: Acordes Básicos" />
            <InputField label="Número do Módulo" value={config.moduleNumber.toString()}
              onChange={(v) => dispatch({ type: 'SET_CONFIG', payload: { moduleNumber: parseInt(v) || 1 } })}
              placeholder="1" type="number" />
            <InputField label="Nome do Professor(a)" value={config.professorName}
              onChange={(v) => dispatch({ type: 'SET_CONFIG', payload: { professorName: v } })}
              placeholder="Ex: Prof. João Silva" />
            <InputField label="Nome da Marca/Escola" value={config.brandName}
              onChange={(v) => dispatch({ type: 'SET_CONFIG', payload: { brandName: v } })}
              placeholder="Ex: Escola de Música Worship" />
            <InputField label="Subtítulo" value={config.subtitle}
              onChange={(v) => dispatch({ type: 'SET_CONFIG', payload: { subtitle: v } })}
              placeholder="Ex: Do zero ao louvor" />
            <InputField label="Tema Principal" value={config.mainTopic}
              onChange={(v) => dispatch({ type: 'SET_CONFIG', payload: { mainTopic: v } })}
              placeholder="Ex: Acordes maiores e menores" />
            <InputField label="Público-Alvo" value={config.targetAudience}
              onChange={(v) => dispatch({ type: 'SET_CONFIG', payload: { targetAudience: v } })}
              placeholder="Ex: Músicos de igreja, iniciantes" />
          </div>
        </section>

        {/* Course Type */}
        <section className="rounded-2xl bg-white/5 border border-white/10 p-6">
          <h3 className="text-xl font-semibold text-yellow-400 mb-4">🎵 Tipo de Curso</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {courseEntries.map(([key, label]) => (
              <button
                key={key}
                onClick={() => dispatch({ type: 'SET_CONFIG', payload: { courseType: key } })}
                className={`p-3 rounded-xl text-sm font-medium transition-all ${
                  config.courseType === key
                    ? 'bg-yellow-500 text-black ring-2 ring-yellow-400/50'
                    : 'bg-white/5 text-gray-300 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Student Level */}
        <section className="rounded-2xl bg-white/5 border border-white/10 p-6">
          <h3 className="text-xl font-semibold text-yellow-400 mb-4">📊 Nível do Aluno</h3>
          <div className="grid grid-cols-3 gap-4">
            {levelEntries.map(([key, label]) => (
              <button
                key={key}
                onClick={() => dispatch({ type: 'SET_CONFIG', payload: { studentLevel: key } })}
                className={`p-4 rounded-xl text-center font-medium transition-all ${
                  config.studentLevel === key
                    ? 'bg-yellow-500 text-black ring-2 ring-yellow-400/50'
                    : 'bg-white/5 text-gray-300 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Visual Theme */}
        <section className="rounded-2xl bg-white/5 border border-white/10 p-6">
          <h3 className="text-xl font-semibold text-yellow-400 mb-4">🎨 Estilo Visual</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {themeEntries.map(([key, theme]) => (
              <button
                key={key}
                onClick={() => dispatch({ type: 'SET_CONFIG', payload: { visualTheme: key } })}
                className={`p-3 rounded-xl text-left transition-all ${
                  config.visualTheme === key
                    ? 'ring-2 ring-yellow-400/50 bg-white/10'
                    : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex gap-1 mb-2">
                  <div className="w-4 h-4 rounded-full" style={{ background: theme.primary }} />
                  <div className="w-4 h-4 rounded-full" style={{ background: theme.secondary }} />
                  <div className="w-4 h-4 rounded-full" style={{ background: theme.accent }} />
                </div>
                <div className="text-sm font-medium">{theme.label}</div>
                <div className="text-xs text-gray-400">{theme.description}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Generate button */}
        <div className="flex justify-center pt-4">
          <button
            onClick={handleGenerate}
            className="px-10 py-5 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black rounded-2xl font-bold text-xl hover:shadow-lg hover:shadow-yellow-500/30 transition-all duration-300 hover:-translate-y-1 animate-pulse-gold"
          >
            ✨ Gerar Apostila Premium
          </button>
        </div>
      </div>
    </div>
  );
}

/** Campo de input reutilizável */
function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-sm text-gray-400 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/50 transition-colors"
      />
    </div>
  );
}
