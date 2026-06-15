// ========================================
// TELA INICIAL PREMIUM
// Página de boas-vindas com aparência premium
// ========================================

import { useApp } from '@/context/AppContext';
import { loadAllProjects } from '@/utils/storage';

export default function HomePage() {
  const { dispatch } = useApp();
  const savedProjects = loadAllProjects();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#070710] via-[#0f0f23] to-[#131330] text-white relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Gradient orbs */}
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-yellow-500/[0.03] blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-blue-500/[0.03] blur-[100px]" />
        <div className="absolute top-[40%] left-[30%] w-[300px] h-[300px] rounded-full bg-purple-500/[0.02] blur-[80px]" />

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(212,160,23,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(212,160,23,0.3) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />

        {/* Top gold line */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-yellow-500/40 to-transparent" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-16 flex flex-col items-center justify-center min-h-screen">
        {/* Logo / Brand */}
        <div className="text-center mb-10 sm:mb-14 animate-fade-in-up">
          <div className="inline-flex items-center gap-3 sm:gap-4 mb-8">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-yellow-400 via-yellow-500 to-amber-600 flex items-center justify-center text-2xl sm:text-3xl shadow-xl shadow-yellow-500/20 animate-pulse-gold">
              📄
            </div>
            <div className="text-left">
              <div className="text-[10px] sm:text-xs tracking-[0.35em] text-yellow-400/70 uppercase font-semibold">Gerador Inteligente</div>
              <div className="text-xs sm:text-sm text-gray-500">de Apostilas HTML de Luxo</div>
            </div>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold mb-5 leading-[1.1]" style={{ fontFamily: 'Playfair Display, serif' }}>
            <span className="animate-shimmer">Apostila IA</span>
            <br />
            <span className="text-white">Premium</span>
          </h1>

          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="w-12 h-px bg-gradient-to-r from-transparent to-yellow-500/50" />
            <div className="w-1.5 h-1.5 rotate-45 bg-yellow-500/60" />
            <div className="w-12 h-px bg-gradient-to-l from-transparent to-yellow-500/50" />
          </div>

          <p className="text-lg sm:text-xl md:text-2xl text-gray-300/90 max-w-2xl mx-auto mb-3 font-light" style={{ fontFamily: 'Playfair Display, serif' }}>
            Transforme qualquer conteúdo em uma apostila de luxo
          </p>

          <p className="text-sm sm:text-base text-gray-500 max-w-lg mx-auto leading-relaxed">
            Envie textos, PDFs, imagens ou materiais antigos e transforme tudo em uma apostila HTML profissional, elegante e pronta para cursos pagos.
          </p>
        </div>

        {/* Format badges */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-10 sm:mb-14 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
          {[
            { icon: '📄', label: 'PDF' },
            { icon: '📝', label: 'DOCX' },
            { icon: '📋', label: 'TXT' },
            { icon: '🖼️', label: 'Imagens' },
            { icon: '🤖', label: 'OCR' },
            { icon: '🎵', label: 'Música' },
            { icon: '✝️', label: 'Gospel' },
          ].map((badge) => (
            <span
              key={badge.label}
              className="px-3 sm:px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06] text-xs sm:text-sm text-gray-400 backdrop-blur-sm flex items-center gap-1.5"
            >
              <span className="text-xs">{badge.icon}</span> {badge.label}
            </span>
          ))}
        </div>

        {/* Main action buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 w-full max-w-3xl mb-14 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          {/* Primary CTA */}
          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'upload' })}
            className="group relative px-6 sm:px-8 py-5 sm:py-6 bg-gradient-to-r from-yellow-500 via-yellow-500 to-amber-500 rounded-2xl font-bold text-black text-base sm:text-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-yellow-500/25 sm:col-span-2 lg:col-span-1 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="relative flex items-center justify-center gap-2">
              ✨ Criar Nova Apostila
            </span>
          </button>

          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'upload' })}
            className="group px-6 py-5 bg-white/[0.04] border border-white/[0.08] rounded-2xl font-medium text-white hover:bg-white/[0.08] hover:border-yellow-500/20 transition-all duration-300 hover:-translate-y-1 backdrop-blur-sm"
          >
            <span className="flex items-center justify-center gap-2">
              📤 Enviar Arquivo
            </span>
            <span className="text-xs text-gray-500 mt-1 block">PDF, DOCX, TXT, Imagem</span>
          </button>

          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'upload' })}
            className="group px-6 py-5 bg-white/[0.04] border border-white/[0.08] rounded-2xl font-medium text-white hover:bg-white/[0.08] hover:border-yellow-500/20 transition-all duration-300 hover:-translate-y-1 backdrop-blur-sm"
          >
            <span className="flex items-center justify-center gap-2">
              📋 Colar Texto
            </span>
            <span className="text-xs text-gray-500 mt-1 block">Cole seu conteúdo diretamente</span>
          </button>

          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'models' })}
            className="group px-6 py-5 bg-white/[0.04] border border-white/[0.08] rounded-2xl font-medium text-white hover:bg-white/[0.08] hover:border-yellow-500/20 transition-all duration-300 hover:-translate-y-1 backdrop-blur-sm"
          >
            <span className="flex items-center justify-center gap-2">
              🎨 Ver 10 Modelos
            </span>
            <span className="text-xs text-gray-500 mt-1 block">Temas premium disponíveis</span>
          </button>

          {savedProjects.length > 0 && (
            <button
              onClick={() => {
                const project = savedProjects[savedProjects.length - 1];
                dispatch({ type: 'SET_PROJECT', payload: project });
                dispatch({ type: 'SET_STEP', payload: 'preview' });
              }}
              className="group px-6 py-5 bg-yellow-500/[0.08] border border-yellow-500/20 rounded-2xl font-medium text-yellow-400 hover:bg-yellow-500/[0.12] transition-all duration-300 hover:-translate-y-1 backdrop-blur-sm sm:col-span-2 lg:col-span-1"
            >
              <span className="flex items-center justify-center gap-2">
                💾 Continuar Projeto
              </span>
              <span className="text-xs text-yellow-500/60 mt-1 block">{savedProjects.length} projeto(s) salvo(s)</span>
            </button>
          )}
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 w-full max-w-4xl animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
          {[
            {
              icon: '🤖',
              title: 'Análise Inteligente',
              desc: 'Extrai automaticamente títulos, tópicos, exercícios, listas e tabelas. Faz OCR em imagens e PDFs escaneados.',
              accent: 'from-blue-500/20 to-blue-600/5',
            },
            {
              icon: '🎵',
              title: 'Feito para Música',
              desc: 'Diagramas de acordes, teclado visual, tabelas de teoria musical. Perfeito para cursos de violão, teclado e gospel.',
              accent: 'from-purple-500/20 to-purple-600/5',
            },
            {
              icon: '💎',
              title: 'Design Premium',
              desc: '10 temas profissionais, formato A4, exportação para PDF e HTML. Apostilas que valorizam seu curso.',
              accent: 'from-yellow-500/20 to-yellow-600/5',
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="group p-6 sm:p-7 rounded-2xl bg-white/[0.03] border border-white/[0.05] backdrop-blur-sm hover:border-white/[0.1] transition-all duration-500 relative overflow-hidden"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
              <div className="relative">
                <div className="text-3xl sm:text-4xl mb-4">{feature.icon}</div>
                <h3 className="font-bold text-lg mb-2 text-white">{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Process steps */}
        <div className="mt-14 sm:mt-20 w-full max-w-3xl animate-fade-in-up" style={{ animationDelay: '0.7s' }}>
          <h3 className="text-center text-sm tracking-[0.2em] uppercase text-yellow-500/60 font-semibold mb-8">
            Como funciona
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { step: '1', icon: '📤', label: 'Envie seu conteúdo' },
              { step: '2', icon: '🔍', label: 'IA analisa tudo' },
              { step: '3', icon: '⚙️', label: 'Configure o estilo' },
              { step: '4', icon: '✨', label: 'Apostila pronta!' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-xl mx-auto mb-3">
                  {item.icon}
                </div>
                <div className="text-xs text-yellow-500/50 font-bold mb-1">PASSO {item.step}</div>
                <div className="text-sm text-gray-400">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 sm:mt-20 text-center">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="w-8 h-px bg-white/10" />
            <div className="w-1 h-1 rotate-45 bg-yellow-500/40" />
            <div className="w-8 h-px bg-white/10" />
          </div>
          <p className="text-gray-600 text-xs tracking-wider">
            APOSTILA IA PREMIUM • TRANSFORME CONTEÚDO EM CONHECIMENTO
          </p>
        </div>
      </div>
    </div>
  );
}
