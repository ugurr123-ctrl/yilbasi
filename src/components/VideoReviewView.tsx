import { useEffect, useState } from 'react';
import { AlertCircle, BookmarkCheck, Check, Download, RotateCcw, Share2, X } from 'lucide-react';
import { Translations } from '../i18n';
import { MemoryCategory, RecordingResult, StoredMemory, GameId } from '../types';
import { downloadBlob, getReadableFormat, saveMemory, shareBlob } from '../lib/storage';

interface VideoReviewViewProps {
  t: Translations;
  recording: RecordingResult;
  title: string;
  subtitle?: string;
  category: MemoryCategory;
  gameId?: GameId;
  unlockAt?: number;
  recipient?: string;
  autoSaved?: boolean;
  onPlayAgain?: () => void;
  onClose: () => void;
  onMemorySaved: () => void;
}

export function VideoReviewView({
  t,
  recording,
  title,
  subtitle,
  category,
  gameId,
  unlockAt,
  recipient,
  autoSaved = false,
  onPlayAgain,
  onClose,
  onMemorySaved,
}: VideoReviewViewProps) {
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [saved, setSaved] = useState<boolean>(autoSaved);
  const [saving, setSaving] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');
  const [saveError, setSaveError] = useState<string>('');

  useEffect(() => {
    const url = URL.createObjectURL(recording.blob);
    setVideoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [recording.blob]);

  const handleSave = async () => {
    if (saved || saving) return;
    setSaving(true);
    setSaveError('');
    try {
      const memory: StoredMemory = {
        id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        subtitle,
        category,
        mediaType: 'video',
        mimeType: recording.mimeType,
        blob: recording.blob,
        thumbnailDataUrl: recording.thumbnailDataUrl,
        durationSec: recording.durationSec,
        createdAt: Date.now(),
        favorite: false,
        gameId,
        unlockAt,
        recipient,
      };
      await saveMemory(memory);
      setSaved(true);
      setFeedback(t.camera.savedToast);
      onMemorySaved();
    } catch {
      setSaveError(t.camera.lowStorageWarning);
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    await shareBlob(recording.blob, title, recording.mimeType);
  };

  const handleDownload = () => {
    downloadBlob(recording.blob, title, recording.mimeType);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F8F5EE] text-[#141926] flex flex-col overflow-y-auto animate-view-enter">
      {/* Compact sticky top header so video controls are NEVER overlapped */}
      <header className="sticky top-0 z-20 h-14 bg-[#FFFDF9]/90 backdrop-blur-xl border-b border-[#E6DFD1] px-4 sm:px-8 flex items-center justify-between shrink-0">
        <span className="font-display font-extrabold text-sm sm:text-base uppercase tracking-tight truncate pe-3">
          {t.camera.reviewTitle}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.camera.close}
          className="min-w-[44px] min-h-[44px] -me-2 rounded-full flex items-center justify-center text-[#5C6475] hover:text-[#141926] transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </header>

      {/* Non-overlapping responsive review layout: video preview + action card */}
      <div className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-8 py-6 pb-safe flex flex-col lg:flex-row items-center lg:items-center justify-center gap-6 lg:gap-10">
        {/* 9:16 Video Playback with fully accessible native controls */}
        <div className="w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[360px] max-h-[56dvh] lg:max-h-[82dvh] aspect-[9/16] rounded-3xl bg-black overflow-hidden shadow-[0_20px_44px_rgba(20,25,38,0.22)] border border-[#E6DFD1] flex items-center justify-center shrink-0">
          {videoUrl && (
            <video
              src={videoUrl}
              controls
              autoPlay
              loop
              playsInline
              className="w-full h-full object-contain bg-black"
            />
          )}
        </div>

        {/* Action Card */}
        <div className="surface-card w-full max-w-md lg:w-96 p-5 sm:p-6 rounded-3xl flex flex-col gap-4">
          <div className="min-w-0">
            <h3 className="font-display text-xl sm:text-2xl font-black text-[#141926] break-words">
              {title}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5C6475] tabular-nums">
              <span>{recording.durationSec}s</span>
              <span aria-hidden="true">·</span>
              <span>{getReadableFormat(recording.mimeType)}</span>
              <span aria-hidden="true">·</span>
              <span>9:16</span>
            </div>
            {feedback && (
              <p className="mt-2.5 text-xs font-bold text-[#0F7E4E] flex items-center gap-1.5">
                <Check className="w-4 h-4 shrink-0" />
                <span>{feedback}</span>
              </p>
            )}
            {saveError && (
              <p className="mt-2.5 text-xs font-semibold text-[#C81D34] flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{saveError}</span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saved || saving}
            className={`w-full min-h-[54px] px-5 py-3 rounded-2xl font-display font-extrabold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap ${
              saved
                ? 'bg-[#0F7E4E] text-white shadow-[0_6px_16px_rgba(15,126,78,0.22)]'
                : 'btn-primary-festive'
            }`}
          >
            {saved ? <Check className="w-4 h-4" /> : <BookmarkCheck className="w-4 h-4 text-[#F5C833]" />}
            <span>{saved ? t.camera.savedToast : t.camera.saveToMemories}</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className="min-h-[48px] px-3 py-2.5 rounded-2xl bg-[#F8F5EE] border border-[#E6DFD1] text-[#141926] text-xs sm:text-sm font-bold hover:border-[#CFC7B7] active:scale-[0.98] flex items-center justify-center gap-1.5 whitespace-nowrap transition-all"
            >
              <Share2 className="w-4 h-4 text-[#0F7E4E] shrink-0" />
              <span className="truncate">{t.camera.shareVideo}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="min-h-[48px] px-3 py-2.5 rounded-2xl bg-[#F8F5EE] border border-[#E6DFD1] text-[#141926] text-xs sm:text-sm font-bold hover:border-[#CFC7B7] active:scale-[0.98] flex items-center justify-center gap-1.5 whitespace-nowrap transition-all"
            >
              <Download className="w-4 h-4 text-[#C81D34] shrink-0" />
              <span className="truncate">{t.camera.downloadVideo}</span>
            </button>
          </div>

          {onPlayAgain && (
            <button
              type="button"
              onClick={onPlayAgain}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl btn-ink-tactile text-sm font-display font-bold flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.camera.playAgain}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
