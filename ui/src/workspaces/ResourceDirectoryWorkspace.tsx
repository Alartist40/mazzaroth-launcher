import React, { useState, useMemo, useEffect } from 'react';
import { useSuite } from '../context/SuiteContext';
import { ArchitecturalCrosshairs } from '../components/ArchitecturalFrame';
import { playClick, playSuccess } from '../utils/sfx';

export type ResourceCategory =
  | 'All'
  | 'Engineering & DIY'
  | 'Science & Anatomy'
  | 'Field & Survival'
  | 'Design & Art'
  | 'Discovery & Guides'
  | 'Saved';

export interface LinkResource {
  id: string;
  title: string;
  url: string;
  domain: string;
  category: Exclude<ResourceCategory, 'All' | 'Saved'>;
  description: string;
  tags: string[];
  saved: boolean;
  addedAt: string;
  offlinePillar?: string;
}

const INITIAL_RESOURCES: LinkResource[] = [
  {
    id: 'res-1',
    title: 'Backcountry 101',
    url: 'https://backcountry-101.vercel.app',
    domain: 'backcountry-101.vercel.app',
    category: 'Field & Survival',
    description:
      'Essential backcountry knowledge, wilderness preparation, navigation, and outdoor field fundamentals.',
    tags: ['outdoors', 'survival', 'guide'],
    saved: true,
    addedAt: '2026-12-20',
    offlinePillar: 'TERRA · ACADEMY TIRO',
  },
  {
    id: 'res-2',
    title: 'Well Kept Secrets',
    url: 'https://wellkeptsecrets.app/',
    domain: 'wellkeptsecrets.app',
    category: 'Discovery & Guides',
    description:
      'A curated collection of lesser-known, high-value websites, tools, and hidden gems across the internet.',
    tags: ['curation', 'hidden-gems', 'web'],
    saved: true,
    addedAt: '2026-12-20',
    offlinePillar: 'NEBULA · DISCOVER',
  },
  {
    id: 'res-3',
    title: 'Robot Build Lab',
    url: 'https://robot-build-lab.space.fast/',
    domain: 'robot-build-lab.space.fast',
    category: 'Engineering & DIY',
    description:
      'Hands-on robotics lab for exploring mechanical builds, actuators, sensors, and interactive prototypes.',
    tags: ['robotics', 'hardware', 'lab'],
    saved: false,
    addedAt: '2026-12-20',
    offlinePillar: 'STUDIO · NOVA 3D',
  },
  {
    id: 'res-4',
    title: 'Atlas by Taim',
    url: 'https://atlas.taim.best/',
    domain: 'atlas.taim.best',
    category: 'Discovery & Guides',
    description:
      'Structured visual atlas for exploring curated topics, references, and interconnected knowledge.',
    tags: ['atlas', 'reference', 'learning'],
    saved: false,
    addedAt: '2026-12-20',
    offlinePillar: 'NEBULA · GALAXY VAULT',
  },
  {
    id: 'res-5',
    title: 'Anatomy Atelier',
    url: 'https://anatomyatelier.org/',
    domain: 'anatomyatelier.org',
    category: 'Science & Anatomy',
    description:
      'Refined visual studio for studying human anatomy, proportion, and biological form.',
    tags: ['anatomy', 'biology', 'study'],
    saved: true,
    addedAt: '2026-12-20',
    offlinePillar: 'PHAROS · MEDICAL VAULT',
  },
  {
    id: 'res-6',
    title: "How It's Wired",
    url: 'https://how-its-wired.vercel.app/',
    domain: 'how-its-wired.vercel.app',
    category: 'Engineering & DIY',
    description:
      'Interactive explanations breaking down how everyday electronics, circuits, and systems are wired.',
    tags: ['electronics', 'circuits', 'explainer'],
    saved: false,
    addedAt: '2026-12-20',
    offlinePillar: 'ACADEMY · HELIOS SOLAR',
  },
  {
    id: 'res-7',
    title: 'Instructables',
    url: 'https://www.instructables.com/',
    domain: 'instructables.com',
    category: 'Engineering & DIY',
    description:
      'Massive community archive of step-by-step DIY guides covering woodworking, electronics, craft, and making.',
    tags: ['diy', 'tutorials', 'maker'],
    saved: false,
    addedAt: '2026-12-20',
    offlinePillar: 'ACADEMY · PATHFINDER CRAFTS',
  },
  {
    id: 'res-8',
    title: 'I Am Tech Artist',
    url: 'https://iamtechartist.com/',
    domain: 'iamtechartist.com',
    category: 'Design & Art',
    description:
      'Resources, breakdowns, and inspiration bridging real-time graphics, shaders, and technical art.',
    tags: ['shaders', 'tech-art', 'graphics'],
    saved: false,
    addedAt: '2026-12-20',
    offlinePillar: 'STUDIO · SHADERS & SPRITES',
  },
];

const CATEGORIES: ResourceCategory[] = [
  'All',
  'Saved',
  'Engineering & DIY',
  'Science & Anatomy',
  'Field & Survival',
  'Design & Art',
  'Discovery & Guides',
];

const STORAGE_KEY = 'mazzaroth_web_directory_v1';
const LEGACY_KEY = 'minimal_web_directory_v1';

function extractDomain(rawUrl: string): string {
  try {
    const withProto = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    return new URL(withProto).hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
}

function sanitizeHttpUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export const ResourceDirectoryWorkspace: React.FC = () => {
  const { theme, lang, userTier } = useSuite();
  const isCream = theme === 'cream';

  const i18n = useMemo(() => {
    if (lang === 'ja') {
      return {
        kicker: '厳選Web教育ディレクトリ',
        title: 'Web学習リソース一覧',
        sub: 'オフライン版Mazzarothを拡張する間、厳選された外部の学習・工作・科学サイトを1箇所から探索できます。',
        add: '+ サイトを追加',
        search: 'タイトル、ドメイン、タグで検索...',
        empty: '一致するWebサイトが見つかりません。',
        resetFilters: 'フィルタを解除',
        localNote: 'ローカル保存 · 広告・追跡なし',
        restore: '初期リストに戻す',
        modalTitle: 'Webサイトを追加',
        save: '保存',
        cancel: 'キャンセル',
      };
    }
    if (lang === 'es') {
      return {
        kicker: 'ÍNDICE EDUCATIVO CURADO',
        title: 'Directorio Web de Estudio',
        sub: 'Un espacio limpio para explorar sitios educativos verificados mientras expandimos su equivalente offline en Mazzaroth.',
        add: '+ Añadir Enlace',
        search: 'Buscar por título, dominio o etiqueta...',
        empty: 'No se encontraron sitios coincidentes.',
        resetFilters: 'Restablecer filtros',
        localNote: 'Guardado localmente · Cero rastreo',
        restore: 'Restaurar lista predeterminada',
        modalTitle: 'Añadir Sitio Web',
        save: 'Guardar Enlace',
        cancel: 'Cancelar',
      };
    }
    if (lang === 'fr') {
      return {
        kicker: 'RÉPERTOIRE ÉDUCATIF SÉLECTIONNÉ',
        title: 'Répertoire Web d’Étude',
        sub: 'Un espace calme pour explorer des sites éducatifs fiables pendant le développement des modules hors-ligne Mazzaroth.',
        add: '+ Ajouter un Lien',
        search: 'Rechercher par titre, domaine ou tag...',
        empty: 'Aucun site correspondant trouvé.',
        resetFilters: 'Réinitialiser les filtres',
        localNote: 'Stocké localement · Zéro encombrement',
        restore: 'Restaurer la liste par défaut',
        modalTitle: 'Ajouter un Site Web',
        save: 'Enregistrer',
        cancel: 'Annuler',
      };
    }
    if (lang === 'pt') {
      return {
        kicker: 'DIRETÓRIO EDUCACIONAL CURADO',
        title: 'Diretório Web de Estudo',
        sub: 'Um espaço minimalista para aprender e explorar sites confiáveis enquanto expandimos os equivalentes offline no Mazzaroth.',
        add: '+ Adicionar Link',
        search: 'Pesquisar por título, domínio ou tag...',
        empty: 'Nenhum site correspondente encontrado.',
        resetFilters: 'Limpar filtros',
        localNote: 'Salvo localmente · Zero poluição visual',
        restore: 'Restaurar lista padrão',
        modalTitle: 'Adicionar Site',
        save: 'Salvar Link',
        cancel: 'Cancelar',
      };
    }
    return {
      kicker: 'CURATED EDUCATIONAL INDEX',
      title: 'The Web Directory',
      sub: 'One calm place for verified learning, engineering, and field websites while Mazzaroth expands their offline counterparts.',
      add: '+ Add Link',
      search: 'Search by title, domain, or tag...',
      empty: 'No matching websites found.',
      resetFilters: 'Reset filters',
      localNote: 'Stored locally in your browser · Zero clutter',
      restore: 'Restore default list',
      modalTitle: 'Add Website',
      save: 'Save Link',
      cancel: 'Cancel',
    };
  }, [lang]);

  const [resources, setResources] = useState<LinkResource[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_RESOURCES;
  });

  const [activeCategory, setActiveCategory] = useState<ResourceCategory>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  const [newTitle, setNewTitle] = useState<string>('');
  const [newUrl, setNewUrl] = useState<string>('');
  const [newCategory, setNewCategory] =
    useState<Exclude<ResourceCategory, 'All' | 'Saved'>>('Discovery & Guides');
  const [newDesc, setNewDesc] = useState<string>('');
  const [newTags, setNewTags] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resources));
    } catch {}
  }, [resources]);

  const filteredResources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resources.filter((item) => {
      const matchesCat =
        activeCategory === 'All'
          ? true
          : activeCategory === 'Saved'
          ? item.saved
          : item.category === activeCategory;

      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));

      return matchesCat && matchesSearch;
    });
  }, [resources, activeCategory, searchQuery]);

  const savedCount = useMemo(() => resources.filter((r) => r.saved).length, [resources]);

  const handleToggleSave = (id: string) => {
    playClick();
    setResources((prev) =>
      prev.map((r) => (r.id === id ? { ...r, saved: !r.saved } : r))
    );
  };

  const handleDelete = (id: string) => {
    playClick();
    setResources((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    const safeUrl = sanitizeHttpUrl(newUrl);
    if (!newTitle.trim() || !safeUrl) return;

    const entry: LinkResource = {
      id: `res-${Date.now()}`,
      title: newTitle.trim(),
      url: safeUrl,
      domain: extractDomain(safeUrl),
      category: newCategory,
      description: newDesc.trim() || 'Curated educational web resource.',
      tags: newTags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      saved: true,
      addedAt: new Date().toISOString().slice(0, 10),
    };

    playSuccess();
    setResources((prev) => [entry, ...prev]);
    setNewTitle('');
    setNewUrl('');
    setNewDesc('');
    setNewTags('');
    setShowAddModal(false);
  };

  const handleResetDefaults = () => {
    playClick();
    setResources(INITIAL_RESOURCES);
    setActiveCategory('All');
    setSearchQuery('');
  };

  return (
    <div
      className={`flex-1 overflow-y-auto ${
        isCream ? 'bg-[#EFE1C6] text-[#221C16]' : 'bg-[#121017] text-[#ECECEE]'
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* MINIMAL HEADER */}
        <header
          className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b ${
            isCream ? 'border-[#2B241C]/35' : 'border-[#EBE4D6]/15'
          }`}
        >
          <div className="space-y-1">
            <div
              className={`flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest ${
                isCream ? 'text-[#9E5B14]' : 'text-[#F3C64F]'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
              </svg>
              <span>
                {i18n.kicker} · {resources.length} LINKS
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">{i18n.title}</h1>
            <p className="text-xs sm:text-sm opacity-75 max-w-2xl">{i18n.sub}</p>
          </div>

          {userTier !== 'kid' && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowAddModal(true);
                }}
                className={`px-3.5 py-2 border font-mono text-xs font-bold uppercase flex items-center gap-1.5 transition-colors ${
                  isCream
                    ? 'border-[#2B241C]/65 bg-[#E6C25A]/70 text-[#221C16] hover:bg-[#E6C25A]'
                    : 'border-[#F3C64F] bg-[#F3C64F] text-[#141218] hover:bg-[#F7D774]'
                }`}
              >
                <span>{i18n.add}</span>
              </button>
            </div>
          )}
        </header>

        {/* SEARCH & CATEGORY FILTERS */}
        <div className="space-y-3">
          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 opacity-50 absolute left-3.5 top-1/2 -translate-y-1/2 fill-none stroke-current"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={i18n.search}
              className={`w-full pl-10 pr-9 py-2 border text-xs sm:text-sm focus:outline-none transition-colors ${
                isCream
                  ? 'bg-[#F6EBD4] border-[#2B241C]/40 text-[#221C16] placeholder:text-[#221C16]/45 focus:border-[#2B241C]'
                  : 'bg-[#17151E] border-[#EBE4D6]/20 text-[#F2ECE1] placeholder:text-[#F2ECE1]/40 focus:border-[#F3C64F]'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 font-mono text-xs"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <nav className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              const count =
                cat === 'All'
                  ? resources.length
                  : cat === 'Saved'
                  ? savedCount
                  : resources.filter((r) => r.category === cat).length;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playClick();
                    setActiveCategory(cat);
                  }}
                  className={`px-3 py-1.5 border font-mono text-[11px] whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? isCream
                        ? 'bg-[#D7C094] border-[#2B241C]/65 text-[#221C16] font-bold'
                        : 'bg-[#F3C64F]/20 border-[#F3C64F] text-[#F3C64F] font-bold'
                      : isCream
                      ? 'border-[#2B241C]/25 opacity-75 hover:opacity-100'
                      : 'border-[#EBE4D6]/15 opacity-70 hover:opacity-100 hover:border-[#EBE4D6]/35'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="text-[10px] opacity-65">{count}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* MINIMAL LINK CARDS GRID */}
        <main>
          {filteredResources.length === 0 ? (
            <div
              className={`py-14 text-center border border-dashed space-y-3 ${
                isCream ? 'border-[#2B241C]/35' : 'border-[#EBE4D6]/20'
              }`}
            >
              <p className="text-xs sm:text-sm opacity-75">{i18n.empty}</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="px-3.5 py-1.5 text-xs font-mono border border-current/35 hover:border-current"
              >
                {i18n.resetFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredResources.map((item) => (
                <article
                  key={item.id}
                  className={`relative group border p-4 sm:p-5 flex flex-col justify-between transition-colors ${
                    isCream
                      ? 'bg-[#F6EBD4]/90 border-[#2B241C]/40 hover:border-[#2B241C]'
                      : 'bg-[#17151F]/90 border-[#EBE4D6]/20 hover:border-[#F3C64F]/65'
                  }`}
                >
                  <ArchitecturalCrosshairs isDark={!isCream} arm={4} />
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <a
                          href={sanitizeHttpUrl(item.url) || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`text-sm sm:text-base font-semibold transition-colors inline-flex items-center gap-1.5 ${
                            isCream ? 'group-hover:text-[#9E5B14]' : 'group-hover:text-[#F3C64F]'
                          }`}
                        >
                          <span className="truncate">{item.title}</span>
                          <span className="font-mono text-xs opacity-50 group-hover:opacity-100">↗</span>
                        </a>
                        <div className="flex items-center gap-1.5 text-[11px] font-mono opacity-60 mt-0.5 truncate">
                          <span>●</span>
                          <span className="truncate">{item.domain}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleSave(item.id)}
                          title={item.saved ? 'Remove bookmark' : 'Save bookmark'}
                          className={`px-2 py-1 border font-mono text-[10px] transition-colors ${
                            item.saved
                              ? isCream
                                ? 'border-[#9E5B14] bg-[#E6C25A]/45 text-[#221C16] font-bold'
                                : 'border-[#F3C64F] bg-[#F3C64F]/15 text-[#F3C64F] font-bold'
                              : 'border-current/20 opacity-60 hover:opacity-100'
                          }`}
                        >
                          {item.saved ? '★ SAVED' : '☆ SAVE'}
                        </button>
                        {userTier !== 'kid' && (
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title="Delete link"
                            className="px-1.5 py-1 border border-current/20 font-mono text-[10px] opacity-55 hover:opacity-100 hover:text-rose-400 hover:border-rose-400/50 transition-colors"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm opacity-80 leading-relaxed">{item.description}</p>
                  </div>

                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 pt-3 mt-4 border-t ${
                      isCream ? 'border-[#2B241C]/20' : 'border-[#EBE4D6]/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-mono opacity-70 uppercase">{item.category}</span>
                      {item.offlinePillar && (
                        <span
                          className={`px-1.5 py-0.5 border font-mono text-[9px] uppercase ${
                            isCream
                              ? 'border-[#2F6F4E]/45 text-[#2F6F4E]'
                              : 'border-[#4ECDC4]/40 text-[#4ECDC4]'
                          }`}
                          title="Mazzaroth offline counterpart pillar"
                        >
                          OFFLINE → {item.offlinePillar}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {item.tags.slice(0, 3).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setSearchQuery(tag)}
                          className={`px-1.5 py-0.5 border text-[10px] font-mono opacity-75 hover:opacity-100 ${
                            isCream ? 'border-[#2B241C]/25 bg-[#EAD9B7]/60' : 'border-[#EBE4D6]/15 bg-[#121017]'
                          }`}
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>

        {/* SUBTLE FOOTER */}
        <footer
          className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 text-xs font-mono opacity-70 ${
            isCream ? 'border-[#2B241C]/25' : 'border-[#EBE4D6]/15'
          }`}
        >
          <span>{i18n.localNote}</span>
          {userTier !== 'kid' && (
            <button
              type="button"
              onClick={handleResetDefaults}
              className="underline underline-offset-4 hover:opacity-100"
            >
              ↺ {i18n.restore}
            </button>
          )}
        </footer>
      </div>

      {/* MINIMAL ADD LINK MODAL */}
      {showAddModal && (
        <div
          onClick={() => setShowAddModal(false)}
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddLink}
            className={`relative w-full max-w-md border p-6 space-y-4 shadow-2xl ${
              isCream ? 'bg-[#F6EBD4] border-[#2B241C] text-[#221C16]' : 'bg-[#17151F] border-[#EBE4D6]/35 text-[#F2ECE1]'
            }`}
          >
            <ArchitecturalCrosshairs isDark={!isCream} arm={5} />
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider">{i18n.modalTitle}</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="opacity-70 hover:opacity-100 font-mono text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-mono uppercase opacity-75 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Bartosz Ciechanowski"
                  className="w-full px-3 py-2 bg-transparent border border-current/30 focus:outline-none focus:border-[#F3C64F]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase opacity-75 mb-1">URL (https://)</label>
                <input
                  type="text"
                  required
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono focus:outline-none focus:border-[#F3C64F]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase opacity-75 mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as Exclude<ResourceCategory, 'All' | 'Saved'>)
                  }
                  className={`w-full px-3 py-2 border border-current/30 focus:outline-none ${
                    isCream ? 'bg-[#EFE1C6] text-[#221C16]' : 'bg-[#121017] text-[#F2ECE1]'
                  }`}
                >
                  {CATEGORIES.filter((c) => c !== 'All' && c !== 'Saved').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-mono uppercase opacity-75 mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="What is this site great for?"
                  className="w-full px-3 py-2 bg-transparent border border-current/30 focus:outline-none focus:border-[#F3C64F]"
                />
              </div>

              <div>
                <label className="block font-mono uppercase opacity-75 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder="physics, interactive, guide"
                  className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono focus:outline-none focus:border-[#F3C64F]"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2 font-mono text-xs">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-3.5 py-1.5 border border-current/25 opacity-80 hover:opacity-100 uppercase"
              >
                {i18n.cancel}
              </button>
              <button
                type="submit"
                className={`px-4 py-1.5 border font-bold uppercase ${
                  isCream
                    ? 'border-[#2B241C] bg-[#E6C25A] text-[#221C16]'
                    : 'border-[#F3C64F] bg-[#F3C64F] text-[#141218]'
                }`}
              >
                {i18n.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ResourceDirectoryWorkspace;
