import type { IllustrationStyle } from '../types';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

const PALETTES: Record<
  IllustrationStyle,
  { bg: string; header: string; accent: string; card: string; text: string }
> = {
  hand_drawn: {
    bg: '#fffdf7',
    header: '#6633d9',
    accent: '#f59e0b',
    card: '#fef3c7',
    text: '#1f2937',
  },
  semi_realistic: {
    bg: '#f8fafc',
    header: '#0f172a',
    accent: '#0284c7',
    card: '#e0f2fe',
    text: '#0f172a',
  },
  editorial_premium: {
    bg: '#ffffff',
    header: '#5528b8',
    accent: '#7c3aed',
    card: '#f3e8ff',
    text: '#18181b',
  },
  pixar_3d: {
    bg: '#f0f9ff',
    header: '#2563eb',
    accent: '#ec4899',
    card: '#fce7f3',
    text: '#1e293b',
  },
  coloring_bw: {
    bg: '#ffffff',
    header: '#111827',
    accent: '#374151',
    card: '#ffffff',
    text: '#111827',
  },
};

/**
 * Renderiza uma página visual em formato A4 (1240x1754 PNG) localmente,
 * para pré-visualização instantânea ou montagem imediata de PDF no modo 100% Automático
 * mesmo sem chave de API externa configurada.
 */
export function renderLocalVisualPage(params: {
  bookletTitle: string;
  pageTitle: string;
  summary: string;
  pageNumber: number;
  totalPages: number;
  subject?: string;
  style: IllustrationStyle;
}): string {
  const width = 1240;
  const height = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const pal = PALETTES[params.style] || PALETTES.editorial_premium;
  const isBw = params.style === 'coloring_bw';

  // Fundo A4
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, width, height);

  // Moldura sutil
  ctx.strokeStyle = isBw ? '#111827' : '#e2e8f0';
  ctx.lineWidth = isBw ? 4 : 3;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Cabeçalho
  if (isBw) {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 4;
    ctx.strokeRect(64, 64, width - 128, 220);
  } else {
    ctx.fillStyle = pal.header;
    ctx.beginPath();
    ctx.roundRect(64, 64, width - 128, 220, 24);
    ctx.fill();
  }

  // Badge superior
  ctx.fillStyle = isBw ? '#111827' : '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(
    `RCS PRIME APOSTILA VISUAL  •  ${(params.subject || 'MATERIAL DIDÁTICO').toUpperCase()}`,
    104,
    125
  );

  // Título da página
  ctx.fillStyle = isBw ? '#111827' : '#ffffff';
  ctx.font = 'bold 46px system-ui, sans-serif';
  const titleLines = wrapText(ctx, params.pageTitle, width - 220).slice(0, 2);
  titleLines.forEach((line, i) => {
    ctx.fillText(line, 104, 190 + i * 56);
  });

  // Subtítulo do material
  ctx.fillStyle = pal.accent;
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.fillText(`Apostila: ${params.bookletTitle}`, 72, 345);

  // Bloco 1: Explicação / Síntese
  ctx.fillStyle = pal.card;
  ctx.strokeStyle = isBw ? '#111827' : pal.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(64, 385, width - 128, 360, 20);
  ctx.fill();
  if (isBw) ctx.stroke();

  ctx.fillStyle = pal.text;
  ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillText('1. Conceito e Abordagem Principal', 100, 445);

  ctx.font = '28px system-ui, sans-serif';
  const summaryText =
    params.summary ||
    `Desenvolvimento visual e esquematizado sobre ${params.pageTitle}, com foco em clareza pedagógica e memorização ativa.`;
  const summaryLines = wrapText(ctx, summaryText, width - 220).slice(0, 6);
  summaryLines.forEach((line, idx) => {
    ctx.fillText(line, 100, 505 + idx * 40);
  });

  // Bloco 2: Área de Diagrama / Ilustração Esquemática
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = isBw ? '#111827' : '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(64, 785, width - 128, 520, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = pal.text;
  ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillText('2. Esquema Visual / Pontos-Chave', 100, 845);

  // 3 caixas visuais conectadas
  const boxW = 320;
  const boxH = 260;
  const startX = 104;
  const gap = 36;
  const labels = ['Fundamento', 'Aplicação Prática', 'Síntese / Atenção'];
  labels.forEach((lbl, idx) => {
    const bx = startX + idx * (boxW + gap);
    const by = 920;
    ctx.fillStyle = isBw ? '#ffffff' : pal.bg;
    ctx.strokeStyle = isBw ? '#111827' : pal.header;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isBw ? '#111827' : pal.header;
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText(`${idx + 1}. ${lbl}`, bx + 24, by + 56);

    ctx.fillStyle = '#475569';
    ctx.font = '23px system-ui, sans-serif';
    const boxLines = wrapText(
      ctx,
      idx === 0
        ? `Base teórica de ${params.pageTitle}.`
        : idx === 1
        ? `Exemplos visuais e resolução guiada.`
        : `Dicas essenciais para revisão e prova.`,
      boxW - 48
    );
    boxLines.forEach((l, li) => ctx.fillText(l, bx + 24, by + 115 + li * 34));
  });

  // Bloco 3: Anotações / Exercício Rápido
  ctx.fillStyle = isBw ? '#ffffff' : '#f8fafc';
  ctx.strokeStyle = isBw ? '#111827' : '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(64, 1345, width - 128, 250, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = pal.text;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('3. Espaço de Fixação e Anotações do Aluno', 100, 1405);

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const y = 1465 + row * 45;
    ctx.beginPath();
    ctx.moveTo(100, y);
    ctx.lineTo(width - 100, y);
    ctx.stroke();
  }

  // Rodapé
  ctx.fillStyle = '#64748b';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('RCS Prime Apostila Visual • Material Educacional', 64, height - 60);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(
    `Página ${params.pageNumber} de ${params.totalPages}`,
    width - 260,
    height - 60
  );

  return canvas.toDataURL('image/png');
}
