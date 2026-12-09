import { useEffect, useMemo, useState } from 'react';
import { Download, Film, Heart, Lock, Play, Share2, Trash2, X } from 'lucide-react';
import { Translations } from '../i18n';
import { getLanguageMeta } from '../i18n/languages';
import { Language, MemoryCategory, StoredMemory } from '../types';
import { deleteMemory, downloadBlob, shareBlob, updateMemory } from '../lib/storage';
import { FestiveMascot } from './FestiveArt';

interface MemoriesViewProps {
  t: Translations;
  lang: Language;
  memories: StoredMemory[];
  onRefresh: () => void;
  onOpenNightMovie: () => void;
}

type MemoryFilter = 'all' | 'favorites' | MemoryCategory;

export function MemoriesView({
  t,
  lang,
  memories,
  onRefresh,
  onOpenNightMovie,
}: MemoriesViewProps) {
  const [filter, setFilter] = useState<MemoryFilter>('all');
  const [activeMemory, setActiveMemory] = useState<StoredMemory | null>(null);
  const [activeMediaUrl, setActiveMediaUrl] = useState<string>('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [lockedNotice, setLockedNotice] = useState<string>('');

  useEffect(() => {
    if (!activeMemory) {
      setActiveMediaUrl('');
      return;
    }
    const url = URL.createObjectURL(activeMemory.blob);
    setActiveMediaUrl(url);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMemory(null);
        setConfirmDeleteId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      URL.revokeObjectURL(url);
    };
  }, [activeMemory]);

  const filterButtons: { id: MemoryFilter; label: string }[] = [
    { id: 'all', label: t.memories.all },
    { id: 'favorites', label: t.memories.favoritesOnly },
    { id: 'game', label: t.memories.categories.game },
    { id: 'countdown', label: t.memories.categories.countdown },
    { id: 'friends', label: t.memories.categories.friends },
    { id: 'couples', label: t.memories.categories.couples },
    { id: 'farewell', label: t.memories.categories.farewell },
    { id: 'hopes', label: t.memories.categories.hopes },
    { id: 'photo', label: t.memories.categories.photo },
    { id: 'capsule', label: t.memories.categories.capsule },
    { id: 'movie', label: t.memories.categories.movie },
  ];

  const filtered = useMemo(() => {
    return memories.filter((m) => {
      if (filter === 'all') return true;
      if (filter === 'favorites') return m.favorite;
      return m.category === filter;
    });
  }, [filter, memories]);

  // Group chronologically by date for timeline presentation
  const groupedByDate = useMemo(() => {
    const groups: { dateLabel: string; items: StoredMemory[] }[] = [];
    const map = new Map<string, StoredMemory[]>();
    const locale = getLanguageMeta(lang).locale;
    for (const item of filtered) {
      const label = new Date(item.createdAt).toLocaleDateString(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      if (!map.has(label)) {
        const list: StoredMemory[] = [];
        map.set(label, list);
        groups.push({ dateLabel: label, items: list });
      }
      map.get(label)!.push(item);
    }
    return groups;
  }, [filtered, lang]);

  const handleToggleFavorite = async (mem: StoredMemory) => {
    const nextFav = !mem.favorite;
    await updateMemory(mem.id, { favorite: nextFav });
    if (activeMemory?.id === mem.id) {
      setActiveMemory({ ...mem, favorite: nextFav });
    }
    onRefresh();
  };

  const handleDelete = async (id: string) => {
    await deleteMemory(id);
    setConfirmDeleteId(null);
    if (activeMemory?.id === id) {
      setActiveMemory(null);
    }
    onRefresh();
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 pt-6 pb-28 md:pb-16">
      {/* Patterned Midnight-Snow Header */}
      <section className="relative rounded-[28px] overflow-hidden pattern-dots-midnight text-white p-6 sm:p-9 mb-7 hero-stage-depth">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight">
              {t.memories.title}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-white/85 font-medium">
              {t.memories.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenNightMovie}
            className="min-h-[48px] px-5 rounded-2xl btn-primary-festive text-white text-xs font-display font-bold flex items-center justify-center gap-2 whitespace-nowrap self-start sm:self-auto"
          >
            <Film className="w-4 h-4 text-[#F5C833]" />
            <span>{t.nightMovie.title}</span>
          </button>
        </div>
      </section>

      {/* Segmented Category Filter Row */}
      <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#EFEAE0]/90 border border-[#E5DEC9] overflow-x-auto">
        {filterButtons.map((btn) => {
          const active = filter === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-[#141926] shadow-xs'
                  : 'text-[#5A6275] hover:text-[#141926]'
              }`}
            >
              {btn.label}
            </button>
          );
        })}
      </div>

      {lockedNotice && (
        <div className="mt-4 px-4 py-3 rounded-2xl surface-card border-[#C81D34]/30 text-xs font-semibold text-[#141926] flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 min-w-0">
            <Lock className="w-4 h-4 text-[#C81D34] shrink-0" />
            <span className="break-words">{lockedNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setLockedNotice('')}
            aria-label={t.camera.close}
            className="text-[#667085] hover:text-[#141926] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Empty State or Date-Based Timeline */}
      {groupedByDate.length === 0 ? (
        <div className="mt-8 py-14 px-6 rounded-3xl surface-card text-center">
          <div className="flex justify-center mb-4">
            <FestiveMascot kind="gift" className="w-24 h-24 animate-float-slow" />
          </div>
          <h2 className="font-display text-xl font-extrabold text-[#141926]">
            {t.memories.emptyTitle}
          </h2>
          <p className="mt-2 text-sm text-[#667085] max-w-md mx-auto">
            {t.memories.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {groupedByDate.map((group) => (
            <section key={group.dateLabel}>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="font-display text-base font-extrabold text-[#151926]">
                  {group.dateLabel}
                </h2>
                <div className="flex-1 h-px bg-[#E5E1D8]" />
                <span className="font-mono text-xs font-bold text-[#667085] tabular-nums">
                  {group.items.length}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                {group.items.map((mem) => {
                  const isLockedCapsule =
                    mem.category === 'capsule' &&
                    mem.unlockAt &&
                    mem.unlockAt > Date.now() &&
                    !mem.unlockedEarly;

                  return (
                    <button
                      key={mem.id}
                      type="button"
                      onClick={() => {
                        if (isLockedCapsule) {
                          const dateStr = new Date(mem.unlockAt!).toLocaleDateString(
                            getLanguageMeta(lang).locale
                          );
                          setLockedNotice(
                            `${mem.title} · ${t.timeCapsule.lockedUntil}: ${dateStr} — ${t.timeCapsule.unlockEarly}`
                          );
                          return;
                        }
                        setLockedNotice('');
                        setActiveMemory(mem);
                      }}
                      className="group relative aspect-[9/16] rounded-3xl overflow-hidden surface-card hover:border-[#C81D34] text-start transition-all hover:-translate-y-0.5 hover:shadow-md"
                    >
                      {mem.thumbnailDataUrl && !isLockedCapsule ? (
                        <img
                          src={mem.thumbnailDataUrl}
                          alt={mem.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#151926] p-4 text-center">
                          {isLockedCapsule ? (
                            <>
                              <Lock className="w-7 h-7 text-[#F2C200] mb-2" />
                              <span className="text-xs text-white/80 font-medium">
                                {new Date(mem.unlockAt!).toLocaleDateString(
                                  getLanguageMeta(lang).locale
                                )}
                              </span>
                            </>
                          ) : (
                            <Play className="w-8 h-8 text-[#F2C200]" />
                          )}
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
                        <p className="text-sm font-bold text-white truncate">{mem.title}</p>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/80 tabular-nums">
                          <span className="truncate">{t.memories.categories[mem.category]}</span>
                          {mem.durationSec && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{mem.durationSec}s</span>
                            </>
                          )}
                        </div>
                      </div>

                      {mem.favorite && (
                        <Heart className="w-4 h-4 fill-[#EF4444] text-[#EF4444] absolute top-3 end-3 drop-shadow" />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Playback / Lightbox Modal */}
      {activeMemory && activeMediaUrl && (
        <div className="fixed inset-0 z-50 bg-[#F7F5F0] text-[#151926] flex flex-col overflow-y-auto">
          <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E5E1D8] px-4 sm:px-8 h-14 shrink-0 flex items-center justify-between gap-3">
            <span className="font-display font-extrabold text-sm sm:text-base uppercase truncate">
              {activeMemory.title}
            </span>
            <button
              type="button"
              onClick={() => {
                setActiveMemory(null);
                setConfirmDeleteId(null);
              }}
              aria-label={t.camera.close}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#667085] hover:text-[#151926] shrink-0"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-8 py-6 pb-10 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
            <div className="flex justify-center">
              <div className="w-full max-w-[300px] sm:max-w-[340px] max-h-[60dvh] lg:max-h-[78dvh] aspect-[9/16] rounded-3xl overflow-hidden bg-[#151926] border border-[#E5E1D8] shadow-xl flex items-center justify-center">
                {activeMemory.mediaType === 'video' ? (
                  <video
                    src={activeMediaUrl}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  <img
                    src={activeMediaUrl}
                    alt={activeMemory.title}
                    className="w-full h-full object-contain bg-[#151926]"
                  />
                )}
              </div>
            </div>

            <div className="w-full max-w-md mx-auto lg:mx-0 bg-white border border-[#E5E1D8] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
              <div>
                <h3 className="font-display text-2xl font-extrabold text-[#151926] break-words">
                  {activeMemory.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#667085] tabular-nums">
                  {t.memories.categories[activeMemory.category]} ·{' '}
                  {new Date(activeMemory.createdAt).toLocaleString(getLanguageMeta(lang).locale)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(activeMemory)}
                  className={`min-h-[46px] px-3 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    activeMemory.favorite
                      ? 'bg-[#FEF2F2] border-[#C21F35] text-[#C21F35]'
                      : 'bg-[#F7F5F0] border-[#E5E1D8] text-[#151926] hover:border-[#CFCAC0]'
                  }`}
                >
                  <Heart className={`w-4 h-4 shrink-0 ${activeMemory.favorite ? 'fill-[#C21F35] text-[#C21F35]' : 'text-[#C21F35]'}`} />
                  <span className="truncate">{t.memories.favorite}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    shareBlob(activeMemory.blob, activeMemory.title, activeMemory.mimeType)
                  }
                  className="min-h-[46px] px-3 rounded-2xl bg-[#F7F5F0] border border-[#E5E1D8] text-[#151926] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 hover:border-[#CFCAC0]"
                >
                  <Share2 className="w-4 h-4 text-[#15994E] shrink-0" />
                  <span className="truncate">{t.memories.share}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  downloadBlob(activeMemory.blob, activeMemory.title, activeMemory.mimeType)
                }
                className="w-full min-h-[52px] px-4 rounded-2xl btn-primary-festive text-white text-sm font-display font-extrabold flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-[#F5C833]" />
                <span>{t.memories.download}</span>
              </button>

              {confirmDeleteId === activeMemory.id ? (
                <div className="p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] space-y-3">
                  <p className="text-xs font-medium text-[#7F1D1D]">{t.memories.deleteConfirm}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[40px] rounded-xl bg-white border border-[#E5E1D8] text-xs font-bold text-[#151926]"
                    >
                      {t.memories.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(activeMemory.id)}
                      className="min-h-[40px] rounded-xl bg-[#C21F35] text-xs font-bold text-white"
                    >
                      {t.memories.confirmDelete}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(activeMemory.id)}
                  className="w-full min-h-[44px] rounded-xl text-[#C21F35] hover:bg-[#FEF2F2] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>{t.memories.confirmDelete}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
