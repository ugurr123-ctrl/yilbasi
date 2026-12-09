import { Camera, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { Translations } from '../i18n';
import { FestiveMascot } from './FestiveArt';

interface CameraPermissionGateProps {
  t: Translations;
  status: 'prompt' | 'denied';
  onRequest: () => void;
  onUsePreview: () => void;
  onClose: () => void;
}

export function CameraPermissionGate({
  t,
  status,
  onRequest,
  onUsePreview,
  onClose,
}: CameraPermissionGateProps) {
  const isDenied = status === 'denied';

  return (
    <div className="fixed inset-0 z-50 bg-[#F8F5EE] text-[#141926] flex flex-col items-center justify-center px-6 animate-view-enter">
      <button
        type="button"
        onClick={onClose}
        aria-label={t.camera.close}
        className="surface-card absolute top-5 end-5 w-11 h-11 rounded-full flex items-center justify-center text-[#141926] hover:bg-[#EFEAE0] active:scale-95 transition-all"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="surface-card w-full max-w-md rounded-[32px] p-7 sm:p-8 text-center">
        <div className="w-32 h-32 mx-auto mb-5 rounded-3xl pattern-dots-red flex items-center justify-center shadow-[0_14px_28px_rgba(200,29,52,0.22)]">
          <FestiveMascot kind="camera" className="w-24 h-24" />
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-black text-[#141926] tracking-tight text-balance">
          {isDenied ? t.camera.permissionDeniedTitle : t.camera.permissionTitle}
        </h2>

        <p className="mt-3 text-sm sm:text-base text-[#545D70] leading-relaxed font-medium">
          {isDenied ? t.camera.permissionDeniedDesc : t.camera.permissionDesc}
        </p>

        <div className="mt-7 flex flex-col gap-3">
          <button
            type="button"
            onClick={onRequest}
            className="w-full min-h-[54px] px-6 py-3.5 rounded-2xl btn-primary-festive font-display font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {isDenied ? <RefreshCw className="w-4 h-4 text-[#F5C833]" /> : <Camera className="w-4 h-4 text-[#F5C833]" />}
            <span>{isDenied ? t.camera.retryPermission : t.camera.allowAccess}</span>
          </button>

          {isDenied && (
            <button
              type="button"
              onClick={onUsePreview}
              className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl btn-ink-tactile font-display font-bold text-sm whitespace-nowrap"
            >
              {t.camera.usePreviewCanvas}
            </button>
          )}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold text-[#5C6475]">
          <ShieldCheck className="w-4 h-4 text-[#0F7E4E]" />
          <span>{t.camera.recordingSavedLocally}</span>
        </div>
      </div>
    </div>
  );
}
