import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { GeneratedPageItem } from '../types';

// Dimensão A4 em pontos (72 DPI): 595.28 x 841.89
const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

async function convertWebpToPngBytes(dataUrl: string): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 1240;
      canvas.height = img.naturalHeight || 1754;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Falha ao converter WebP'));
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(async (blob) => {
        if (!blob) return reject(new Error('Blob vazio'));
        const buf = await blob.arrayBuffer();
        resolve(new Uint8Array(buf));
      }, 'image/png');
    };
    img.onerror = () => reject(new Error('Erro ao carregar imagem'));
    img.src = dataUrl;
  });
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Monta um PDF A4 sem cortes a partir de uma lista de imagens (JPG, PNG ou WebP).
 */
export async function buildA4PdfFromImages(
  images: { name: string; dataUrl: string }[]
): Promise<{ dataUrl: string; blob: Blob; sizeLabel: string }> {
  const pdfDoc = await PDFDocument.create();

  for (const item of images) {
    const page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
    const lower = item.dataUrl.slice(0, 40).toLowerCase();

    let embeddedImage;
    if (lower.includes('image/jpeg') || lower.includes('image/jpg')) {
      embeddedImage = await pdfDoc.embedJpg(dataUrlToUint8Array(item.dataUrl));
    } else if (lower.includes('image/png')) {
      embeddedImage = await pdfDoc.embedPng(dataUrlToUint8Array(item.dataUrl));
    } else {
      const pngBytes = await convertWebpToPngBytes(item.dataUrl);
      embeddedImage = await pdfDoc.embedPng(pngBytes);
    }

    const { width: imgW, height: imgH } = embeddedImage.scale(1);
    const margin = 12;
    const maxW = A4_WIDTH - margin * 2;
    const maxH = A4_HEIGHT - margin * 2;
    const scale = Math.min(maxW / imgW, maxH / imgH);

    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const x = (A4_WIDTH - drawW) / 2;
    const y = (A4_HEIGHT - drawH) / 2;

    page.drawImage(embeddedImage, {
      x,
      y,
      width: drawW,
      height: drawH,
    });
  }

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const dataUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(blob);
  });

  const kb = Math.round(pdfBytes.length / 1024);
  const sizeLabel = kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;

  return { dataUrl, blob, sizeLabel };
}

/**
 * Gera um PDF contendo todos os prompts planejados da apostila.
 */
export async function buildPromptsPdf(
  title: string,
  pages: GeneratedPageItem[]
): Promise<{ blob: Blob; dataUrl: string }> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
  let y = A4_HEIGHT - 50;

  const drawTextLine = (text: string, isBold = false, size = 10, color = rgb(0.15, 0.15, 0.2)) => {
    if (y < 55) {
      page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
      y = A4_HEIGHT - 50;
    }
    // Remove caracteres fora do WinAnsi básico para evitar erro no StandardFonts
    const safe = text.replace(/[^\x20-\xFF]/g, ' ');
    page.drawText(safe, {
      x: 42,
      y,
      size,
      font: isBold ? bold : font,
      color,
    });
    y -= size + 5;
  };

  drawTextLine(`RCS Prime Apostila Visual — Prompts: ${title}`, true, 14, rgb(0.4, 0.2, 0.85));
  y -= 8;

  for (const item of pages) {
    drawTextLine(`Página ${item.pageNumber}: ${item.title}`, true, 11, rgb(0.1, 0.1, 0.15));
    const rawLines = item.prompt.split('\n');
    for (const rawLine of rawLines) {
      const words = rawLine.split(' ');
      let current = '';
      for (const w of words) {
        const test = current ? `${current} ${w}` : w;
        if (test.length > 88) {
          drawTextLine(current, false, 9.5);
          current = w;
        } else {
          current = test;
        }
      }
      if (current) drawTextLine(current, false, 9.5);
    }
    y -= 10;
  }

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const dataUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(blob);
  });

  return { blob, dataUrl };
}
