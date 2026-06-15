// ========================================
// RENDERIZADOR DA APOSTILA
// Exibe as páginas em formato A4 premium
// ========================================

import { ApostilaPage, ContentBlock, ApostilaConfig } from '@/types';
import { ThemeColors, THEMES } from '@/config/themes';
import ChordDiagram from './music/ChordDiagram';
import PianoKeyboard from './music/PianoKeyboard';

interface Props {
  pages: ApostilaPage[];
  config: ApostilaConfig;
  editable?: boolean;
  onUpdateBlock?: (pageId: string, blockId: string, content: string) => void;
}

export default function ApostilaRenderer({ pages, config, editable = false, onUpdateBlock }: Props) {
  const theme = THEMES[config.visualTheme];
  const isGospel = ['harpa_crista', 'devocional', 'curso_gospel'].includes(config.courseType);
  const isMusic = ['violao', 'teclado', 'piano', 'canto', 'teoria_musical'].includes(config.courseType);

  return (
    <div className="space-y-8">
      {pages.map((page, pageIndex) => (
        <div key={page.id} className="apostila-page" style={{ fontFamily: theme.fontBody }}>
          {page.type === 'cover' ? (
            <CoverPage page={page} config={config} theme={theme} isGospel={isGospel} />
          ) : (
            <ContentPage
              page={page}
              pageIndex={pageIndex}
              config={config}
              theme={theme}
              editable={editable}
              onUpdateBlock={onUpdateBlock}
              isGospel={isGospel}
              isMusic={isMusic}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/** Página de capa premium */
function CoverPage({ page, config, theme, isGospel }: {
  page: ApostilaPage;
  config: ApostilaConfig;
  theme: ThemeColors;
  isGospel: boolean;
}) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center text-center"
      style={{ background: theme.coverBg, color: theme.coverText }}
    >
      {/* Top accent bar */}
      <div className="absolute top-0 left-0 right-0 h-2" style={{ background: theme.coverAccent }} />
      <div className="absolute bottom-0 left-0 right-0 h-2" style={{ background: theme.coverAccent }} />

      {/* Decorative corner elements */}
      <div className="absolute top-6 left-6 w-20 h-20 border-t-2 border-l-2 rounded-tl-lg opacity-30" style={{ borderColor: theme.coverAccent }} />
      <div className="absolute top-6 right-6 w-20 h-20 border-t-2 border-r-2 rounded-tr-lg opacity-30" style={{ borderColor: theme.coverAccent }} />
      <div className="absolute bottom-6 left-6 w-20 h-20 border-b-2 border-l-2 rounded-bl-lg opacity-30" style={{ borderColor: theme.coverAccent }} />
      <div className="absolute bottom-6 right-6 w-20 h-20 border-b-2 border-r-2 rounded-br-lg opacity-30" style={{ borderColor: theme.coverAccent }} />

      {/* Inner border */}
      <div className="absolute top-10 left-10 right-10 bottom-10 border opacity-15 rounded-lg" style={{ borderColor: theme.coverAccent }} />

      <div className="relative z-10 px-12">
        {/* Brand */}
        {config.brandName && (
          <div className="text-xs tracking-[0.4em] uppercase mb-12 opacity-70 font-medium" style={{ color: theme.coverAccent }}>
            {config.brandName}
          </div>
        )}

        {/* Icon */}
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border-2 text-4xl" style={{ borderColor: theme.coverAccent + '60' }}>
            {isGospel ? '✝️' :
             config.courseType === 'violao' ? '🎸' :
             config.courseType === 'teclado' || config.courseType === 'piano' ? '🎹' :
             config.courseType === 'canto' ? '🎤' :
             config.courseType === 'teoria_musical' ? '🎵' : '📚'}
          </div>
        </div>

        {/* Decorative line */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="w-16 h-px" style={{ background: theme.coverAccent + '50' }} />
          <div className="w-2 h-2 rotate-45" style={{ background: theme.coverAccent }} />
          <div className="w-16 h-px" style={{ background: theme.coverAccent + '50' }} />
        </div>

        {/* Title */}
        <h1
          className="text-4xl md:text-5xl font-bold mb-6 leading-tight"
          style={{ fontFamily: theme.fontTitle }}
        >
          {page.blocks[0]?.content || config.courseName}
        </h1>

        {/* Accent divider */}
        <div className="w-32 h-1 mx-auto mb-6 rounded-full" style={{ background: theme.coverAccent }} />

        {/* Subtitle */}
        <h2 className="text-xl md:text-2xl mb-10 opacity-85 font-light" style={{ fontFamily: theme.fontTitle }}>
          {page.blocks[1]?.content || `Módulo ${config.moduleNumber}`}
        </h2>

        {/* Decorative line */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="w-16 h-px" style={{ background: theme.coverAccent + '50' }} />
          <div className="w-2 h-2 rotate-45" style={{ background: theme.coverAccent }} />
          <div className="w-16 h-px" style={{ background: theme.coverAccent + '50' }} />
        </div>

        {/* Professor */}
        {config.professorName && (
          <p className="text-base opacity-75 mb-2">
            {config.professorName}
          </p>
        )}

        {/* Level badge */}
        <div className="mt-6 inline-flex px-4 py-1.5 rounded-full border text-xs tracking-wider uppercase opacity-60" style={{ borderColor: theme.coverAccent + '40', color: theme.coverAccent }}>
          Nível {config.studentLevel}
        </div>

        {/* Gospel footer */}
        {isGospel && (
          <div className="mt-10 text-sm opacity-40 italic">
            🕊️ Para a glória de Deus
          </div>
        )}
      </div>
    </div>
  );
}

/** Páginas de conteúdo */
function ContentPage({ page, pageIndex, config, theme, editable, onUpdateBlock, isGospel, isMusic }: {
  page: ApostilaPage;
  pageIndex: number;
  config: ApostilaConfig;
  theme: ThemeColors;
  editable: boolean;
  onUpdateBlock?: (pageId: string, blockId: string, content: string) => void;
  isGospel: boolean;
  isMusic: boolean;
}) {
  return (
    <div className="relative h-full flex flex-col" style={{ color: theme.text }}>
      {/* Header */}
      <div
        className="flex items-center justify-between pb-3 mb-6"
        style={{ borderBottom: `2px solid ${theme.primary}` }}
      >
        <span className="text-[10px] tracking-[0.15em] uppercase font-medium" style={{ color: theme.textLight }}>
          {config.courseName} • Módulo {config.moduleNumber}
        </span>
        <span className="text-[10px] font-medium" style={{ color: theme.primary }}>
          {config.brandName || 'Apostila IA Premium'}
        </span>
      </div>

      {/* Page type badge */}
      {page.type !== 'content' && (
        <div className="mb-4">
          <span
            className="inline-block px-3 py-1 rounded-full text-[10px] tracking-wider uppercase font-semibold"
            style={{
              background: theme.primary + '15',
              color: theme.primary,
            }}
          >
            {getPageTypeLabel(page.type)}
          </span>
        </div>
      )}

      {/* Content */}
      <div className="flex-1">
        {page.blocks.map((block) => (
          <BlockRenderer
            key={block.id}
            block={block}
            theme={theme}
            editable={editable}
            pageId={page.id}
            onUpdate={onUpdateBlock}
            isGospel={isGospel}
          />
        ))}

        {/* Special music components */}
        {isMusic && page.type === 'content' && (
          <MusicComponents courseType={config.courseType} theme={theme} />
        )}
      </div>

      {/* Footer */}
      <div
        className="flex items-center justify-between pt-3 mt-auto"
        style={{ borderTop: `1px solid ${theme.primary}30` }}
      >
        <span className="text-[10px]" style={{ color: theme.textLight }}>
          {isGospel ? '🕊️ ' : ''}{config.professorName || config.brandName || 'Apostila IA Premium'}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-[10px]" style={{ color: theme.textLight }}>
            {config.moduleName}
          </span>
          <span
            className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[10px] font-bold"
            style={{ background: theme.primary + '15', color: theme.primary }}
          >
            {pageIndex}
          </span>
        </div>
      </div>
    </div>
  );
}

function getPageTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    welcome: 'Boas-Vindas',
    how_to_use: 'Orientações',
    table_of_contents: 'Sumário',
    module_intro: 'Introdução',
    objectives: 'Objetivos',
    exercise: 'Exercícios',
    activity: 'Atividade',
    review: 'Revisão',
    checklist: 'Checklist',
    answer_key: 'Gabarito',
    glossary: 'Glossário',
    conclusion: 'Conclusão',
    cta: 'Próximos Passos',
  };
  return labels[type] || '';
}

/** Renderizador de blocos individuais */
function BlockRenderer({ block, theme, editable, pageId, onUpdate, isGospel }: {
  block: ContentBlock;
  theme: ThemeColors;
  editable: boolean;
  pageId: string;
  onUpdate?: (pageId: string, blockId: string, content: string) => void;
  isGospel: boolean;
}) {
  const editableProps = editable ? {
    contentEditable: true,
    suppressContentEditableWarning: true,
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      onUpdate?.(pageId, block.id, e.currentTarget.textContent || '');
    },
  } : {};

  switch (block.type) {
    case 'title':
      return (
        <h2
          className="text-[1.65rem] font-bold mb-5 leading-snug"
          style={{ fontFamily: theme.fontTitle, color: theme.text }}
          {...editableProps}
        >
          {block.content}
        </h2>
      );

    case 'subtitle':
      return (
        <h3
          className="text-lg font-semibold mb-3 mt-7 flex items-center gap-2"
          style={{ fontFamily: theme.fontTitle, color: theme.primary }}
          {...editableProps}
        >
          <span className="w-1 h-5 rounded-full inline-block" style={{ background: theme.primary }} />
          {block.content}
        </h3>
      );

    case 'paragraph':
      return (
        <p
          className="mb-4 leading-[1.8] text-[0.93rem]"
          style={{ color: theme.text }}
          {...editableProps}
        >
          {block.content}
        </p>
      );

    case 'list':
      return (
        <ul className="mb-5 space-y-2.5 ml-1">
          {block.items?.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-[0.93rem] leading-relaxed" style={{ color: theme.text }}>
              <span
                className="mt-2 w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: theme.primary }}
              />
              <span {...editableProps}>{item}</span>
            </li>
          ))}
        </ul>
      );

    case 'highlight':
      return (
        <div
          className="p-5 mb-5 border-l-4"
          style={{
            background: theme.highlightBg,
            borderLeftColor: theme.highlightBorder,
            borderRadius: theme.borderRadius,
          }}
        >
          <p className="font-medium italic text-[0.93rem] leading-relaxed" style={{ color: theme.text }} {...editableProps}>
            {isGospel ? '✝️ ' : '✨ '}{block.content}
          </p>
        </div>
      );

    case 'tip':
      return (
        <div
          className="p-5 mb-5 border-l-4 relative"
          style={{
            background: theme.tipBg,
            borderLeftColor: theme.tipBorder,
            borderRadius: theme.borderRadius,
          }}
        >
          <div className="font-bold text-xs mb-2 tracking-wider uppercase" style={{ color: theme.tipBorder }}>
            💡 Dica do Professor
          </div>
          <p className="text-[0.88rem] leading-relaxed" style={{ color: theme.text }} {...editableProps}>
            {block.content}
          </p>
        </div>
      );

    case 'exercise':
      return (
        <div
          className="p-5 mb-5 border-l-4"
          style={{
            background: theme.exerciseBg,
            borderLeftColor: theme.exerciseBorder,
            borderRadius: theme.borderRadius,
          }}
        >
          <div className="font-bold text-xs mb-2 tracking-wider uppercase" style={{ color: theme.exerciseBorder }}>
            ✏️ Exercício
          </div>
          <p className="text-[0.88rem] whitespace-pre-line leading-relaxed" style={{ color: theme.text }} {...editableProps}>
            {block.content}
          </p>
        </div>
      );

    case 'chord':
      return (
        <div className="mb-4 inline-block">
          <span
            className="px-4 py-2 rounded-lg font-mono text-xl font-bold inline-block"
            style={{ background: theme.highlightBg, color: theme.primary, borderRadius: theme.borderRadius }}
            {...editableProps}
          >
            {block.content}
          </span>
        </div>
      );

    case 'table':
      return (
        <div className="mb-5 overflow-x-auto rounded-lg overflow-hidden" style={{ borderRadius: theme.borderRadius }}>
          <table className="w-full border-collapse">
            {block.tableData?.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className="p-3 border text-[0.85rem]"
                    style={{
                      borderColor: theme.tableBorder + '40',
                      background: ri === 0 ? theme.tableHeaderBg : ri % 2 ? theme.tableRowAlt : 'transparent',
                      color: ri === 0 ? theme.tableHeaderText : theme.text,
                      fontWeight: ri === 0 ? 700 : 400,
                    }}
                    {...editableProps}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </table>
        </div>
      );

    case 'note':
      return (
        <div className="mb-4 p-4 rounded-lg border" style={{ borderColor: theme.accent + '40', background: theme.surface, borderRadius: theme.borderRadius }}>
          <p className="text-[0.85rem] italic" style={{ color: theme.textLight }} {...editableProps}>
            📌 {block.content}
          </p>
        </div>
      );

    case 'bible_verse':
      return (
        <div
          className="p-6 mb-5 text-center border-y"
          style={{ borderColor: theme.primary + '20', background: theme.highlightBg }}
        >
          <p className="italic text-base leading-relaxed" style={{ color: theme.text, fontFamily: theme.fontTitle }} {...editableProps}>
            "{block.content}"
          </p>
        </div>
      );

    default:
      return (
        <p className="mb-4 text-[0.93rem] leading-[1.8]" style={{ color: theme.text }} {...editableProps}>
          {block.content}
        </p>
      );
  }
}

/** Componentes especiais para música */
function MusicComponents({ courseType, theme }: { courseType: string; theme: ThemeColors }) {
  if (courseType === 'violao') {
    return (
      <div className="mt-6 p-5 rounded-lg border" style={{ borderColor: theme.primary + '25', borderRadius: theme.borderRadius, background: theme.surface }}>
        <h4 className="font-bold text-sm mb-4 tracking-wide uppercase" style={{ color: theme.primary, fontFamily: theme.fontTitle }}>
          🎸 Diagramas de Acordes
        </h4>
        <div className="flex flex-wrap gap-8 justify-center">
          <ChordDiagram name="C" fingers={[[1,0],[2,1],[3,0],[4,2],[5,3]]} />
          <ChordDiagram name="G" fingers={[[0,2],[1,0],[2,0],[3,0],[4,0],[5,3]]} />
          <ChordDiagram name="Am" fingers={[[1,1],[2,0],[3,2],[4,2]]} />
          <ChordDiagram name="Em" fingers={[[3,2],[4,2]]} />
          <ChordDiagram name="D" fingers={[[0,2],[1,3],[2,2]]} />
        </div>
        <div className="mt-5 p-4 rounded-lg" style={{ background: theme.highlightBg, borderRadius: theme.borderRadius }}>
          <p className="text-xs font-semibold mb-1" style={{ color: theme.primary }}>🎵 Sequência sugerida para prática:</p>
          <p className="font-mono text-sm" style={{ color: theme.text }}>C → G → Am → Em → D → G → C</p>
        </div>
      </div>
    );
  }

  if (courseType === 'teclado' || courseType === 'piano') {
    return (
      <div className="mt-6 p-5 rounded-lg border" style={{ borderColor: theme.primary + '25', borderRadius: theme.borderRadius, background: theme.surface }}>
        <h4 className="font-bold text-sm mb-4 tracking-wide uppercase" style={{ color: theme.primary, fontFamily: theme.fontTitle }}>
          🎹 Teclado — Posições dos Acordes
        </h4>
        <div className="space-y-4">
          <PianoKeyboard highlightNotes={['C', 'E', 'G']} label="Acorde de Dó Maior (C) — Dedos: 1-3-5" />
          <PianoKeyboard highlightNotes={['F', 'A', 'C']} label="Acorde de Fá Maior (F) — Dedos: 1-3-5" />
        </div>
        <div className="mt-5 p-4 rounded-lg" style={{ background: theme.highlightBg, borderRadius: theme.borderRadius }}>
          <p className="text-xs font-semibold mb-1" style={{ color: theme.primary }}>💡 Dica de estudo:</p>
          <p className="text-xs" style={{ color: theme.text }}>Pratique cada acorde separadamente, depois tente fazer a transição entre eles suavemente.</p>
        </div>
      </div>
    );
  }

  if (courseType === 'teoria_musical') {
    return (
      <div className="mt-6 p-5 rounded-lg border" style={{ borderColor: theme.primary + '25', borderRadius: theme.borderRadius, background: theme.surface }}>
        <h4 className="font-bold text-sm mb-4 tracking-wide uppercase" style={{ color: theme.primary, fontFamily: theme.fontTitle }}>
          🎵 Referência Rápida — Teoria Musical
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr style={{ background: theme.tableHeaderBg }}>
                <th className="p-2 text-left" style={{ color: theme.tableHeaderText }}>Nota</th>
                <th className="p-2 text-left" style={{ color: theme.tableHeaderText }}>Cifra</th>
                <th className="p-2 text-left" style={{ color: theme.tableHeaderText }}>Intervalo</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Dó', 'C', 'Fundamental'],
                ['Ré', 'D', 'Segunda Maior'],
                ['Mi', 'E', 'Terça Maior'],
                ['Fá', 'F', 'Quarta Justa'],
                ['Sol', 'G', 'Quinta Justa'],
                ['Lá', 'A', 'Sexta Maior'],
                ['Si', 'B', 'Sétima Maior'],
              ].map(([nota, cifra, intervalo], i) => (
                <tr key={i} style={{ background: i % 2 ? theme.tableRowAlt : 'transparent' }}>
                  <td className="p-2 border-t" style={{ borderColor: theme.tableBorder + '30', color: theme.text }}>{nota}</td>
                  <td className="p-2 border-t font-mono font-bold" style={{ borderColor: theme.tableBorder + '30', color: theme.primary }}>{cifra}</td>
                  <td className="p-2 border-t" style={{ borderColor: theme.tableBorder + '30', color: theme.textLight }}>{intervalo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return null;
}
