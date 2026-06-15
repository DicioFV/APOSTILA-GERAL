// ========================================
// RELATÓRIO DE COBERTURA + RASTREABILIDADE
// Mostra tudo que foi extraído do arquivo
// ========================================

import { useApp } from '@/context/AppContext';
import { formatFileSize } from '@/utils/fileProcessor';

export default function AnalysisReport() {
  const { state, dispatch } = useApp();
  const { coverageReport, traceability, rawContent } = state;

  if (!coverageReport) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a1a] via-[#1a1a2e] to-[#16213e] text-white flex items-center justify-center">
        <p className="text-gray-400">Nenhum relatório disponível. Envie um arquivo primeiro.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a1a] via-[#1a1a2e] to-[#16213e] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'upload' })}
            className="text-gray-400 hover:text-yellow-400 transition-colors"
          >
            ← Voltar
          </button>
          <h2 className="text-lg font-semibold text-yellow-400" style={{ fontFamily: 'Playfair Display, serif' }}>
            Relatório de Cobertura
          </h2>
          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'config' })}
            className="px-4 py-2 bg-yellow-500 text-black rounded-xl font-medium text-sm hover:bg-yellow-400 transition-colors"
          >
            Configurar Apostila →
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Arquivo', value: coverageReport.fileName, icon: '📁' },
            { label: 'Tipo', value: coverageReport.fileType.toUpperCase(), icon: '📋' },
            { label: 'Tamanho', value: formatFileSize(coverageReport.fileSize), icon: '📦' },
            { label: 'Aproveitamento', value: `${coverageReport.coveragePercentage}%`, icon: '📊' },
          ].map((card) => (
            <div key={card.label} className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-2xl mb-2">{card.icon}</div>
              <div className="text-sm text-gray-400">{card.label}</div>
              <div className="font-semibold text-lg truncate">{card.value}</div>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Páginas', value: coverageReport.totalPages || '—', color: 'text-blue-400' },
            { label: 'Imagens', value: coverageReport.imagesFound, color: 'text-green-400' },
            { label: 'Tabelas', value: coverageReport.tablesFound, color: 'text-purple-400' },
            { label: 'Blocos de Texto', value: coverageReport.textBlocksExtracted, color: 'text-yellow-400' },
            { label: 'Títulos', value: coverageReport.titlesIdentified.length, color: 'text-orange-400' },
          ].map((stat) => (
            <div key={stat.label} className="p-4 rounded-xl bg-white/5 text-center">
              <div className={`text-3xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Titles identified */}
        {coverageReport.titlesIdentified.length > 0 && (
          <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
            <h3 className="text-lg font-semibold text-yellow-400 mb-4">📌 Títulos Identificados</h3>
            <ul className="space-y-2">
              {coverageReport.titlesIdentified.map((title, i) => (
                <li key={i} className="flex items-center gap-3 text-gray-300">
                  <span className="w-8 h-8 rounded-full bg-yellow-500/20 text-yellow-400 flex items-center justify-center text-sm font-medium">
                    {i + 1}
                  </span>
                  {title}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Content blocks preview */}
        <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
          <h3 className="text-lg font-semibold text-yellow-400 mb-4">📝 Conteúdo Extraído ({rawContent.length} blocos)</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {rawContent.map((block) => (
              <div
                key={block.id}
                className="p-3 rounded-xl bg-black/20 border border-white/5 flex items-start gap-3"
              >
                <span className="px-2 py-1 rounded-lg bg-white/10 text-xs text-gray-400 whitespace-nowrap uppercase">
                  {block.type}
                </span>
                <p className="text-sm text-gray-300 line-clamp-2">
                  {block.type === 'list' ? block.items?.join(', ') : block.content}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Quality alerts */}
        {coverageReport.qualityAlerts.length > 0 && (
          <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-6">
            <h3 className="text-lg font-semibold text-red-400 mb-4">⚠️ Alertas de Qualidade</h3>
            <ul className="space-y-2">
              {coverageReport.qualityAlerts.map((alert, i) => (
                <li key={i} className="text-red-300 text-sm">{alert}</li>
              ))}
            </ul>
          </div>
        )}

        {/* TRACEABILITY TABLE */}
        <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
          <h3 className="text-lg font-semibold text-yellow-400 mb-4">🔗 Tabela de Rastreabilidade</h3>
          <p className="text-sm text-gray-400 mb-4">
            Mostra onde cada parte do arquivo original será inserida na apostila final.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-3 text-yellow-400">#</th>
                  <th className="text-left p-3 text-yellow-400">Conteúdo Original</th>
                  <th className="text-left p-3 text-yellow-400">Origem</th>
                  <th className="text-left p-3 text-yellow-400">Destino na Apostila</th>
                  <th className="text-left p-3 text-yellow-400">Seção</th>
                  <th className="text-left p-3 text-yellow-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {traceability.map((item, i) => (
                  <tr key={item.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="p-3 text-gray-500">{i + 1}</td>
                    <td className="p-3 text-gray-300 max-w-xs truncate">{item.sourceContent}</td>
                    <td className="p-3 text-gray-400 text-xs">{item.sourceLocation}</td>
                    <td className="p-3 text-gray-300">{item.destinationPage}</td>
                    <td className="p-3 text-gray-400">{item.destinationSection}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        item.status === 'included' ? 'bg-green-500/20 text-green-400' :
                        item.status === 'reorganized' ? 'bg-blue-500/20 text-blue-400' :
                        item.status === 'observation' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {item.status === 'included' ? '✅ Incluído' :
                         item.status === 'reorganized' ? '🔄 Reorganizado' :
                         item.status === 'observation' ? '📝 Observação' :
                         '⚠️ Ilegível'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {traceability.length === 0 && (
            <p className="text-gray-500 text-center py-8">Nenhum item para rastrear.</p>
          )}
        </div>

        {/* Rule reminder */}
        <div className="rounded-2xl bg-yellow-500/10 border border-yellow-500/30 p-6">
          <h3 className="text-lg font-semibold text-yellow-400 mb-2">📋 Regra de Cobertura</h3>
          <p className="text-sm text-yellow-200/80 italic">
            "Todo conteúdo identificado no arquivo original deve aparecer na apostila final, seja como aula,
            explicação, tabela, exercício, observação, nota de rodapé, anexo, glossário ou material complementar."
          </p>
        </div>

        {/* Action */}
        <div className="flex justify-center">
          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'config' })}
            className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black rounded-2xl font-semibold text-lg hover:shadow-lg hover:shadow-yellow-500/30 transition-all duration-300 hover:-translate-y-1"
          >
            Configurar Apostila →
          </button>
        </div>
      </div>
    </div>
  );
}
