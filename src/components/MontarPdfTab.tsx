import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  FilePlus2,
  ImagePlus,
  Loader2,
  Trash2,
} from 'lucide-react';
import { buildA4PdfFromImages } from '../lib/pdfBuilder';
import { storage } from '../lib/storage';
import type { SavedPdfItem } from '../types';

export interface PdfImagePage {
  id: string;
  name: string;
  dataUrl: string;
}

interface MontarPdfTabProps {
  initialImages?: PdfImagePage[];
  defaultName?: string;
}

export const MontarPdfTab: React.FC<MontarPdfTabProps> = ({
  initialImages = [],
  defaultName = 'Minha apostila',
}) => {
  const [pdfName, setPdfName] = useState(defaultName);
  const [images, setImages] = useState<PdfImagePage[]>(initialImages);
  const [building, setBuilding] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const loaded: PdfImagePage[] = [];

    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
      loaded.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        dataUrl,
      });
    }
    setImages((prev) => [...prev, ...loaded]);
    setStatusMsg('');
  };

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setImages(copy);
  };

  const remove = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleBuildPdf = async () => {
    if (images.length === 0) return;
    setBuilding(true);
    setStatusMsg('');
    try {
      const { dataUrl, blob, sizeLabel } = await buildA4PdfFromImages(images);
      const cleanName = (pdfName.trim() || 'Minha apostila').replace(/\.pdf$/i, '');

      const savedItem: SavedPdfItem = {
        id: `pdf-${Date.now()}`,
        name: `${cleanName}.pdf`,
        pageCount: images.length,
        createdAt: new Date().toISOString(),
        sizeLabel,
        dataUrl,
      };
      storage.savePdf(savedItem);

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${cleanName}.pdf`;
      a.click();
      URL.revokeObjectURL(url);

      setStatusMsg(
        `PDF "${cleanName}.pdf" (${images.length} páginas, ${sizeLabel}) montado em A4 sem cortes, baixado e salvo no Histórico!`
      );
    } catch (err) {
      setStatusMsg(
        err instanceof Error ? `Erro ao montar PDF: ${err.message}` : 'Erro ao montar PDF.'
      );
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-7 shadow-2xs space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Monte sua apostila em PDF</h2>
        <p className="text-sm text-slate-500 mt-1">
          Envie as imagens das páginas (JPG, PNG ou WebP), organize a ordem e gere o PDF em formato{' '}
          <strong>A4 sem cortes</strong>.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 items-end">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Nome do PDF no histórico
          </label>
          <input
            type="text"
            value={pdfName}
            onChange={(e) => setPdfName(e.target.value)}
            placeholder="Minha apostila"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30 focus:border-[#6633d9]"
          />
        </div>

        <div>
          <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-[#c4b5fd] bg-violet-50/60 hover:bg-violet-50 text-[#6633d9] font-semibold text-sm cursor-pointer transition-colors">
            <ImagePlus className="w-4 h-4" />
            <span>Escolher imagens (JPG, PNG ou WebP)</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Dica: você pode selecionar várias imagens de uma vez. No celular, recomendamos enviar em lotes de até 20 imagens.
      </p>

      {images.length === 0 ? (
        <div className="border border-dashed border-slate-200 rounded-2xl p-10 text-center text-slate-400">
          <FilePlus2 className="w-10 h-10 mx-auto mb-2 text-slate-300" />
          <p className="text-sm font-medium text-slate-600">Nenhuma página adicionada ainda</p>
          <p className="text-xs mt-1">
            Escolha suas imagens acima ou gere páginas no modo 100% Automático e envie para cá.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">
              Páginas selecionadas ({images.length})
            </span>
            <button
              type="button"
              onClick={() => setImages([])}
              className="text-xs text-rose-600 hover:underline cursor-pointer"
            >
              Limpar tudo
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {images.map((img, idx) => (
              <div
                key={img.id}
                className="border border-slate-200 rounded-2xl p-3 bg-slate-50/70 flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span className="px-2 py-0.5 rounded-full bg-[#ede9fe] text-[#5528b8]">
                    Página {idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => move(idx, -1)}
                      className="p-1 rounded-lg hover:bg-white disabled:opacity-30 cursor-pointer"
                      title="Mover para cima"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => move(idx, 1)}
                      className="p-1 rounded-lg hover:bg-white disabled:opacity-30 cursor-pointer"
                      title="Mover para baixo"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(img.id)}
                      className="p-1 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Remover página"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="aspect-[3/4] rounded-xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center">
                  <img
                    src={img.dataUrl}
                    alt={img.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="text-xs text-slate-500 truncate">{img.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          {statusMsg}
        </div>
      )}

      <div className="pt-2">
        <button
          type="button"
          disabled={images.length === 0 || building}
          onClick={handleBuildPdf}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#6633d9] hover:bg-[#5528b8] disabled:opacity-50 text-white font-semibold text-sm transition-colors cursor-pointer"
        >
          {building ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>{building ? 'Montando PDF A4...' : 'Gerar e baixar PDF A4'}</span>
        </button>
      </div>
    </div>
  );
};
