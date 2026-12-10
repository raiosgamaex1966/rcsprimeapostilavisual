import React, { useState } from 'react';
import {
  Copy,
  Download,
  Eye,
  FileText,
  FolderOpen,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { storage } from '../lib/storage';
import type { HistoryMaterial, SavedPdfItem } from '../types';

export const HistoryPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'materials' | 'drafts'>('materials');
  const [materials, setMaterials] = useState<HistoryMaterial[]>(() => storage.getHistory());
  const [drafts, setDrafts] = useState<HistoryMaterial[]>(() => storage.getDrafts());
  const [pdfs, setPdfs] = useState<SavedPdfItem[]>(() => storage.getPdfs());
  const [selectedMaterial, setSelectedMaterial] = useState<HistoryMaterial | null>(null);

  const refresh = () => {
    setMaterials(storage.getHistory());
    setDrafts(storage.getDrafts());
    setPdfs(storage.getPdfs());
  };

  const handleUploadPdf = async (file: File | undefined) => {
    if (!file) return;
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(file);
    });
    const kb = Math.round(file.size / 1024);
    storage.savePdf({
      id: `pdf-${Date.now()}`,
      name: file.name,
      pageCount: 1,
      createdAt: new Date().toISOString(),
      sizeLabel: kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
      dataUrl,
    });
    refresh();
  };

  const filteredList = (tab === 'materials' ? materials : drafts).filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase())
  );

  const filteredPdfs = pdfs.filter((p) =>
    p.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-wider uppercase text-[#6633d9]">
          SEU ACERVO DE IDEIAS
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
          Meu histórico
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Todos os seus materiais, PDFs montados e prompts salvos localmente no RCS Prime.
        </p>
      </div>

      {/* Busca e Atualizar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar pelo tema..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
          />
        </div>
        <button
          type="button"
          onClick={refresh}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#6633d9] text-sm font-semibold text-slate-700 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Atualizar</span>
        </button>
      </div>

      {/* Abas */}
      <div className="inline-flex p-1 rounded-2xl bg-[#ede9fe]/70 border border-[#ddd6fe]">
        <button
          type="button"
          onClick={() => setTab('materials')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            tab === 'materials' ? 'bg-white text-[#6633d9] shadow-xs' : 'text-slate-600'
          }`}
        >
          Materiais gerados ({materials.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('drafts')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            tab === 'drafts' ? 'bg-white text-[#6633d9] shadow-xs' : 'text-slate-600'
          }`}
        >
          Projetos para gerar ({drafts.length})
        </button>
      </div>

      {/* Lista de Materiais */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
        {filteredList.length === 0 ? (
          <div className="py-10 text-center text-slate-400">
            <FolderOpen className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-sm text-slate-600 font-medium">
              Os materiais que você criar aparecerão aqui.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredList.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-[#ede9fe] text-[#5528b8] text-[11px] font-bold uppercase">
                      {item.kind}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.subtitle} • {new Date(item.createdAt).toLocaleString('pt-BR')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedMaterial(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-[#6633d9] text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Abrir</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (tab === 'materials') storage.deleteHistoryItem(item.id);
                      else storage.deleteDraft(item.id);
                      refresh();
                    }}
                    className="p-1.5 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Excluir"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Meus PDFs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Meus PDFs</h2>
            <p className="text-xs text-slate-500">
              PDFs montados na aba Montar PDF ou enviados manualmente.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ede9fe] hover:bg-[#ddd6fe] text-[#5528b8] text-xs font-bold cursor-pointer self-start">
            <Upload className="w-3.5 h-3.5" />
            <span>Guardar um PDF</span>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => handleUploadPdf(e.target.files?.[0])}
              className="hidden"
            />
          </label>
        </div>

        {filteredPdfs.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">Nenhum PDF salvo ainda.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredPdfs.map((pdf) => (
              <div
                key={pdf.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-5 h-5 text-[#6633d9] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{pdf.name}</p>
                    <p className="text-xs text-slate-500">
                      {pdf.pageCount} pág. • {pdf.sizeLabel} •{' '}
                      {new Date(pdf.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={pdf.dataUrl}
                    download={pdf.name}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#6633d9] text-white text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Baixar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      storage.deletePdf(pdf.id);
                      refresh();
                    }}
                    className="p-1.5 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de visualização de material */}
      {selectedMaterial && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {selectedMaterial.title}
                </h3>
                <p className="text-xs text-slate-500">{selectedMaterial.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMaterial(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4">
              {selectedMaterial.pages.map((p) => (
                <div
                  key={p.pageNumber}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#6633d9]">
                      Página {p.pageNumber}: {p.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(p.prompt)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copiar</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-700 whitespace-pre-wrap">{p.prompt}</p>
                  {p.imageDataUrl && (
                    <img
                      src={p.imageDataUrl}
                      alt={p.title}
                      className="max-w-xs rounded-xl border border-slate-200 mt-2"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
