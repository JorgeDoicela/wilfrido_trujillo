import { useState, useEffect } from 'react';
import {
  QrCode,
  Copy,
  Check,
  ExternalLink,
  Star,
  Users,
} from 'lucide-react';
import { eventsApi } from '../api/events.api';
import {
  Modal,
  ModalHeader,
  ModalTitle,
  ModalContent,
  ModalFooter,
} from '@/shared/components/ui/Modal';
import { Button } from '@/shared/components/ui/Button';
import type { FeedbackSummary } from '@/shared/types/event.types';

interface EventQrShareModalProps {
  isOpen: boolean;
  workspaceId: string;
  workspaceTitle: string;
  accessCode: string;
  onClose: () => void;
  onOpenPublicPortal: (code: string) => void;
}

export function EventQrShareModal({
  isOpen,
  workspaceId,
  workspaceTitle,
  accessCode,
  onClose,
  onOpenPublicPortal,
}: EventQrShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [metrics, setMetrics] = useState<FeedbackSummary | null>(null);
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(false);

  const publicUrl = `${window.location.origin}/#/eventos/${accessCode}`;
  const qrImageUrl = `/api/events/public/${encodeURIComponent(accessCode)}/qr`;

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    const loadMetrics = async () => {
      try {
        setIsLoadingMetrics(true);
        const data = await eventsApi.getFeedbackSummary(workspaceId);
        if (active) setMetrics(data);
      } catch {
        if (active) setMetrics(null);
      } finally {
        if (active) setIsLoadingMetrics(false);
      }
    };

    void loadMetrics();
    return () => {
      active = false;
    };
  }, [isOpen, workspaceId]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="lg">
      <ModalHeader onClose={onClose}>
        <div className="h-9 w-9 rounded-xl bg-white/10 border border-white/20 text-white flex items-center justify-center flex-shrink-0">
          <QrCode className="w-5 h-5" />
        </div>
        <div>
          <ModalTitle>Portal QR y Asistentes</ModalTitle>
          <p className="text-xs text-ink-muted font-normal">
            {workspaceTitle} · Código: {accessCode}
          </p>
        </div>
      </ModalHeader>

      <ModalContent className="space-y-4">
        {/* Código QR Real generado en backend */}
        <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-6 text-center flex flex-col items-center backdrop-blur-md">
          <div className="h-48 w-48 rounded-2xl bg-white p-2 shadow-xl flex items-center justify-center overflow-hidden">
            <img
              src={qrImageUrl}
              alt={`Código QR para ${accessCode}`}
              className="w-full h-full object-contain"
            />
          </div>

          <p className="text-xs text-white font-semibold mt-3">
            Código QR de acceso para asistentes ({accessCode})
          </p>
          <p className="text-[11px] text-ink-muted max-w-xs mt-0.5">
            Escanea con la cámara del dispositivo para descargar materiales y registrar asistencia.
          </p>
        </div>

        {/* Enlace Directo */}
        <div>
          <span className="block text-xs font-semibold text-ink-muted mb-1.5">
            Enlace Web Directo
          </span>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={publicUrl}
              className="ui-input font-mono select-all text-xs"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleCopyLink}
              className="gap-1.5 whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copiado' : 'Copiar'}
            </Button>
          </div>
        </div>

        {/* Resumen Real de Satisfacción */}
        {!isLoadingMetrics && metrics && metrics.totalResponses > 0 && (
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-4 backdrop-blur-md">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
              <span className="text-xs font-bold text-white">
                Satisfacción registrada
              </span>
              <span className="text-[11px] text-ink-muted flex items-center gap-1">
                <Users className="w-3 h-3" /> {metrics.totalResponses} respuestas
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white/[0.03] p-2.5 rounded-xl border border-white/10">
                <span className="text-[10px] text-ink-muted block">General</span>
                <div className="text-sm font-bold text-amber-300 flex items-center justify-center gap-1 mt-0.5">
                  <Star className="w-3.5 h-3.5 fill-amber-300" />
                  {metrics.averageRating.toFixed(1)}
                </div>
              </div>

              <div className="bg-white/[0.03] p-2.5 rounded-xl border border-white/10">
                <span className="text-[10px] text-ink-muted block">Claridad</span>
                <div className="text-sm font-bold text-white mt-0.5">
                  {metrics.averageClarity.toFixed(1)} / 5
                </div>
              </div>

              <div className="bg-white/[0.03] p-2.5 rounded-xl border border-white/10">
                <span className="text-[10px] text-ink-muted block">Utilidad</span>
                <div className="text-sm font-bold text-emerald-300 mt-0.5">
                  {metrics.averageApplicable.toFixed(1)} / 5
                </div>
              </div>
            </div>
          </div>
        )}
      </ModalContent>

      <ModalFooter>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Cerrar
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => {
            onClose();
            onOpenPublicPortal(accessCode);
          }}
          className="gap-1.5"
        >
          <ExternalLink className="w-3.5 h-3.5" /> Abrir Portal de Asistentes
        </Button>
      </ModalFooter>
    </Modal>
  );
}
