// ========================================
// ÁREA DE UPLOAD
// Aceita arrastar/soltar e colar texto
// ========================================

import { useApp } from '@/context/AppContext';
import {
  detectFileType,
  extractFromTxt,
  extractFromPdf,
  extractFromDocx,
  extractFromImage,
  analyzeContent,
  generateCoverageReport,
  generateTraceability,
  formatFileSize,
} from '@/utils/fileProcessor';
import { useState, useRef, useCallback } from 'react';

export default function UploadArea() {
  const { state, dispatch } = useApp();
  const [dragActive, setDragActive] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [activeTab, setActiveTab] = useState<'upload' | 'paste' | 'empty'>('upload');
  const [analysisLog, setAnalysisLog] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addLog = (msg: string) => {
    setAnalysisLog(prev => [...prev, msg]);
  };

  const processFile = useCallback(async (file: File) => {
    dispatch({ type: 'SET_UPLOAD_STATE', payload: { file, progress: 0, status: 'uploading' } });
    setAnalysisLog([]);

    const fileType = detectFileType(file);
    addLog(`📁 Arquivo detectado: ${file.name}`);
    addLog(`📋 Tipo: ${fileType.toUpperCase()}`);
    addLog(`📦 Tamanho: ${formatFileSize(file.size)}`);

    dispatch({ type: 'SET_UPLOAD_STATE', payload: { status: 'analyzing', progress: 10 } });
    addLog('🔍 Iniciando análise...');

    let rawText = '';
    let pageCount: number | undefined;

    try {
      switch (fileType) {
        case 'txt':
          addLog('📖 Extraindo texto do arquivo TXT...');
          rawText = await extractFromTxt(file);
          dispatch({ type: 'SET_UPLOAD_STATE', payload: { progress: 50 } });
          break;

        case 'pdf':
          addLog('📄 Extraindo texto do PDF...');
          const pdfResult = await extractFromPdf(file, (p) => {
            dispatch({ type: 'SET_UPLOAD_STATE', payload: { progress: 10 + p * 0.4 } });
          });
          rawText = pdfResult.text;
          pageCount = pdfResult.pageCount;
          addLog(`📄 ${pdfResult.pageCount} páginas encontradas`);
          break;

        case 'docx':
          addLog('📝 Extraindo texto do DOCX...');
          rawText = await extractFromDocx(file);
          dispatch({ type: 'SET_UPLOAD_STATE', payload: { progress: 50 } });
          break;

        case 'image':
          addLog('🖼️ Imagem detectada. Iniciando OCR...');
          addLog('⏳ Isso pode levar alguns segundos...');
          const ocrResult = await extractFromImage(file, (p) => {
            dispatch({ type: 'SET_UPLOAD_STATE', payload: { progress: 10 + p * 0.4 } });
            if (p % 25 === 0) addLog(`🔄 OCR: ${p}% concluído`);
          });
          rawText = ocrResult.text;
          addLog(`✅ OCR concluído. Confiança: ${Math.round(ocrResult.confidence)}%`);
          if (ocrResult.confidence < 60) {
            addLog('⚠️ ALERTA: Baixa confiança no OCR. O texto pode conter erros.');
          }
          break;
      }

      if (!rawText.trim()) {
        addLog('⚠️ Nenhum texto foi extraído do arquivo.');
        dispatch({ type: 'SET_UPLOAD_STATE', payload: { status: 'error', error: 'Nenhum texto extraído' } });
        return;
      }

      dispatch({ type: 'SET_UPLOAD_STATE', payload: { status: 'extracting', progress: 60 } });
      addLog('🧠 Analisando conteúdo extraído...');
      addLog('📊 Identificando títulos, subtítulos e tópicos...');

      const blocks = analyzeContent(rawText, file.name);
      addLog(`✅ ${blocks.length} blocos de conteúdo identificados`);

      const titles = blocks.filter(b => b.type === 'title');
      const subtitles = blocks.filter(b => b.type === 'subtitle');
      const lists = blocks.filter(b => b.type === 'list');
      const paragraphs = blocks.filter(b => b.type === 'paragraph');

      addLog(`📌 ${titles.length} títulos encontrados`);
      addLog(`📌 ${subtitles.length} subtítulos encontrados`);
      addLog(`📌 ${lists.length} listas encontradas`);
      addLog(`📌 ${paragraphs.length} parágrafos encontrados`);

      dispatch({ type: 'SET_UPLOAD_STATE', payload: { status: 'structuring', progress: 80 } });
      addLog('📐 Criando estrutura da apostila...');

      const report = generateCoverageReport(file.name, fileType, file.size, blocks, pageCount);
      const pageNames = titles.map(t => t.content);
      const traceability = generateTraceability(blocks, pageNames);

      dispatch({ type: 'SET_RAW_CONTENT', payload: blocks });
      dispatch({ type: 'SET_COVERAGE_REPORT', payload: report });
      dispatch({ type: 'SET_TRACEABILITY', payload: traceability });
      dispatch({ type: 'SET_UPLOAD_STATE', payload: { status: 'complete', progress: 100 } });

      addLog('✅ Análise concluída com sucesso!');
      addLog(`📊 Aproveitamento estimado: ${report.coveragePercentage}%`);

    } catch (err: any) {
      addLog(`❌ Erro: ${err.message}`);
      dispatch({ type: 'SET_UPLOAD_STATE', payload: { status: 'error', error: err.message } });
    }
  }, [dispatch]);

  const processText = useCallback(async () => {
    if (!pastedText.trim()) return;
    
    dispatch({ type: 'SET_UPLOAD_STATE', payload: { progress: 30, status: 'analyzing' } });
    setAnalysisLog([]);
    addLog('📋 Texto colado recebido');
    addLog(`📦 Tamanho: ${pastedText.length} caracteres`);
    addLog('🧠 Analisando conteúdo...');

    const blocks = analyzeContent(pastedText, 'Texto colado');
    addLog(`✅ ${blocks.length} blocos de conteúdo identificados`);

    const report = generateCoverageReport('Texto colado', 'text', pastedText.length, blocks);
    const pageNames = blocks.filter(b => b.type === 'title').map(t => t.content);
    const traceability = generateTraceability(blocks, pageNames);

    dispatch({ type: 'SET_RAW_CONTENT', payload: blocks });
    dispatch({ type: 'SET_COVERAGE_REPORT', payload: report });
    dispatch({ type: 'SET_TRACEABILITY', payload: traceability });
    dispatch({ type: 'SET_UPLOAD_STATE', payload: { status: 'complete', progress: 100 } });

    addLog('✅ Análise concluída!');
  }, [pastedText, dispatch]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const statusLabels: Record<string, string> = {
    idle: '⏸️ Aguardando arquivo',
    uploading: '📤 Enviando arquivo...',
    analyzing: '🔍 Analisando conteúdo...',
    extracting: '📊 Extraindo dados...',
    structuring: '📐 Estruturando apostila...',
    complete: '✅ Análise concluída!',
    error: '❌ Erro na análise',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a1a] via-[#1a1a2e] to-[#16213e] text-white">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'home' })}
            className="flex items-center gap-2 text-gray-400 hover:text-yellow-400 transition-colors"
          >
            ← Voltar
          </button>
          <h2 className="text-lg font-semibold text-yellow-400" style={{ fontFamily: 'Playfair Display, serif' }}>
            Enviar Conteúdo
          </h2>
          <div className="w-20" />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-2 mb-8">
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'upload'
                ? 'bg-yellow-500 text-black'
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            📤 Enviar Arquivo
          </button>
          <button
            onClick={() => setActiveTab('paste')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'paste'
                ? 'bg-yellow-500 text-black'
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            📋 Colar Texto
          </button>
          <button
            onClick={() => setActiveTab('empty')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'empty'
                ? 'bg-yellow-500 text-black'
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            📝 Apostila do Zero
          </button>
        </div>

        {activeTab === 'upload' ? (
          <>
            {/* Drop zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`drop-zone ${dragActive ? 'active' : ''} rounded-2xl p-12 text-center cursor-pointer bg-white/5 hover:bg-white/8 transition-all duration-300`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.docx,.jpg,.jpeg,.png"
                onChange={handleFileInput}
                className="hidden"
              />
              <div className="text-6xl mb-4 animate-float">📁</div>
              <h3 className="text-xl font-semibold mb-2">Arraste e solte seu arquivo aqui</h3>
              <p className="text-gray-400 mb-4">ou clique para selecionar</p>
              <div className="flex flex-wrap justify-center gap-2">
                {['PDF', 'TXT', 'DOCX', 'JPG', 'PNG'].map(ext => (
                  <span key={ext} className="px-3 py-1 rounded-full bg-white/10 text-xs text-gray-300">
                    .{ext.toLowerCase()}
                  </span>
                ))}
              </div>
            </div>

            {/* File info */}
            {state.uploadState.file && (
              <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{state.uploadState.file.name}</p>
                    <p className="text-sm text-gray-400">{formatFileSize(state.uploadState.file.size)}</p>
                  </div>
                  <span className="text-sm text-yellow-400">
                    {statusLabels[state.uploadState.status]}
                  </span>
                </div>
                {/* Progress bar */}
                {state.uploadState.status !== 'idle' && state.uploadState.status !== 'complete' && (
                  <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full transition-all duration-300"
                      style={{ width: `${state.uploadState.progress}%` }}
                    />
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            {/* Text paste area */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Cole aqui o conteúdo da sua aula, roteiro, texto ou material...&#10;&#10;O sistema vai analisar e transformar em uma apostila profissional."
                className="w-full h-64 bg-transparent text-white placeholder-gray-500 resize-none focus:outline-none text-base leading-relaxed"
              />
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
                <span className="text-sm text-gray-400">{pastedText.length} caracteres</span>
                <button
                  onClick={processText}
                  disabled={!pastedText.trim()}
                  className="px-6 py-2 bg-yellow-500 text-black rounded-xl font-medium hover:bg-yellow-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  Analisar Conteúdo
                </button>
              </div>
            </div>
          </>
        )}

        {activeTab === 'empty' && (
          <>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-8 text-center">
              <div className="text-5xl mb-4">📝</div>
              <h3 className="text-xl font-semibold mb-3">Criar Apostila do Zero</h3>
              <p className="text-gray-400 mb-6 max-w-md mx-auto">
                Pule a etapa de upload e vá direto para a configuração.
                Você poderá adicionar conteúdo manualmente no editor.
              </p>
              <button
                onClick={() => {
                  dispatch({ type: 'SET_RAW_CONTENT', payload: [
                    { id: '1', type: 'title', content: 'Seu Conteúdo Aqui', order: 0 },
                    { id: '2', type: 'paragraph', content: 'Substitua este texto pelo conteúdo da sua aula.', order: 1 },
                  ]});
                  dispatch({ type: 'SET_STEP', payload: 'config' });
                }}
                className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black rounded-2xl font-semibold text-lg hover:shadow-lg hover:shadow-yellow-500/30 transition-all duration-300 hover:-translate-y-1"
              >
                Configurar Apostila →
              </button>
            </div>
          </>
        )}

        {/* Analysis log */}
        {analysisLog.length > 0 && (
          <div className="mt-8 rounded-2xl bg-black/30 border border-white/10 p-6">
            <h3 className="text-lg font-semibold mb-4 text-yellow-400">📊 Log da Análise</h3>
            <div className="space-y-1 font-mono text-sm max-h-60 overflow-y-auto">
              {analysisLog.map((log, i) => (
                <div key={i} className="text-gray-300 animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Continue button */}
        {state.uploadState.status === 'complete' && (
          <div className="mt-8 flex justify-center animate-fade-in-up">
            <button
              onClick={() => dispatch({ type: 'SET_STEP', payload: 'analysis' })}
              className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black rounded-2xl font-semibold text-lg hover:shadow-lg hover:shadow-yellow-500/30 transition-all duration-300 hover:-translate-y-1"
            >
              Ver Relatório de Cobertura →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
