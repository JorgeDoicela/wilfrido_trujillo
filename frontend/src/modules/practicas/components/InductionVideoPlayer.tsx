import { useState } from 'react';
import {
  CheckCircle2,
  Lock,
  ArrowRight,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { workspacesApi } from '@/shared/api/workspaces.api';

interface InductionVideoPlayerProps {
  workspaceId: string;
  videoUrl?: string | null;
  videoTitle?: string;
  initialWatched?: boolean;
  onInductionComplete?: () => void;
  onProceedToTest?: () => void;
}

function getYoutubeEmbedUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    if (url.hostname.includes('youtube.com')) {
      const v = url.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}?rel=0`;
    }
    if (url.hostname === 'youtu.be') {
      const id = url.pathname.replace('/', '');
      if (id) return `https://www.youtube.com/embed/${id}?rel=0`;
    }
  } catch {
    return null;
  }
  return null;
}

export function InductionVideoPlayer({
  workspaceId,
  videoUrl,
  videoTitle = 'Inducción Oficial y Normativa RRA',
  initialWatched = false,
  onInductionComplete,
  onProceedToTest,
}: InductionVideoPlayerProps) {
  const [localWatched, setLocalWatched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isWatched = initialWatched || localWatched;
  const resolvedSuccessMessage =
    successMessage ||
    (initialWatched ? 'Inducción completada y registrada en tu expediente.' : null);

  const embedUrl = getYoutubeEmbedUrl(videoUrl);

  const handleConfirmInduction = async () => {
    setErrorMessage(null);
    try {
      setIsSubmitting(true);
      await workspacesApi.completeInduction(workspaceId);
      setLocalWatched(true);
      setSuccessMessage('Inducción registrada correctamente en tu expediente académico.');
      onInductionComplete?.();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string | string[] } } };
      const msg = error.response?.data?.message;
      setErrorMessage(
        Array.isArray(msg)
          ? msg.join(', ')
          : msg || 'No se pudo registrar la inducción. Verifica que estés inscrito en este espacio.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/[0.04] p-3.5 rounded-xl border border-white/10 backdrop-blur-md">
        <div>
          <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider block mb-0.5">
            Paso 01 Obligatorio
          </span>
          <h4 className="text-sm font-semibold text-white">{videoTitle}</h4>
          <p className="text-xs text-ink-muted mt-0.5">
            Visualiza el material de inducción y confirma su cumplimiento para habilitar la evaluación normativa.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {isWatched ? (
            <span className="ui-badge ui-badge-success font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Inducción Validada
            </span>
          ) : (
            <span className="ui-badge ui-badge-warning font-semibold">
              <Lock className="w-3.5 h-3.5" /> Pendiente
            </span>
          )}
        </div>
      </div>

      {embedUrl ? (
        <div className="relative aspect-video rounded-xl overflow-hidden border border-white/15 bg-black">
          <iframe
            src={embedUrl}
            title={videoTitle}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      ) : videoUrl ? (
        <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-3">
          <span className="text-xs text-ink-muted truncate">{videoUrl}</span>
          <a
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ui-btn ui-btn-secondary text-xs h-8 px-3 shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Abrir video
          </a>
        </div>
      ) : (
        <div className="p-5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-ink-muted">
          No hay un enlace de video configurado para este espacio. Puedes confirmar la lectura de las directrices para continuar.
        </div>
      )}

      {errorMessage && (
        <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!isWatched ? (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void handleConfirmInduction()}
            className="ui-btn ui-btn-primary text-xs h-9 px-4"
          >
            {isSubmitting ? 'Registrando...' : 'Confirmar inducción completada'}
          </button>
        </div>
      ) : (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/25 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="text-xs text-emerald-200 font-semibold">
              {resolvedSuccessMessage || 'Inducción completada y validada.'}
            </span>
          </div>

          {onProceedToTest && (
            <button
              type="button"
              onClick={onProceedToTest}
              className="ui-btn ui-btn-primary text-xs h-8 px-3 whitespace-nowrap"
            >
              Continuar al Test Normativo <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
