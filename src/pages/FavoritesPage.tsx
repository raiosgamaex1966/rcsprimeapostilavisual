import React, { useState } from 'react';
import { Check, Copy, Heart, Search, Trash2 } from 'lucide-react';
import { storage } from '../lib/storage';
import type { FavoritePromptItem } from '../types';

export const FavoritesPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<FavoritePromptItem[]>(() => storage.getFavorites());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = items.filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.prompt.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-wider uppercase text-[#6633d9]">
          SEU ACERVO DE IDEIAS
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
          Favoritos
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Seus prompts salvos para reutilizar rapidamente nas aulas.
        </p>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar pelo tema..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <Heart className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-sm font-medium text-slate-600">
              Gere um prompt e use o botão Favoritar para guardá-lo aqui.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2 py-0.5 rounded-full bg-[#ede9fe] text-[#5528b8] text-[11px] font-bold">
                      {item.categoryLabel}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">{item.title}</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(item.prompt);
                        setCopiedId(item.id);
                        setTimeout(() => setCopiedId(null), 1600);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-600">Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        storage.removeFavorite(item.id);
                        setItems(storage.getFavorites());
                      }}
                      className="p-1.5 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {item.prompt}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
