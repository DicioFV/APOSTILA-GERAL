// ========================================
// RELATÓRIO DE COBERTURA + EDIÇÃO DE CONTEÚDO
// Permite editar blocos antes de gerar apostila
// ========================================

import { useApp } from '@/context/AppContext';
import { formatFileSize, generateId } from '@/utils/fileProcessor';
import { useState } from 'react';
import type { ContentBlock } from '@/types';

type BlockType = ContentBlock['type'];

const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  title: '📌 Título',
  subtitle: '📎 Subtítulo',
  paragraph: '📄 Parágrafo',
  list: '📋 Lista',
  table: '📊 Tabela',
  image: '🖼️ Imagem',
  exercise: '✏️ Exercício',
  note: '📝 Nota',
  tip: '💡 Dica',
  chord: '🎸 Acorde/Cifra',
  scale: '🎵 Escala',
  bible_verse: '✝️ Versículo',
  highlight: '⭐ Destaque',
};

const BLOCK_TYPES: BlockType[] = ['title', 'subtitle', 'paragraph', 'list', 'exercise', 'tip', 'note', 'highlight', 'chord', 'bible_verse'];

export default function AnalysisReport() {
  const { state, dispatch } = useApp();
  const { coverageReport, rawContent } = state;
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBlockType, setNewBlockType] = useState<BlockType>('paragraph');
  const [newBlockContent, setNewBlockContent] = useState('');
  const [newBlockPosition, setNewBlockPosition] = useState<'start' | 'end' | number>('end');
  const [filterType, setFilterType] = useState<BlockType | 'all'>('all');

  // Limite de páginas baseado no conteúdo original
  const originalTitles = rawContent.filter(b => b.type === 'title');
  const maxAllowedPages = Math.max(10, originalTitles.length * 2 + 10);

  if (!coverageReport) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0a1a] via-[#1a1a2e] to-[#16213e] text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">Nenhum relatório disponível. Envie um arquivo primeiro.</p>
          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'upload' })}
            className="px-6 py-3 bg-yellow-500 text-black rounded-xl font-medium"
          >
            Enviar Arquivo
          </button>
        </div>
      </div>
    );
  }

  // Funções de edição
  const updateBlock = (blockId: string, updates: Partial<ContentBlock>) => {
    const updatedContent = rawContent.map(block =>
      block.id === blockId ? { ...block, ...updates } : block
    );
    dispatch({ type: 'SET_RAW_CONTENT', payload: updatedContent });
  };

  const deleteBlock = (blockId: string) => {
    if (!confirm('Tem certeza que deseja excluir este bloco?')) return;
    const updatedContent = rawContent.filter(block => block.id !== blockId);
    dispatch({ type: 'SET_RAW_CONTENT', payload: updatedContent });
  };

  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    const index = rawContent.findIndex(b => b.id === blockId);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === rawContent.length - 1) return;

    const newContent = [...rawContent];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newContent[index], newContent[swapIndex]] = [newContent[swapIndex], newContent[index]];
    
    // Atualizar ordem
    newContent.forEach((block, i) => block.order = i);
    dispatch({ type: 'SET_RAW_CONTENT', payload: newContent });
  };

  const addBlock = () => {
    if (!newBlockContent.trim()) return;

    const newBlock: ContentBlock = {
      id: generateId(),
      type: newBlockType,
      content: newBlockContent,
      items: newBlockType === 'list' ? newBlockContent.split('\n').filter(l => l.trim()) : undefined,
      order: 0,
      sourceFile: 'Adicionado manualmente',
    };

    let updatedContent: ContentBlock[];
    if (newBlockPosition === 'start') {
      updatedContent = [newBlock, ...rawContent];
    } else if (newBlockPosition === 'end') {
      updatedContent = [...rawContent, newBlock];
    } else {
      updatedContent = [
        ...rawContent.slice(0, newBlockPosition + 1),
        newBlock,
        ...rawContent.slice(newBlockPosition + 1),
      ];
    }

    // Reordenar
    updatedContent.forEach((block, i) => block.order = i);
    dispatch({ type: 'SET_RAW_CONTENT', payload: updatedContent });

    setNewBlockContent('');
    setShowAddModal(false);
  };

  const changeBlockType = (blockId: string, newType: BlockType) => {
    updateBlock(blockId, { type: newType });
  };

  const duplicateBlock = (blockId: string) => {
    const block = rawContent.find(b => b.id === blockId);
    if (!block) return;

    const index = rawContent.findIndex(b => b.id === blockId);
    const newBlock: ContentBlock = {
      ...block,
      id: generateId(),
      content: block.content + ' (cópia)',
      sourceFile: 'Duplicado',
    };

    const updatedContent = [
      ...rawContent.slice(0, index + 1),
      newBlock,
      ...rawContent.slice(index + 1),
    ];
    updatedContent.forEach((b, i) => b.order = i);
    dispatch({ type: 'SET_RAW_CONTENT', payload: updatedContent });
  };

  // Filtrar blocos
  const filteredContent = filterType === 'all' 
    ? rawContent 
    : rawContent.filter(b => b.type === filterType);

  // Contadores por tipo
  const countByType = rawContent.reduce((acc, block) => {
    acc[block.type] = (acc[block.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Aviso se muitos títulos novos foram adicionados
  const currentTitles = rawContent.filter(b => b.type === 'title');
  const newTitlesCount = currentTitles.filter(t => t.sourceFile === 'Adicionado manualmente').length;
  const showTitleWarning = newTitlesCount > originalTitles.length;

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
            Relatório e Edição de Conteúdo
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
            { label: 'Blocos', value: rawContent.length, icon: '📊' },
          ].map((card) => (
            <div key={card.label} className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-2xl mb-2">{card.icon}</div>
              <div className="text-sm text-gray-400">{card.label}</div>
              <div className="font-semibold text-lg truncate">{card.value}</div>
            </div>
          ))}
        </div>

        {/* Warnings */}
        {showTitleWarning && (
          <div className="rounded-xl bg-orange-500/10 border border-orange-500/30 p-4 flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <h4 className="font-semibold text-orange-400">Atenção: Muitos títulos novos</h4>
              <p className="text-sm text-orange-300/80">
                Você adicionou {newTitlesCount} títulos manuais. O arquivo original tinha apenas {originalTitles.length} títulos.
                Títulos extras não aparecerão no índice da apostila original.
              </p>
            </div>
          </div>
        )}

        {rawContent.length > maxAllowedPages && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4 flex items-start gap-3">
            <span className="text-2xl">🚫</span>
            <div>
              <h4 className="font-semibold text-red-400">Limite de páginas excedido</h4>
              <p className="text-sm text-red-300/80">
                Você tem {rawContent.length} blocos, mas o limite recomendado é {maxAllowedPages} 
                (baseado no tamanho do arquivo original). Remova alguns blocos antes de continuar.
              </p>
            </div>
          </div>
        )}

        {/* Stats by type */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {Object.entries(countByType).map(([type, count]) => (
            <div 
              key={type} 
              className={`p-3 rounded-xl text-center cursor-pointer transition-all ${
                filterType === type ? 'bg-yellow-500/20 border-yellow-500/50' : 'bg-white/5 border-white/10'
              } border`}
              onClick={() => setFilterType(filterType === type ? 'all' : type as BlockType)}
            >
              <div className="text-lg font-bold text-yellow-400">{count}</div>
              <div className="text-[10px] text-gray-400 truncate">{BLOCK_TYPE_LABELS[type as BlockType] || type}</div>
            </div>
          ))}
        </div>

        {/* Filter and Add buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Filtrar:</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as BlockType | 'all')}
              className="px-3 py-2 rounded-lg bg-white/10 border border-white/10 text-white text-sm focus:outline-none"
            >
              <option value="all">Todos ({rawContent.length})</option>
              {BLOCK_TYPES.map(type => (
                <option key={type} value={type}>
                  {BLOCK_TYPE_LABELS[type]} ({countByType[type] || 0})
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-xl font-medium text-sm hover:bg-green-500 transition-colors flex items-center gap-2"
          >
            ➕ Adicionar Bloco
          </button>
        </div>

        {/* Content blocks editor */}
        <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
          <div className="p-4 border-b border-white/10 bg-black/20">
            <h3 className="text-lg font-semibold text-yellow-400">📝 Conteúdo Extraído — Edição</h3>
            <p className="text-xs text-gray-400 mt-1">
              Clique em qualquer bloco para editar. Use os botões para mover, duplicar ou excluir.
            </p>
          </div>
          
          <div className="divide-y divide-white/5 max-h-[600px] overflow-y-auto">
            {filteredContent.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                Nenhum bloco encontrado com este filtro.
              </div>
            ) : (
              filteredContent.map((block, index) => (
                <BlockEditor
                  key={block.id}
                  block={block}
                  index={index}
                  isEditing={editingBlockId === block.id}
                  onStartEdit={() => setEditingBlockId(block.id)}
                  onEndEdit={() => setEditingBlockId(null)}
                  onUpdate={(updates) => updateBlock(block.id, updates)}
                  onDelete={() => deleteBlock(block.id)}
                  onMoveUp={() => moveBlock(block.id, 'up')}
                  onMoveDown={() => moveBlock(block.id, 'down')}
                  onDuplicate={() => duplicateBlock(block.id)}
                  onChangeType={(type) => changeBlockType(block.id, type)}
                  isFirst={index === 0}
                  isLast={index === filteredContent.length - 1}
                  isManuallyAdded={block.sourceFile === 'Adicionado manualmente' || block.sourceFile === 'Duplicado'}
                />
              ))
            )}
          </div>
        </div>

        {/* Quick titles edit */}
        <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
          <h3 className="text-lg font-semibold text-yellow-400 mb-4">📌 Títulos Identificados (Índice)</h3>
          <p className="text-xs text-gray-400 mb-4">
            Estes títulos aparecerão no sumário da apostila. Edite-os aqui ou mude o tipo de outros blocos para "Título".
          </p>
          <div className="space-y-2">
            {rawContent.filter(b => b.type === 'title').map((block, i) => (
              <div 
                key={block.id}
                className={`flex items-center gap-3 p-3 rounded-lg ${
                  block.sourceFile === 'Adicionado manualmente' 
                    ? 'bg-orange-500/10 border border-orange-500/20' 
                    : 'bg-black/20'
                }`}
              >
                <span className="w-8 h-8 rounded-full bg-yellow-500/20 text-yellow-400 flex items-center justify-center text-sm font-bold">
                  {i + 1}
                </span>
                <input
                  type="text"
                  value={block.content}
                  onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                  className="flex-1 bg-transparent border-b border-transparent hover:border-white/20 focus:border-yellow-500 focus:outline-none px-2 py-1 text-white"
                />
                {block.sourceFile === 'Adicionado manualmente' && (
                  <span className="text-[10px] px-2 py-1 rounded bg-orange-500/20 text-orange-400">NOVO</span>
                )}
                <button
                  onClick={() => deleteBlock(block.id)}
                  className="text-red-400 hover:text-red-300 p-1"
                  title="Excluir título"
                >
                  🗑️
                </button>
              </div>
            ))}
            {rawContent.filter(b => b.type === 'title').length === 0 && (
              <p className="text-gray-500 text-center py-4">Nenhum título identificado. Adicione títulos ou mude o tipo de blocos existentes.</p>
            )}
          </div>
        </div>

        {/* Info box */}
        <div className="rounded-2xl bg-blue-500/10 border border-blue-500/30 p-6">
          <h3 className="text-lg font-semibold text-blue-400 mb-2">💡 Dicas de Edição</h3>
          <ul className="text-sm text-blue-300/80 space-y-1">
            <li>• <strong>Títulos</strong> definem as seções da apostila e aparecem no sumário.</li>
            <li>• <strong>Subtítulos</strong> organizam o conteúdo dentro de cada seção.</li>
            <li>• Altere o <strong>tipo</strong> de um bloco clicando no seletor de tipo.</li>
            <li>• Use <strong>↑ ↓</strong> para reorganizar a ordem dos blocos.</li>
            <li>• Blocos <span className="text-orange-400">marcados como NOVO</span> foram adicionados manualmente.</li>
            <li>• O limite de blocos é {maxAllowedPages} (2× títulos originais + 10).</li>
          </ul>
        </div>

        {/* Action */}
        <div className="flex justify-center gap-4">
          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'upload' })}
            className="px-6 py-3 bg-white/10 text-white rounded-xl font-medium hover:bg-white/20 transition"
          >
            ← Reenviar Arquivo
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_STEP', payload: 'config' })}
            disabled={rawContent.length > maxAllowedPages}
            className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black rounded-2xl font-semibold text-lg hover:shadow-lg hover:shadow-yellow-500/30 transition-all duration-300 hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Configurar Apostila →
          </button>
        </div>
      </div>

      {/* Add Block Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1a2e] border border-white/10 rounded-2xl p-6 w-full max-w-lg">
            <h3 className="text-xl font-semibold text-yellow-400 mb-4">➕ Adicionar Novo Bloco</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Tipo do bloco:</label>
                <select
                  value={newBlockType}
                  onChange={(e) => setNewBlockType(e.target.value as BlockType)}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-yellow-500"
                >
                  {BLOCK_TYPES.map(type => (
                    <option key={type} value={type}>{BLOCK_TYPE_LABELS[type]}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Posição:</label>
                <select
                  value={newBlockPosition.toString()}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewBlockPosition(val === 'start' ? 'start' : val === 'end' ? 'end' : parseInt(val));
                  }}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-yellow-500"
                >
                  <option value="start">No início</option>
                  <option value="end">No final</option>
                  {rawContent.slice(0, 20).map((block, i) => (
                    <option key={block.id} value={i}>
                      Após: {block.content.substring(0, 40)}...
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  Conteúdo {newBlockType === 'list' && '(uma linha por item)'}:
                </label>
                <textarea
                  value={newBlockContent}
                  onChange={(e) => setNewBlockContent(e.target.value)}
                  rows={newBlockType === 'list' ? 5 : 3}
                  placeholder={newBlockType === 'list' ? 'Item 1\nItem 2\nItem 3' : 'Digite o conteúdo aqui...'}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 resize-none"
                />
              </div>

              {newBlockType === 'title' && (
                <div className="rounded-lg bg-orange-500/10 border border-orange-500/30 p-3">
                  <p className="text-xs text-orange-300">
                    ⚠️ Títulos adicionados manualmente serão marcados e podem não aparecer no índice original da apostila.
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => { setShowAddModal(false); setNewBlockContent(''); }}
                className="px-4 py-2 bg-white/10 text-white rounded-xl hover:bg-white/20 transition"
              >
                Cancelar
              </button>
              <button
                onClick={addBlock}
                disabled={!newBlockContent.trim()}
                className="px-6 py-2 bg-green-600 text-white rounded-xl font-medium hover:bg-green-500 transition disabled:opacity-50"
              >
                Adicionar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Componente de edição individual de bloco */
function BlockEditor({
  block,
  index,
  isEditing,
  onStartEdit,
  onEndEdit,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onChangeType,
  isFirst,
  isLast,
  isManuallyAdded,
}: {
  block: ContentBlock;
  index: number;
  isEditing: boolean;
  onStartEdit: () => void;
  onEndEdit: () => void;
  onUpdate: (updates: Partial<ContentBlock>) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onChangeType: (type: BlockType) => void;
  isFirst: boolean;
  isLast: boolean;
  isManuallyAdded: boolean;
}) {
  const [localContent, setLocalContent] = useState(block.content);
  const [localItems, setLocalItems] = useState(block.items?.join('\n') || '');

  const handleSave = () => {
    if (block.type === 'list') {
      onUpdate({ items: localItems.split('\n').filter(l => l.trim()) });
    } else {
      onUpdate({ content: localContent });
    }
    onEndEdit();
  };

  return (
    <div className={`p-4 hover:bg-white/5 transition-colors ${isManuallyAdded ? 'bg-orange-500/5' : ''}`}>
      <div className="flex items-start gap-3">
        {/* Order number */}
        <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-xs text-gray-400 font-mono flex-shrink-0">
          {index + 1}
        </span>

        {/* Type selector */}
        <select
          value={block.type}
          onChange={(e) => onChangeType(e.target.value as BlockType)}
          className="px-2 py-1 rounded-lg bg-white/10 text-xs text-yellow-400 border-none focus:outline-none focus:ring-1 focus:ring-yellow-500 cursor-pointer"
        >
          {BLOCK_TYPES.map(type => (
            <option key={type} value={type} className="bg-gray-900">
              {BLOCK_TYPE_LABELS[type]}
            </option>
          ))}
        </select>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="space-y-2">
              {block.type === 'list' ? (
                <textarea
                  value={localItems}
                  onChange={(e) => setLocalItems(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 rounded-lg bg-white/10 text-white text-sm border border-yellow-500/50 focus:outline-none resize-none"
                  placeholder="Uma linha por item"
                  autoFocus
                />
              ) : (
                <textarea
                  value={localContent}
                  onChange={(e) => setLocalContent(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg bg-white/10 text-white text-sm border border-yellow-500/50 focus:outline-none resize-none"
                  autoFocus
                />
              )}
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  className="px-3 py-1 bg-green-600 text-white text-xs rounded-lg hover:bg-green-500"
                >
                  ✓ Salvar
                </button>
                <button
                  onClick={() => { 
                    setLocalContent(block.content); 
                    setLocalItems(block.items?.join('\n') || '');
                    onEndEdit(); 
                  }}
                  className="px-3 py-1 bg-white/10 text-white text-xs rounded-lg hover:bg-white/20"
                >
                  ✕ Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div 
              onClick={onStartEdit}
              className="cursor-pointer hover:bg-white/5 rounded-lg p-2 -m-2 transition-colors"
            >
              {block.type === 'list' ? (
                <ul className="text-sm text-gray-300 space-y-1">
                  {block.items?.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-yellow-500">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={`text-sm line-clamp-3 ${
                  block.type === 'title' ? 'font-bold text-white' :
                  block.type === 'subtitle' ? 'font-semibold text-yellow-300' :
                  'text-gray-300'
                }`}>
                  {block.content}
                </p>
              )}
            </div>
          )}
          
          {/* Source info */}
          <div className="mt-1 flex items-center gap-2">
            <span className="text-[10px] text-gray-500">
              {block.sourceFile || 'Fonte desconhecida'}
            </span>
            {isManuallyAdded && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400">
                MANUAL
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={onMoveUp}
            disabled={isFirst}
            className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
            title="Mover para cima"
          >
            ↑
          </button>
          <button
            onClick={onMoveDown}
            disabled={isLast}
            className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
            title="Mover para baixo"
          >
            ↓
          </button>
          <button
            onClick={onDuplicate}
            className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-blue-400"
            title="Duplicar"
          >
            📋
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-400"
            title="Excluir"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
}
