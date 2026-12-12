import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Clock,
  User,
  Download,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { certificatesApi } from '../api/certificates.api';
import { Card } from '@/shared/components/ui/Card';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { AmbientBackground } from '@/shared/components/AmbientBackground';
import { BrandLogo } from '@/shared/components/BrandLogo';
import { GlassScrollbar } from '@/shared/components/ui/GlassScrollbar';
import type { CertificateVerificationResult } from '@/shared/types/certificate.types';

interface VerifyCertificatePortalProps {
  hash: string;
  onBackToApp?: () => void;
}

export function VerifyCertificatePortal({
  hash,
  onBackToApp,
}: VerifyCertificatePortalProps) {
  const [data, setData] = useState<CertificateVerificationResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const loadVerification = async () => {
      try {
        setIsLoading(true);
        setErrorMsg(null);
        const result = await certificatesApi.verify(hash);
        setData(result);
      } catch {
        setData(null);
        setErrorMsg('Certificado no encontrado o código inválido.');
      } finally {
        setIsLoading(false);
      }
    };

    void loadVerification();
  }, [hash]);

  const handleDownload = async () => {
    if (!data) return;
    setDownloadError(null);
    try {
      setIsDownloading(true);
      await certificatesApi.download(
        data.verificationHash,
        `Certificado_${data.recipientName.replace(/\s+/g, '_')}.pdf`,
      );
    } catch {
      setDownloadError('No se pudo descargar el PDF del certificado.');
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-noir flex items-center justify-center p-6 text-white text-center">
        <div>
          <Loader2 className="w-8 h-8 animate-spin text-white mx-auto mb-3" />
          <p className="text-sm text-ink-muted">Verificando autenticidad del certificado digital...</p>
        </div>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="min-h-screen bg-surface-noir flex items-center justify-center p-6 text-white text-center">
        <Card className="max-w-md p-8 shadow-2xl">
          <AlertCircle className="w-12 h-12 text-rose-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-2">Certificado No Encontrado</h3>
          <p className="text-xs text-ink-muted mb-6 leading-relaxed">
            El código de verificación <strong className="text-rose-300 font-mono">{hash}</strong> no
            corresponde a ningún certificado oficial registrado en la base de datos institucional.
          </p>
          {onBackToApp && (
            <Button variant="secondary" size="sm" onClick={onBackToApp} className="w-full">
              Volver a la plataforma
            </Button>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-noir text-ink-primary py-10 px-4 sm:px-6 relative selection:bg-brand/40 selection:text-white">
      <AmbientBackground />
      <GlassScrollbar topOffsetPx={10} />
      <div className="relative z-10 max-w-xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BrandLogo size={26} />
            <span className="text-sm font-medium tracking-[-0.02em] text-ink-primary">
              Wilfrido Trujillo
            </span>
          </div>
          {onBackToApp && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onBackToApp}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Volver al inicio
            </Button>
          )}
        </div>

        {/* Tarjeta Principal de Validación Glassmorphism */}
        <Card className="border-emerald-500/30 p-6 sm:p-8 shadow-2xl relative overflow-hidden text-center sm:text-left">
          <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Insignia de Validación */}
          <div className="flex items-center justify-center sm:justify-start gap-2 mb-4">
            <Badge variant="success" size="lg" className="border-emerald-500/40 shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-300" /> CERTIFICADO AUTÉNTICO Y VÁLIDO
            </Badge>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white mb-1">
            Validación de Certificación Oficial
          </h2>
          <p className="text-xs text-ink-muted mb-6 leading-relaxed">
            Emitido y avalado legalmente bajo la Coordinación de Prácticas y Vinculación.
          </p>

          {/* Datos del Beneficiario */}
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 mb-5 space-y-3 backdrop-blur-sm">
            <div>
              <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider block mb-0.5">
                Beneficiario Acreditado
              </span>
              <p className="text-lg font-bold text-white flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-300" />
                {data.recipientName}
              </p>
              {data.recipientIdentification && (
                <p className="text-xs text-ink-muted mt-0.5">
                  Cédula / Identificación: <strong className="text-white">{data.recipientIdentification}</strong>
                </p>
              )}
            </div>

            <div className="border-t border-white/10 pt-3">
              <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wider block mb-0.5">
                Programa / Evento Académico
              </span>
              <p className="text-sm font-semibold text-white">{data.eventTitle}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-3 text-xs">
              <div>
                <span className="text-[10px] text-ink-muted block">Horas Avaladas:</span>
                <span className="font-bold text-emerald-300 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5" /> {data.hours} Horas Académicas
                </span>
              </div>
              <div>
                <span className="text-[10px] text-ink-muted block">Fecha de Emisión:</span>
                <span className="font-medium text-white flex items-center gap-1 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-white/70" />
                  {data.issuedAt ? new Date(data.issuedAt).toLocaleDateString('es-EC') : 'Vigente'}
                </span>
              </div>
            </div>
          </div>

          {/* Sello de Autoridad Firmante */}
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 mb-6 flex items-start gap-3 backdrop-blur-sm">
            <div className="h-10 w-10 rounded-xl bg-white/10 border border-white/20 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="text-xs text-left">
              <span className="font-bold text-white block">{data.issuer}</span>
              <span className="text-ink-muted block">{data.role}</span>
              <span className="text-[10px] font-mono text-emerald-300 mt-1 block">
                Firma Digital Institucional Verificada • Código: {data.verificationHash}
              </span>
            </div>
          </div>

          {downloadError && (
            <div className="mb-3 p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-xs">
              {downloadError}
            </div>
          )}

          {/* Botón de Descarga */}
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={handleDownload}
            isLoading={isDownloading}
            className="w-full font-bold gap-2 text-xs"
          >
            <Download className="w-4 h-4" /> Descargar Certificado Original en PDF
          </Button>
        </Card>

        {/* Footer */}
        <footer className="text-center text-[11px] text-ink-muted pt-2 pb-6">
          Plataforma de Certificación y Validación QR &copy; {new Date().getFullYear()} Wilfrido Trujillo
        </footer>
      </div>
    </div>
  );
}
