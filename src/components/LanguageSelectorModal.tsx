import React, { useEffect } from 'react';
import { Check, Globe, X } from 'lucide-react';
import { Language } from '../types';
import { SUPPORTED_LANGUAGES, Translations } from '../i18n';

interface LanguageSelectorModalProps {
  open: boolean;
  lang: Language;
  t: Translations;
  onSelect: (lang: Language) => void;
  onClose: () => void;
  gameCount?: number;
}

export const LanguageSelectorModal: React.FC<LanguageSelectorModalProps> = ({
  open,
  lang,
  t,
  onSelect,
  onClose,
  gameCount,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B121F]/65 backdrop-blur-md p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.languagePicker.title}
    >
      <div
        className="w-full max-w-[448px] max-h-[85vh] flex flex-col rounded-[28px] bg-[#FFFDF8] border border-[#E6DFD1] shadow-[0_24px_60px_rgba(20,25,38,0.28)] overflow-hidden animate-view-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-[#DDD5C4] mx-auto mt-2.5 sm:hidden shrink-0" aria-hidden="true" />
        <div className="px-5 pt-4 sm:pt-5 pb-4 border-b border-[#EFEAE0] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#C81D34]">
              <Globe className="w-3.5 h-3.5" />
              <span dir="ltr">00:00 · {SUPPORTED_LANGUAGES.length}</span>
            </div>
            <h2 className="mt-1 font-display text-[21px] font-black text-[#141926] leading-tight">
              {t.languagePicker.title}
            </h2>
            <p className="mt-1 text-[12px] text-[#5C6475] leading-snug font-medium">
              {gameCount===undefined?t.languagePicker.subtitle:t.languagePicker.subtitle.replace(/32|٣٢/g,()=>new Intl.NumberFormat(lang,{useGrouping:false}).format(gameCount))}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.languagePicker.close}
            className="shrink-0 w-9 h-9 rounded-full bg-[#F8F5EE] border border-[#E6DFD1] text-[#141926] flex items-center justify-center hover:bg-[#EFEAE0] active:scale-95 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto grid grid-cols-2 gap-2.5">
          {SUPPORTED_LANGUAGES.map((item) => {
            const active = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  onSelect(item.code);
                  onClose();
                }}
                dir={item.dir}
                className={`group relative flex items-center justify-between gap-2.5 rounded-[18px] px-3.5 py-3 text-start border transition-all active:scale-[0.98] ${
                  active
                    ? 'bg-gradient-to-b from-[#D6223A] to-[#B7162C] border-[#961224] text-white shadow-[0_8px_18px_rgba(200,29,52,0.28)]'
                    : 'surface-card text-[#141926] hover:border-[#C81D34]/45'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    dir="ltr"
                    className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-[11px] font-black tracking-wider ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[#F4EEE2] text-[#0F7E4E]'
                    }`}
                  >
                    {item.shortLabel}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[14px] font-extrabold leading-tight truncate">
                      {item.nativeName}
                    </div>
                    <div
                      className={`text-[11px] font-medium leading-tight truncate mt-0.5 ${
                        active ? 'text-white/80' : 'text-[#5C6475]'
                      }`}
                    >
                      {item.englishName}
                    </div>
                  </div>
                </div>
                {active && (
                  <span className="shrink-0 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
