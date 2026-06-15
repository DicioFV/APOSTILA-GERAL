// ========================================
// PROCESSADOR DE ARQUIVOS
// Lê e extrai conteúdo de diversos formatos
// ========================================

import { ContentBlock, CoverageReport, FileType, TraceabilityItem } from '@/types';

/** Gera um ID único */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

/** Detecta o tipo do arquivo */
export function detectFileType(file: File): FileType {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (ext === 'pdf') return 'pdf';
  if (ext === 'txt') return 'txt';
  if (ext === 'docx') return 'docx';
  if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext)) return 'image';
  return 'text';
}

/** Formata o tamanho do arquivo */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/** Extrai texto de arquivo TXT */
export async function extractFromTxt(file: File): Promise<string> {
  return await file.text();
}

/** Extrai texto de imagem usando Tesseract.js OCR */
export async function extractFromImage(
  file: File,
  onProgress?: (p: number) => void
): Promise<{ text: string; confidence: number }> {
  try {
    const Tesseract = await import('tesseract.js');
    const worker = await Tesseract.createWorker('por', 1, {
      logger: (m: any) => {
        if (m.status === 'recognizing text' && onProgress) {
          onProgress(Math.round(m.progress * 100));
        }
      },
    });

    const url = URL.createObjectURL(file);
    const { data } = await worker.recognize(url);
    URL.revokeObjectURL(url);
    await worker.terminate();

    return {
      text: data.text,
      confidence: data.confidence,
    };
  } catch (err) {
    console.error('OCR error:', err);
    return { text: '', confidence: 0 };
  }
}

/** Extrai texto de arquivo DOCX usando Mammoth */
export async function extractFromDocx(file: File): Promise<string> {
  try {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  } catch (err) {
    console.error('DOCX extraction error:', err);
    return '';
  }
}

/** Extrai texto de PDF usando PDF.js */
export async function extractFromPdf(
  file: File,
  onProgress?: (p: number) => void
): Promise<{ text: string; pageCount: number }> {
  try {
    const pdfjsLib = await import('pdfjs-dist');
    // Set worker
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pageCount = pdf.numPages;
    let fullText = '';

    for (let i = 1; i <= pageCount; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      fullText += `\n--- Página ${i} ---\n${pageText}\n`;
      if (onProgress) onProgress(Math.round((i / pageCount) * 100));
    }

    return { text: fullText, pageCount };
  } catch (err) {
    console.error('PDF extraction error:', err);
    return { text: '', pageCount: 0 };
  }
}

/** Analisa o texto extraído e identifica blocos de conteúdo */
export function analyzeContent(rawText: string, fileName: string): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  const lines = rawText.split('\n').filter(l => l.trim().length > 0);
  let order = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Detecta títulos (linhas curtas em maiúscula ou com marcadores)
    if (
      (trimmed.length < 80 && trimmed === trimmed.toUpperCase() && trimmed.length > 3) ||
      /^#{1,6}\s/.test(trimmed) ||
      /^(MÓDULO|AULA|CAPÍTULO|LIÇÃO|UNIDADE|PARTE)\s/i.test(trimmed)
    ) {
      blocks.push({
        id: generateId(),
        type: 'title',
        content: trimmed.replace(/^#+\s*/, ''),
        order: order++,
        sourceFile: fileName,
      });
    }
    // Detecta subtítulos
    else if (
      (trimmed.length < 100 && /^[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ]/.test(trimmed) && !trimmed.endsWith('.') && trimmed.length < 60) ||
      /^(Exercício|Atividade|Dica|Observação|Nota|Exemplo|Revisão)/i.test(trimmed)
    ) {
      blocks.push({
        id: generateId(),
        type: 'subtitle',
        content: trimmed,
        order: order++,
        sourceFile: fileName,
      });
    }
    // Detecta listas
    else if (/^[-•*]\s/.test(trimmed) || /^\d+[.)]\s/.test(trimmed)) {
      const lastBlock = blocks[blocks.length - 1];
      if (lastBlock && lastBlock.type === 'list') {
        lastBlock.items?.push(trimmed.replace(/^[-•*\d.)]+\s*/, ''));
      } else {
        blocks.push({
          id: generateId(),
          type: 'list',
          content: '',
          items: [trimmed.replace(/^[-•*\d.)]+\s*/, '')],
          order: order++,
          sourceFile: fileName,
        });
      }
    }
    // Detecta dicas e notas
    else if (/^(dica|tip|nota|obs|importante|atenção)/i.test(trimmed)) {
      blocks.push({
        id: generateId(),
        type: 'tip',
        content: trimmed,
        order: order++,
        sourceFile: fileName,
      });
    }
    // Detecta acordes/cifras
    else if (/^[A-G][#b]?(m|M|7|maj|min|dim|aug|sus|add)?(\s|$)/i.test(trimmed) && trimmed.length < 50) {
      blocks.push({
        id: generateId(),
        type: 'chord',
        content: trimmed,
        order: order++,
        sourceFile: fileName,
      });
    }
    // Resto é parágrafo
    else {
      blocks.push({
        id: generateId(),
        type: 'paragraph',
        content: trimmed,
        order: order++,
        sourceFile: fileName,
      });
    }
  }

  return blocks;
}

/** Gera o relatório de cobertura */
export function generateCoverageReport(
  fileName: string,
  fileType: string,
  fileSize: number,
  blocks: ContentBlock[],
  pageCount?: number
): CoverageReport {
  const titles = blocks.filter(b => b.type === 'title').map(b => b.content);
  const subtitles = blocks.filter(b => b.type === 'subtitle').map(b => b.content);
  const images = blocks.filter(b => b.type === 'image');
  const tables = blocks.filter(b => b.type === 'table');
  const textBlocks = blocks.filter(b => ['paragraph', 'list', 'tip', 'note'].includes(b.type));

  return {
    fileName,
    fileType,
    fileSize,
    totalPages: pageCount,
    imagesFound: images.length,
    tablesFound: tables.length,
    textBlocksExtracted: textBlocks.length,
    titlesIdentified: titles,
    importantTopics: [...titles, ...subtitles].slice(0, 20),
    convertedPages: titles.map((t, i) => `Página ${i + 1}: ${t}`),
    observations: [],
    unreadableContent: [],
    qualityAlerts: blocks.length < 3 ? ['Pouco conteúdo detectado. Verifique se o arquivo está legível.'] : [],
    coveragePercentage: Math.min(100, Math.round((blocks.length / Math.max(1, blocks.length)) * 100)),
  };
}

/** Gera a tabela de rastreabilidade */
export function generateTraceability(blocks: ContentBlock[], pageNames: string[]): TraceabilityItem[] {
  return blocks.map((block, idx) => ({
    id: generateId(),
    sourceContent: block.content.substring(0, 100) + (block.content.length > 100 ? '...' : ''),
    sourceLocation: block.sourceFile ? `${block.sourceFile} (bloco ${idx + 1})` : `Bloco ${idx + 1}`,
    destinationPage: pageNames[Math.min(idx, pageNames.length - 1)] || 'Conteúdo Principal',
    destinationSection: block.type === 'title' ? 'Título' :
      block.type === 'subtitle' ? 'Subtítulo' :
      block.type === 'list' ? 'Lista' :
      block.type === 'exercise' ? 'Exercício' :
      block.type === 'tip' ? 'Dica do Professor' :
      block.type === 'chord' ? 'Cifra/Acorde' :
      'Conteúdo da Aula',
    status: 'included',
    notes: block.confidence && block.confidence < 70 ? 'Baixa confiança no OCR' : undefined,
  }));
}
