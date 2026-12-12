import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { Workspace } from '@/shared/types/workspace.types';
import type { LandingSectionId } from './LandingHeader';

export interface LandingScrollShowcaseProps {
  trackRef: React.RefObject<HTMLDivElement | null>;
  workspaces?: Workspace[];
  onEnterPortal: () => void;
  onSelectWorkspace?: (workspace: Workspace) => void;
  onJoinSpace?: (code: string) => void;
  onVerifyCertificate: (hash: string) => void;
  onNavigateSection: (sectionId: LandingSectionId) => void;
  onPhaseChange?: (phase: 'practicas' | 'vinculacion' | 'certificados') => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function bandOpacity(p: number, fadeInStart: number, fadeInEnd: number, fadeOutStart: number, fadeOutEnd: number): number {
  const enter = smoothstep(fadeInStart, fadeInEnd, p);
  const exit = 1 - smoothstep(fadeOutStart, fadeOutEnd, p);
  return enter * exit;
}

export const LandingScrollShowcase: React.FC<LandingScrollShowcaseProps> = ({
  trackRef,
  workspaces = [],
  onEnterPortal,
  onSelectWorkspace,
  onJoinSpace,
  onVerifyCertificate,
  onNavigateSection,
  onPhaseChange,
}) => {
  const [progress, setProgress] = useState(0);
  const [spaceCode, setSpaceCode] = useState('PRAC-2026');
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const lastPhaseRef = useRef<'practicas' | 'vinculacion' | 'certificados'>('practicas');

  const practicasWorkspace = workspaces.find((w) => w.type === 'PRACTICAS');
  const vinculacionWorkspace = workspaces.find((w) => w.type === 'VINCULACION');

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const el = trackRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const next = clamp(-rect.top / scrollable, 0, 1);
      setProgress(next);

      const phase: 'practicas' | 'vinculacion' | 'certificados' =
        next < 0.42 ? 'practicas' : next < 0.72 ? 'vinculacion' : 'certificados';

      if (phase !== lastPhaseRef.current) {
        lastPhaseRef.current = phase;
        onPhaseChange?.(phase);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [trackRef, onPhaseChange]);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = spaceCode.trim().toUpperCase();
    if (!cleaned) {
      if (practicasWorkspace && onSelectWorkspace) {
        onSelectWorkspace(practicasWorkspace);
      } else {
        onEnterPortal();
      }
      return;
    }
    if (onJoinSpace) {
      onJoinSpace(cleaned);
    } else {
      onEnterPortal();
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = verifyCode.trim();
    if (!cleaned) {
      setVerifyError('Ingresa un código de verificación para consultar.');
      return;
    }
    setVerifyError(null);
    onVerifyCertificate(cleaned);
  };

  // Curvas de transformación guiadas por el scroll
  const heroFade = smoothstep(0.0, 0.16, progress);
  const stageExpand = smoothstep(0.0, 0.22, progress);

  // Transformación entre las 3 imágenes de fondo dentro del mismo lienzo sticky
  const scene1Scale = 1 + smoothstep(0.0, 0.42, progress) * 0.06;
  const scene2Mix = smoothstep(0.36, 0.54, progress);
  const scene3Mix = smoothstep(0.68, 0.86, progress);

  // Aparición y relevo de los 3 paneles glassmorphism (ocultos en scroll = 0)
  const panel1Opacity = bandOpacity(progress, 0.15, 0.24, 0.37, 0.45);
  const panel2Opacity = bandOpacity(progress, 0.45, 0.55, 0.67, 0.75);
  const panel3Opacity = smoothstep(0.75, 0.85, progress);

  const stageTopVh = 58.5 * (1 - stageExpand);
  const stageInsetPx = 18 * (1 - stageExpand);
  const stageRadiusPx = 28 * (1 - stageExpand);

  return (
    <section
      ref={trackRef}
      aria-label="Wilfrido Trujillo - Espacios y gestión"
      className="relative w-full h-[430vh] bg-surface-noir"
    >
      {/* Escenario pegajoso a pantalla completa */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-surface-noir">
        {/* 1. CABECERA HERO (se desenfoca y sube al iniciar el scroll) */}
        <div
          style={{
            opacity: 1 - heroFade,
            filter: heroFade > 0.01 ? `blur(${(heroFade * 10).toFixed(2)}px)` : 'none',
            transform: `translate3d(0, ${(-heroFade * 36).toFixed(1)}px, 0) scale(${(1 - heroFade * 0.03).toFixed(3)})`,
            pointerEvents: heroFade > 0.55 ? 'none' : 'auto',
          }}
          className="absolute inset-x-0 top-0 z-20 pt-[112px] sm:pt-[126px] px-5 sm:px-8 flex flex-col items-center text-center will-change-[transform,opacity,filter]"
        >
          <div className="flex flex-col items-center gap-5 sm:gap-6">
            <span className="landing-hero-eyebrow block">
              Wilfrido Trujillo
            </span>

            <h1
              id="landing-hero-title"
              className="landing-hero-title block text-center"
            >
              <span className="inline-flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2 leading-[1.24]">
                <span>Prácticas,</span>
                <button
                  type="button"
                  onClick={() => onNavigateSection('vinculacion')}
                  className="inline-flex items-center px-5 py-0.5 rounded-full border border-dashed border-white/40 text-ink-primary hover:border-white/80 hover:bg-white/[0.05] transition-all cursor-pointer font-normal"
                >
                  vinculación
                </button>
              </span>
              <br />
              <span className="inline-flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2 mt-2 leading-[1.24]">
                <span>conferencias y</span>
                <button
                  type="button"
                  onClick={() => onNavigateSection('certificados')}
                  className="inline-flex items-center px-5 py-0.5 rounded-full bg-white/[0.14] hover:bg-white/[0.2] text-ink-primary transition-colors cursor-pointer font-normal"
                >
                  certificados
                </button>
              </span>
            </h1>
          </div>

          <div className="mt-8 sm:mt-9">
            <button
              type="button"
              onClick={onEnterPortal}
              className="landing-cta-blue h-[48px] px-9 text-[16px] lg:text-[18px] inline-flex items-center justify-center cursor-pointer"
            >
              Explorar espacios
            </button>
          </div>
        </div>

        {/* 2. ESCENARIO VISUAL TRANSFORMABLE (nace redondeado abajo y se expande a 100vh) */}
        <div
          style={{
            top: `${stageTopVh.toFixed(2)}vh`,
            left: `${stageInsetPx.toFixed(1)}px`,
            right: `${stageInsetPx.toFixed(1)}px`,
            bottom: `${(-stageInsetPx).toFixed(1)}px`,
            borderRadius: `${stageRadiusPx.toFixed(1)}px`,
          }}
          className="absolute z-10 overflow-hidden will-change-[top,left,right,border-radius] bg-surface-noir"
        >
          {/* Capa de imagen 1: Prácticas */}
          <div
            style={{
              transform: `scale(${scene1Scale.toFixed(4)})`,
              background:
                'radial-gradient(circle at 48% 58%, rgba(255,255,255,0.92) 0%, rgba(167,209,181,0.72) 28%, rgba(56,125,94,0.88) 62%, rgba(203,182,248,0.82) 100%)',
            }}
            className="absolute inset-0 will-change-transform"
          >
            <img
              src="/images/landing/scene-practicas.jpg"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center select-none pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/35 pointer-events-none"
            />
          </div>

          {/* Capa de imagen 2: Vinculación (se transforma sobre la 1) */}
          <div
            style={{
              opacity: scene2Mix,
              transform: `scale(${(1.08 - scene2Mix * 0.08).toFixed(4)})`,
              filter: scene2Mix > 0 && scene2Mix < 1 ? `blur(${((1 - scene2Mix) * 6).toFixed(2)}px)` : 'none',
              background:
                'radial-gradient(circle at 50% 82%, rgba(59, 102, 224, 0.55) 0%, rgba(14, 24, 68, 0.78) 42%, #020308 78%)',
            }}
            className="absolute inset-0 will-change-[opacity,transform,filter]"
          >
            <img
              src="/images/landing/scene-vinculacion.jpg"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center select-none pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/45 pointer-events-none"
            />
          </div>

          {/* Capa de imagen 3: Certificados (revelado radial + fundido sobre la 2) */}
          <div
            style={{
              opacity: scene3Mix,
              clipPath: `circle(${(scene3Mix * 120).toFixed(1)}% at 50% 50%)`,
              transform: `scale(${(1.06 - scene3Mix * 0.06).toFixed(4)})`,
              background:
                'radial-gradient(circle at 50% 50%, #15171e 0%, #090a0e 55%, #000000 100%)',
            }}
            className="absolute inset-0 will-change-[opacity,clip-path,transform]"
          >
            <img
              src="/images/landing/scene-certificados.jpg"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center select-none pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-black/25 pointer-events-none"
            />
          </div>

          {/* 3. PANELES GLASSMORPHISM FLOTANTES (solo visibles tras iniciar el scroll) */}
          <div className="absolute inset-0 z-30 flex items-center justify-center p-5 sm:p-10 pointer-events-none">
            {/* Panel 1: Prácticas */}
            <form
              onSubmit={handleJoinSubmit}
              style={{
                opacity: panel1Opacity,
                transform: `translate3d(0, ${((1 - panel1Opacity) * 18).toFixed(1)}px, 0) scale(${(0.97 + panel1Opacity * 0.03).toFixed(3)})`,
                pointerEvents: panel1Opacity > 0.35 ? 'auto' : 'none',
              }}
              className="landing-glass-panel--light-scene absolute w-[calc(100%-2.5rem)] max-w-[580px] px-6 py-6 sm:px-8 sm:py-7 text-white will-change-[opacity,transform]"
            >
              <p className="text-[17px] sm:text-[19px] font-normal leading-relaxed text-white/95">
                Únete a un espacio de prácticas dirigido por Wilfrido Trujillo con tu código
              </p>

              <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <label htmlFor="landing-space-code" className="sr-only">
                  Código de acceso del espacio
                </label>
                <input
                  id="landing-space-code"
                  type="text"
                  value={spaceCode}
                  onChange={(e) => setSpaceCode(e.target.value)}
                  placeholder="PRAC-2026"
                  className="landing-glass-field flex-1 h-11 px-4 text-sm font-medium tracking-wide placeholder:text-white/50"
                />
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-white/18 hover:bg-white/26 border border-white/25 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                >
                  <span>Acceder</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
                <span>Inducción, evaluación y seguimiento de bitácoras</span>
                <button
                  type="button"
                  onClick={() => {
                    if (practicasWorkspace && onSelectWorkspace) {
                      onSelectWorkspace(practicasWorkspace);
                    } else {
                      onEnterPortal();
                    }
                  }}
                  className="text-white underline underline-offset-4 hover:text-white/80 transition-colors cursor-pointer"
                >
                  Abrir prácticas
                </button>
              </div>
            </form>

            {/* Panel 2: Vinculación */}
            <div
              style={{
                opacity: panel2Opacity,
                transform: `translate3d(0, ${((1 - panel2Opacity) * 18).toFixed(1)}px, 0) scale(${(0.97 + panel2Opacity * 0.03).toFixed(3)})`,
                pointerEvents: panel2Opacity > 0.35 ? 'auto' : 'none',
              }}
              className="landing-glass-panel absolute w-[calc(100%-2.5rem)] max-w-[580px] px-6 py-6 sm:px-8 sm:py-7 text-white will-change-[opacity,transform]"
            >
              <p className="text-[17px] sm:text-[20px] font-normal leading-relaxed text-white">
                Proyectos de{' '}
                <span className="text-white font-medium">vinculación comunitaria</span> y
                seguimiento documental directo con Wilfrido Trujillo.
              </p>

              <p className="mt-3 text-sm text-white/75 leading-relaxed">
                Convenios, avances y entregas revisadas bajo su acompañamiento en cada periodo.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (vinculacionWorkspace && onSelectWorkspace) {
                      onSelectWorkspace(vinculacionWorkspace);
                    } else {
                      onEnterPortal();
                    }
                  }}
                  className="h-10 px-5 rounded-xl bg-white/14 hover:bg-white/22 border border-white/20 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Abrir Vinculación</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onEnterPortal}
                  className="h-10 px-4 text-sm text-white/80 hover:text-white transition-colors cursor-pointer"
                >
                  Ver todos los espacios
                </button>
              </div>
            </div>

            {/* Panel 3: Certificados */}
            <form
              onSubmit={handleVerifySubmit}
              style={{
                opacity: panel3Opacity,
                transform: `translate3d(0, ${((1 - panel3Opacity) * 18).toFixed(1)}px, 0) scale(${(0.97 + panel3Opacity * 0.03).toFixed(3)})`,
                pointerEvents: panel3Opacity > 0.35 ? 'auto' : 'none',
              }}
              className="landing-glass-panel absolute w-[calc(100%-2.5rem)] max-w-[580px] px-6 py-6 sm:px-8 sm:py-7 text-white will-change-[opacity,transform]"
            >
              <p className="text-[17px] sm:text-[20px] font-normal leading-relaxed text-white">
                Verifica un certificado emitido en las conferencias y espacios de Wilfrido Trujillo.
              </p>

              <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <label htmlFor="landing-verify-code" className="sr-only">
                  Código de verificación del certificado
                </label>
                <div className="landing-glass-field flex-1 h-11 px-3.5 flex items-center gap-2.5">
                  <Search className="w-4 h-4 text-white/55 shrink-0" />
                  <input
                    id="landing-verify-code"
                    type="text"
                    value={verifyCode}
                    onChange={(e) => {
                      setVerifyCode(e.target.value);
                      if (verifyError) setVerifyError(null);
                    }}
                    placeholder="Ingresa el código de validación"
                    className="w-full bg-transparent text-sm text-white placeholder:text-white/45 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                >
                  <span>Validar</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {verifyError && (
                <p role="alert" className="mt-2.5 text-xs text-red-300">
                  {verifyError}
                </p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-white/70">
                <span>Validación QR y registro de acreditaciones</span>
                <button
                  type="button"
                  onClick={() =>
                    onVerifyCertificate(
                      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
                    )
                  }
                  className="text-white/90 underline underline-offset-4 hover:text-white transition-colors cursor-pointer"
                >
                  Probar consulta de ejemplo
                </button>
              </div>
            </form>
          </div>

          {/* Indicador discreto de fase en la base del escenario (aparece al expandir) */}
          <div
            style={{ opacity: smoothstep(0.16, 0.24, progress) }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5"
          >
            {(['practicas', 'vinculacion', 'certificados'] as const).map((phaseId) => {
              const isCurrent =
                (phaseId === 'practicas' && progress < 0.42) ||
                (phaseId === 'vinculacion' && progress >= 0.42 && progress < 0.72) ||
                (phaseId === 'certificados' && progress >= 0.72);
              return (
                <button
                  key={phaseId}
                  type="button"
                  onClick={() => onNavigateSection(phaseId)}
                  aria-label={`Ir a ${phaseId}`}
                  className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                    isCurrent ? 'w-10 bg-white' : 'w-4 bg-white/35 hover:bg-white/60'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LandingScrollShowcase;
