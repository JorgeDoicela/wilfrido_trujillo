import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Workspace } from '@/shared/types/workspace.types';

export interface LandingSpacesCarouselProps {
  workspaces?: Workspace[];
  onEnterPortal: () => void;
  onSelectWorkspace?: (workspace: Workspace) => void;
  onVerifyCertificate: (hash: string) => void;
}

interface CarouselItem {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  image: string;
  onAction: () => void;
}

const CARD_IMAGES = [
  '/images/landing/card-academia.jpg',
  '/images/landing/scene-practicas.jpg',
  '/images/landing/card-conferencias.jpg',
  '/images/landing/scene-vinculacion.jpg',
  '/images/landing/scene-certificados.jpg',
] as const;

const AUTOPLAY_MS = 3800;
const DRAG_THRESHOLD_PX = 45;

export const LandingSpacesCarousel: React.FC<LandingSpacesCarouselProps> = ({
  workspaces = [],
  onEnterPortal,
  onSelectWorkspace,
  onVerifyCertificate,
}) => {
  const items = useMemo<CarouselItem[]>(() => {
    const mapped: CarouselItem[] = workspaces.map((ws, idx) => ({
      id: ws.id,
      label: ws.accessCode || ws.type,
      title: ws.title,
      subtitle: ws.description || 'Espacio académico activo',
      image: CARD_IMAGES[idx % CARD_IMAGES.length],
      onAction: () => {
        if (onSelectWorkspace) {
          onSelectWorkspace(ws);
        } else {
          onEnterPortal();
        }
      },
    }));

    const extras: CarouselItem[] = [
      {
        id: 'portal-certificados',
        label: 'Validación QR',
        title: 'Registro Oficial de Certificados',
        subtitle: 'Consulta pública e inmediata de acreditaciones emitidas.',
        image: '/images/landing/scene-certificados.jpg',
        onAction: () =>
          onVerifyCertificate(
            'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          ),
      },
      {
        id: 'portal-espacios',
        label: 'Catálogo',
        title: 'Todos los espacios de Wilfrido Trujillo',
        subtitle: 'Prácticas, vinculación, conferencias y seguimiento en un solo lugar.',
        image: '/images/landing/card-academia.jpg',
        onAction: onEnterPortal,
      },
    ];

    const combined = [...mapped];
    for (const extra of extras) {
      if (combined.length < 5) {
        combined.push(extra);
      }
    }
    return combined;
  }, [workspaces, onSelectWorkspace, onEnterPortal, onVerifyCertificate]);

  const [activeIndex, setActiveIndex] = useState<number>(() =>
    items.length >= 3 ? Math.floor(items.length / 2) : 0,
  );
  const [isPaused, setIsPaused] = useState(false);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [interactionTick, setInteractionTick] = useState(0);

  const pointerStartXRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const safeActiveIndex = items.length > 0 ? activeIndex % items.length : 0;

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
    setInteractionTick((t) => t + 1);
  }, [items.length]);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % items.length);
    setInteractionTick((t) => t + 1);
  }, [items.length]);

  // Autoplay continuo que se pausa al pasar el cursor, enfocar o arrastrar
  useEffect(() => {
    if (isPaused || items.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, items.length, interactionTick]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerStartXRef.current = e.clientX;
    didDragRef.current = false;
    setIsPaused(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartXRef.current === null) return;
    const delta = e.clientX - pointerStartXRef.current;
    if (Math.abs(delta) > 8) {
      didDragRef.current = true;
    }
    setDragOffsetX(Math.max(-140, Math.min(140, delta)));
  };

  const finishDrag = (clientX: number | null) => {
    if (pointerStartXRef.current === null) return;
    const delta = clientX !== null ? clientX - pointerStartXRef.current : dragOffsetX;
    pointerStartXRef.current = null;
    setDragOffsetX(0);

    if (delta <= -DRAG_THRESHOLD_PX) {
      handleNext();
    } else if (delta >= DRAG_THRESHOLD_PX) {
      handlePrev();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    finishDrag(e.clientX);
    setIsPaused(false);
  };

  const handlePointerCancel = () => {
    finishDrag(null);
    setIsPaused(false);
  };

  const getRelativeOffset = (index: number): number => {
    const total = items.length;
    let diff = index - safeActiveIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section
      id="espacios"
      aria-labelledby="landing-spaces-title"
      className="relative w-full bg-surface-noir py-24 sm:py-32 px-4 sm:px-8 overflow-hidden"
    >
      <div className="w-full max-w-6xl mx-auto flex flex-col items-center">
        {/* Cabecera centrada estilo referencia */}
        <h2
          id="landing-spaces-title"
          className="text-3xl sm:text-5xl font-normal tracking-[-0.04em] text-ink-primary text-center"
        >
          Espacios de Wilfrido Trujillo
        </h2>
        <p className="landing-section-body mt-4 text-center">
          Prácticas, vinculación comunitaria, conferencias y acreditaciones reunidas en torno a su
          labor de acompañamiento y formación.
        </p>

        {/* Carrusel en abanico con autoplay + arrastre manual + teclado */}
        <div
          className="relative w-full mt-14 sm:mt-16 flex items-center justify-center outline-none"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            if (pointerStartXRef.current !== null) {
              finishDrag(null);
            }
            setIsPaused(false);
          }}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              handlePrev();
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              handleNext();
            }
          }}
        >
          {/* Flecha izquierda */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Espacio anterior"
            className="hidden sm:flex absolute left-2 md:left-6 z-40 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 backdrop-blur-md items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Pila de tarjetas con profundidad y soporte drag/swipe */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            className="relative w-full max-w-[920px] h-[390px] sm:h-[460px] flex items-center justify-center touch-pan-y cursor-grab active:cursor-grabbing"
          >
            {items.map((item, index) => {
              const offset = getRelativeOffset(index);
              const absOffset = Math.abs(offset);
              const isVisible = absOffset <= 2;

              if (!isVisible) return null;

              const isCenter = offset === 0;
              const translateX = offset * 175 + dragOffsetX * 0.45;
              const translateY = absOffset === 1 ? 8 : absOffset === 2 ? 22 : 0;
              const rotateDeg = offset * 4.5 + dragOffsetX * 0.015;
              const scale = isCenter ? 1 : absOffset === 1 ? 0.92 : 0.84;
              const opacity = isCenter ? 1 : absOffset === 1 ? 0.88 : 0.55;
              const zIndex = 30 - absOffset * 10;
              const isDragging = dragOffsetX !== 0;

              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={isCenter ? 0 : -1}
                  onClick={() => {
                    if (didDragRef.current) {
                      didDragRef.current = false;
                      return;
                    }
                    if (isCenter) {
                      item.onAction();
                    } else {
                      setActiveIndex(index);
                      setInteractionTick((t) => t + 1);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isCenter) item.onAction();
                      else {
                        setActiveIndex(index);
                        setInteractionTick((t) => t + 1);
                      }
                    }
                  }}
                  style={{
                    transform: `translateX(${translateX}px) translateY(${translateY}px) rotate(${rotateDeg}deg) scale(${scale})`,
                    opacity,
                    zIndex,
                    transitionDuration: isDragging ? '0ms' : '500ms',
                  }}
                  className="absolute w-[250px] sm:w-[300px] h-[340px] sm:h-[410px] rounded-[24px] overflow-hidden border border-white/18 shadow-[0_28px_70px_rgba(0,0,0,0.75)] transition-all ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer select-none group bg-surface-elevated"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    draggable={false}
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                  />

                  {/* Contenido inferior minimalista */}
                  <div className="absolute inset-x-0 bottom-0 p-5 flex flex-col justify-end">
                    <span className="text-[11px] font-medium text-white/75 tracking-wide">
                      {item.label}
                    </span>
                    <div className="mt-1 flex items-end justify-between gap-3">
                      <h3 className="text-sm sm:text-[15px] font-medium text-white leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                      <span
                        aria-hidden="true"
                        className="w-8 h-8 rounded-full bg-white/15 border border-white/25 backdrop-blur-md flex items-center justify-center text-white shrink-0 group-hover:bg-white/25 transition-colors"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Flecha derecha */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Siguiente espacio"
            className="hidden sm:flex absolute right-2 md:right-6 z-40 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 backdrop-blur-md items-center justify-center text-white transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Controles móviles */}
        <div className="mt-8 flex sm:hidden items-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Espacio anterior"
            className="w-10 h-10 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-xs text-white/60">
            {safeActiveIndex + 1} / {items.length}
          </span>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Siguiente espacio"
            className="w-10 h-10 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default LandingSpacesCarousel;
