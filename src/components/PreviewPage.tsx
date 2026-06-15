// ========================================
// VISUALIZAÇÃO E EDIÇÃO DA APOSTILA
// Preview em A4 com controles de edição
// ========================================

import { useApp } from '@/context/AppContext';
import { THEMES } from '@/config/themes';
import { generateFinalCheck } from '@/utils/apostilaGenerator';
import { generateId } from '@/utils/fileProcessor';
import { saveProject } from '@/utils/storage';
import ApostilaRenderer from './ApostilaRenderer';
import { useState } from 'react';
import type { ApostilaPage, VisualTheme } from '@/types';

export default function PreviewPage() {
  const { state, dispatch } = useApp();
  const { pages, config, traceability, rawContent, coverageReport } = state;
  const [editing, setEditing] = useState(false);
  const [showFinalCheck, setShowFinalCheck] = useState(false);
  const [showTraceability, setShowTraceability] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const theme = THEMES[config.visualTheme];
  const finalCheck = generateFinalCheck(pages);

  const handleUpdateBlock = (pageId: string, blockId: string, content: string) => {
    const page = pages.find(p => p.id === pageId);
    if (!page) return;
    const updatedBlocks = page.blocks.map(b =>
      b.id === blockId ? { ...b, content } : b
    );
    dispatch({ type: 'UPDATE_PAGE', payload: { ...page, blocks: updatedBlocks } });
  };

  const handleAddPage = () => {
    const newPage: ApostilaPage = {
      id: generateId(),
      type: 'content',
      title: 'Nova Página',
      order: pages.length,
      blocks: [
        { id: generateId(), type: 'title', content: 'Nova Página', order: 0 },
        { id: generateId(), type: 'paragraph', content: 'Adicione seu conteúdo aqui...', order: 1 },
      ],
    };
    dispatch({ type: 'ADD_PAGE', payload: newPage });
  };

  const handleSave = () => {
    const project = {
      id: state.currentProject?.id || generateId(),
      createdAt: state.currentProject?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      config,
      pages,
      coverageReport: coverageReport || undefined,
      traceability,
      rawContent,
    };
    saveProject(project);
    dispatch({ type: 'SET_PROJECT', payload: project });
    setSavedMsg('✅ Projeto salvo!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const handleExportHTML = () => {
    const htmlContent = generateFullHTML();
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.courseName.replace(/\s+/g, '_')}_Modulo_${config.moduleNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    window.print();
  };

  const generateFullHTML = () => {
    const container = document.getElementById('apostila-content');
    if (!container) return '';

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${config.courseName} — Módulo ${config.moduleNumber}</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: ${theme.fontBody}; color: ${theme.text}; background: #f5f5f5; }
    .apostila-page {
      width: 210mm; min-height: 297mm; background: white; margin: 0 auto 2rem;
      padding: 20mm 15mm; box-shadow: 0 4px 20px rgba(0,0,0,0.1); position: relative; overflow: hidden;
    }
    @media print {
      body { background: white; }
      .apostila-page { page-break-after: always; margin: 0; box-shadow: none; }
      .no-print { display: none !important; }
    }
    h2 { font-family: ${theme.fontTitle}; font-size: 1.8rem; margin-bottom: 1rem; color: ${theme.text}; }
    h3 { font-family: ${theme.fontTitle}; font-size: 1.3rem; margin-bottom: 0.75rem; color: ${theme.primary}; }
    p { margin-bottom: 1rem; line-height: 1.7; }
    ul { margin-left: 1.5rem; margin-bottom: 1rem; }
    li { margin-bottom: 0.5rem; line-height: 1.6; }
    .highlight { padding: 1.25rem; border-left: 4px solid ${theme.highlightBorder}; background: ${theme.highlightBg}; border-radius: ${theme.borderRadius}; margin-bottom: 1rem; }
    .tip { padding: 1.25rem; border-left: 4px solid ${theme.tipBorder}; background: ${theme.tipBg}; border-radius: ${theme.borderRadius}; margin-bottom: 1rem; }
    .exercise { padding: 1.25rem; border-left: 4px solid ${theme.exerciseBorder}; background: ${theme.exerciseBg}; border-radius: ${theme.borderRadius}; margin-bottom: 1rem; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid ${theme.primary}; padding-bottom: 0.5rem; margin-bottom: 1.5rem; font-size: 0.75rem; color: ${theme.textLight}; }
    .footer { display: flex; justify-content: space-between; border-top: 1px solid ${theme.primary}40; padding-top: 0.5rem; margin-top: 1.5rem; font-size: 0.75rem; color: ${theme.textLight}; }
  </style>
</head>
<body>
${container.innerHTML}
</body>
</html>`;
  };

  const themeKeys = Object.keys(THEMES) as VisualTheme[];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Toolbar - no-print */}
      <div className="no-print sticky top-0 z-30 bg-gradient-to-r from-[#1a1a2e] to-[#16213e] border-b border-white/10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => dispatch({ type: 'SET_STEP', payload: 'config' })}
                className="text-gray-400 hover:text-yellow-400 transition-colors text-sm"
              >
                ← Configuração
              </button>
              <div className="h-5 w-px bg-white/20" />
              <h2 className="text-white font-semibold text-sm">{config.courseName}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Theme selector mini */}
              <select
                value={config.visualTheme}
                onChange={(e) => dispatch({ type: 'SET_CONFIG', payload: { visualTheme: e.target.value as VisualTheme } })}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs border border-white/10 focus:outline-none"
              >
                {themeKeys.map(k => (
                  <option key={k} value={k} className="bg-gray-900">{THEMES[k].label}</option>
                ))}
              </select>

              <button
                onClick={() => setEditing(!editing)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  editing ? 'bg-yellow-500 text-black' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {editing ? '✏️ Editando' : '✏️ Editar'}
              </button>

              <button
                onClick={handleAddPage}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs hover:bg-white/20 transition"
              >
                + Página
              </button>

              <button
                onClick={() => setShowTraceability(!showTraceability)}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs hover:bg-white/20 transition"
              >
                🔗 Rastreabilidade
              </button>

              <button
                onClick={() => setShowFinalCheck(!showFinalCheck)}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs hover:bg-white/20 transition"
              >
                ✅ Conferência
              </button>

              <div className="h-5 w-px bg-white/20" />

              <button
                onClick={handleSave}
                className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs hover:bg-green-500 transition"
              >
                💾 Salvar
              </button>
              <button
                onClick={handleExportHTML}
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs hover:bg-blue-500 transition"
              >
                📥 HTML
              </button>
              <button
                onClick={handleExportPDF}
                className="px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs hover:bg-purple-500 transition"
              >
                📄 PDF
              </button>
            </div>
          </div>
          {savedMsg && (
            <div className="text-green-400 text-xs mt-2 animate-fade-in">{savedMsg}</div>
          )}
        </div>
      </div>

      {/* Page management sidebar on small screens */}
      {editing && (
        <div className="no-print bg-white border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-3">
            <div className="flex flex-wrap gap-2">
              {pages.map((page, i) => (
                <div key={page.id} className="flex items-center gap-1 bg-gray-100 rounded-lg px-3 py-1.5 text-xs">
                  <span className="font-medium text-gray-700">{i + 1}. {page.title}</span>
                  <button
                    onClick={() => dispatch({ type: 'DUPLICATE_PAGE', payload: page.id })}
                    className="text-blue-500 hover:text-blue-700 ml-1"
                    title="Duplicar"
                  >📋</button>
                  {page.type !== 'cover' && (
                    <button
                      onClick={() => dispatch({ type: 'DELETE_PAGE', payload: page.id })}
                      className="text-red-500 hover:text-red-700"
                      title="Excluir"
                    >🗑️</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Traceability panel */}
      {showTraceability && (
        <div className="no-print bg-white border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <h3 className="font-bold text-lg mb-3 text-gray-800">🔗 Tabela de Rastreabilidade</h3>
            <div className="overflow-x-auto max-h-64 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="bg-gray-100 sticky top-0">
                  <tr>
                    <th className="text-left p-2">#</th>
                    <th className="text-left p-2">Conteúdo Original</th>
                    <th className="text-left p-2">Origem</th>
                    <th className="text-left p-2">Destino</th>
                    <th className="text-left p-2">Seção</th>
                    <th className="text-left p-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {traceability.map((item, i) => (
                    <tr key={item.id} className="border-b hover:bg-gray-50">
                      <td className="p-2 text-gray-400">{i + 1}</td>
                      <td className="p-2 max-w-xs truncate">{item.sourceContent}</td>
                      <td className="p-2 text-gray-500">{item.sourceLocation}</td>
                      <td className="p-2">{item.destinationPage}</td>
                      <td className="p-2 text-gray-500">{item.destinationSection}</td>
                      <td className="p-2">
                        <span className={`px-1.5 py-0.5 rounded text-xs ${
                          item.status === 'included' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {item.status === 'included' ? '✅' : '⚠️'} {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Final check panel */}
      {showFinalCheck && (
        <div className="no-print bg-white border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <h3 className="font-bold text-lg mb-3 text-gray-800">✅ Conferência Final</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <Stat label="Total de Páginas" value={finalCheck.totalPages} />
              <Stat label="Total de Aulas" value={finalCheck.totalLessons} />
              <Stat label="Total de Exercícios" value={finalCheck.totalExercises} />
              <Stat label="Total de Imagens" value={finalCheck.totalImages} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 text-sm">
              <CheckItem label="Gabarito" ok={finalCheck.hasAnswerKey} />
              <CheckItem label="Conclusão" ok={finalCheck.hasConclusion} />
              <CheckItem label="Sumário" ok={finalCheck.hasTableOfContents} />
              <CheckItem label="Rodapés" ok={finalCheck.allPagesHaveFooter} />
            </div>
            {finalCheck.suggestions.length > 0 && (
              <div className="bg-yellow-50 p-3 rounded-lg">
                <h4 className="font-medium text-yellow-800 text-sm mb-2">💡 Sugestões</h4>
                <ul className="text-xs text-yellow-700 space-y-1">
                  {finalCheck.suggestions.map((s, i) => <li key={i}>• {s}</li>)}
                </ul>
              </div>
            )}
            <div className={`mt-4 p-3 rounded-lg text-sm font-medium ${
              finalCheck.isReady ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'
            }`}>
              {finalCheck.isReady
                ? '✅ Esta apostila está pronta para exportação.'
                : '⚠️ Esta apostila precisa de revisão nos pontos acima.'}
            </div>
          </div>
        </div>
      )}

      {/* Apostila Content */}
      <div id="apostila-content" className="py-8 px-4" style={{ background: '#e5e7eb' }}>
        <ApostilaRenderer
          pages={pages}
          config={config}
          editable={editing}
          onUpdateBlock={handleUpdateBlock}
        />
      </div>

      {/* Bottom actions - no-print */}
      <div className="no-print bg-gradient-to-r from-[#1a1a2e] to-[#16213e] py-8 text-center">
        <div className="flex flex-wrap justify-center gap-4">
          <button
            onClick={handleSave}
            className="px-6 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-500 transition"
          >
            💾 Salvar Projeto
          </button>
          <button
            onClick={handleExportHTML}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-500 transition"
          >
            📥 Exportar HTML
          </button>
          <button
            onClick={handleExportPDF}
            className="px-6 py-3 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-500 transition"
          >
            📄 Imprimir / PDF
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'home' })}
            className="px-6 py-3 bg-white/10 text-white rounded-xl font-medium hover:bg-white/20 transition"
          >
            🏠 Início
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-gray-50 p-3 rounded-lg text-center">
      <div className="text-2xl font-bold text-gray-800">{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}

function CheckItem({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className={`p-2 rounded-lg flex items-center gap-2 ${ok ? 'bg-green-50' : 'bg-red-50'}`}>
      <span>{ok ? '✅' : '❌'}</span>
      <span className={`text-xs ${ok ? 'text-green-700' : 'text-red-700'}`}>{label}</span>
    </div>
  );
}
