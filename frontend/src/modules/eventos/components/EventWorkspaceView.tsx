import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  QrCode,
  ExternalLink,
  FolderArchive,
  Plus,
  Star,
  Users,
  Award,
  FileText,
  Download,
  Trash2,
} from 'lucide-react';
import { eventsApi } from '../api/events.api';
import { Can } from '@/shared/components/Can';
import { usePermission } from '@/shared/hooks/usePermission';
import { CertificatesList } from './CertificatesList';
import type { Workspace } from '@/shared/types/workspace.types';
import type { ResourceFile } from '@/shared/types/resource.types';
import type { Certificate } from '@/shared/types/certificate.types';
import type { FeedbackSummary } from '@/shared/types/event.types';

interface EventWorkspaceViewProps {
  workspace: Workspace;
  resources: ResourceFile[];
  isLoadingResources: boolean;
  certificates: Certificate[];
  isLoadingCertificates: boolean;
  onBackToCatalog: () => void;
  onOpenQrModal: () => void;
  onOpenPublicPortal: (code: string) => void;
  onOpenUploadResourceModal: () => void;
  onDownloadResource: (resource: ResourceFile) => Promise<void>;
  onDeleteResource: (id: string) => Promise<void>;
  onOpenIssueCertModal: () => void;
  onVerifyHash: (hash: string) => void;
}

export function EventWorkspaceView({
  workspace,
  resources,
  isLoadingResources,
  certificates,
  isLoadingCertificates,
  onBackToCatalog,
  onOpenQrModal,
  onOpenPublicPortal,
  onOpenUploadResourceModal,
  onDownloadResource,
  onDeleteResource,
  onOpenIssueCertModal,
  onVerifyHash,
}: EventWorkspaceViewProps) {
  const canManageResources = usePermission('resource:manage');
  const [summary, setSummary] = useState<FeedbackSummary | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(true);
  const [busyResourceId, setBusyResourceId] = useState<string | null>(null);
  const [resourceError, setResourceError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadSummary = async () => {
      try {
        setIsLoadingSummary(true);
        const data = await eventsApi.getFeedbackSummary(workspace.id);
        if (active) setSummary(data);
      } catch {
        if (active) setSummary(null);
      } finally {
        if (active) setIsLoadingSummary(false);
      }
    };
    void loadSummary();
    return () => {
      active = false;
    };
  }, [workspace.id]);

  const handleDownload = async (res: ResourceFile) => {
    setResourceError(null);
    try {
      setBusyResourceId(res.id);
      await onDownloadResource(res);
    } catch {
      setResourceError(`No se pudo descargar "${res.title}".`);
    } finally {
      setBusyResourceId(null);
    }
  };

  const handleDelete = async (res: ResourceFile) => {
    if (!window.confirm(`¿Eliminar el material "${res.title}"?`)) return;
    setResourceError(null);
    try {
      setBusyResourceId(res.id);
      await onDeleteResource(res.id);
    } catch {
      setResourceError(`No se pudo eliminar "${res.title}".`);
    } finally {
      setBusyResourceId(null);
    }
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Barra de contexto y acciones del evento */}
      <div className="glass-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBackToCatalog}
            className="text-xs text-ink-muted hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al catálogo de eventos</span>
          </button>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-base font-semibold text-white">{workspace.title}</h2>
            <span className="text-xs font-mono text-ink-muted">{workspace.accessCode}</span>
          </div>
          {workspace.description && (
            <p className="text-xs text-ink-muted max-w-2xl">{workspace.description}</p>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={onOpenQrModal}
            className="ui-btn ui-btn-secondary text-xs h-8.5 px-3"
          >
            <QrCode className="w-3.5 h-3.5" /> Código QR
          </button>
          <button
            type="button"
            onClick={() => onOpenPublicPortal(workspace.accessCode)}
            className="ui-btn ui-btn-primary text-xs h-8.5 px-3"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Abrir Portal Público
          </button>
        </div>
      </div>

      {/* Encuestas y asistencia en vivo */}
      <section className="glass-card p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-white" />
            <h3 className="text-sm font-semibold text-white">
              Registro de Asistencia y Satisfacción
            </h3>
          </div>
          {summary && (
            <span className="text-xs text-ink-muted font-mono">
              {summary.totalResponses} respuestas
            </span>
          )}
        </div>

        {isLoadingSummary ? (
          <div className="p-6 text-center text-xs text-ink-muted">
            Cargando respuestas de asistentes...
          </div>
        ) : !summary || summary.totalResponses === 0 ? (
          <div className="p-6 text-center text-xs text-ink-muted bg-white/[0.03] rounded-xl border border-white/10">
            Aún no se registran encuestas de satisfacción para este evento.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
              <div className="bg-white/[0.04] p-3.5 rounded-xl border border-white/10">
                <span className="text-[11px] text-ink-muted block">Calificación General</span>
                <div className="text-base font-semibold text-amber-300 flex items-center justify-center gap-1 mt-1">
                  <Star className="w-4 h-4 fill-amber-300" />
                  {summary.averageRating.toFixed(1)} / 5
                </div>
              </div>
              <div className="bg-white/[0.04] p-3.5 rounded-xl border border-white/10">
                <span className="text-[11px] text-ink-muted block">Claridad</span>
                <div className="text-base font-semibold text-white mt-1">
                  {summary.averageClarity.toFixed(1)} / 5
                </div>
              </div>
              <div className="bg-white/[0.04] p-3.5 rounded-xl border border-white/10">
                <span className="text-[11px] text-ink-muted block">Utilidad Práctica</span>
                <div className="text-base font-semibold text-emerald-300 mt-1">
                  {summary.averageApplicable.toFixed(1)} / 5
                </div>
              </div>
            </div>

            {summary.feedbacks.length > 0 && (
              <div className="overflow-x-auto border border-white/10 rounded-xl bg-white/[0.02]">
                <table className="glass-table">
                  <thead>
                    <tr>
                      <th>ASISTENTE</th>
                      <th>GENERAL</th>
                      <th>COMENTARIO</th>
                      <th>FECHA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.feedbacks.map((fb) => (
                      <tr key={fb.id}>
                        <td className="font-medium text-white">{fb.attendeeName}</td>
                        <td className="font-mono text-amber-300">{fb.rating} / 5</td>
                        <td className="text-xs text-ink-muted">
                          {fb.comments || 'Sin comentario'}
                        </td>
                        <td className="text-[11px] text-ink-muted font-mono whitespace-nowrap">
                          {new Date(fb.createdAt).toLocaleDateString('es-EC')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Materiales y diapositivas del evento */}
      <section className="glass-card p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <FolderArchive className="w-4 h-4 text-white" />
            <h3 className="text-sm font-semibold text-white">
              Diapositivas y Material de Apoyo ({resources.length})
            </h3>
          </div>
          <Can do="resource:manage">
            <button
              type="button"
              onClick={onOpenUploadResourceModal}
              className="ui-btn ui-btn-primary text-xs h-7.5 px-2.5"
            >
              <Plus className="w-3.5 h-3.5" /> Subir Material
            </button>
          </Can>
        </div>

        {resourceError && (
          <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs">
            {resourceError}
          </div>
        )}

        {isLoadingResources ? (
          <div className="p-6 text-center text-xs text-ink-muted">Cargando materiales...</div>
        ) : resources.length === 0 ? (
          <div className="p-6 text-center text-xs text-ink-muted bg-white/[0.03] rounded-xl border border-white/10">
            No hay materiales publicados en este evento.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {resources.map((res) => (
              <div
                key={res.id}
                className="glass-card p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <FileText className="w-4 h-4 text-white/80 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-white line-clamp-2">{res.title}</h4>
                    <span className="text-[10px] text-ink-muted font-mono uppercase">
                      {res.fileType}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-white/10">
                  {canManageResources && (
                    <button
                      type="button"
                      onClick={() => void handleDelete(res)}
                      disabled={busyResourceId === res.id}
                      title="Eliminar material"
                      className="p-1.5 rounded-lg text-ink-muted hover:text-rose-400 hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleDownload(res)}
                    disabled={busyResourceId === res.id}
                    className="ui-btn ui-btn-primary text-xs h-7.5 px-2.5 gap-1"
                  >
                    <Download className="w-3 h-3" /> Descargar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Certificados del evento */}
      <section className="glass-card p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-white" />
            <h3 className="text-sm font-semibold text-white">
              Certificados Emitidos del Evento ({certificates.length})
            </h3>
          </div>
          <Can do="certificate:issue">
            <button
              type="button"
              onClick={onOpenIssueCertModal}
              className="ui-btn ui-btn-primary text-xs h-7.5 px-2.5"
            >
              <Plus className="w-3.5 h-3.5" /> Emitir Certificado
            </button>
          </Can>
        </div>

        <CertificatesList
          certificates={certificates}
          isLoading={isLoadingCertificates}
          onVerifyHash={onVerifyHash}
        />
      </section>
    </div>
  );
}
