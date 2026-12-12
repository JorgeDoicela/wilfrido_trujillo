import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface GlassScrollbarProps {
  /**
   * Contenedor scrollable opcional. Si se omite, controla el scroll global de la ventana.
   */
  targetRef?: React.RefObject<HTMLElement | null>;
  /**
   * Desplazamiento superior del carril en píxeles (por ejemplo, para respetar un navbar fijo).
   */
  topOffsetPx?: number;
  /**
   * Altura mínima ergonómica del thumb en píxeles.
   */
  minThumbPx?: number;
  className?: string;
}

interface ScrollMetrics {
  visible: boolean;
  thumbHeight: number;
  thumbTop: number;
  percent: number;
}

const INITIAL_METRICS: ScrollMetrics = {
  visible: false,
  thumbHeight: 40,
  thumbTop: 0,
  percent: 0,
};

/**
 * Barra de desplazamiento flotante ultra delgada con estilo Glassmorphism y Design Tokens.
 * Soporta arrastre 1:1 con pointer capture, salto por clic en el carril, auto-atenuación
 * y reutilización tanto en `window` como en cualquier contenedor scrollable mediante `targetRef`.
 */
export const GlassScrollbar: React.FC<GlassScrollbarProps> = ({
  targetRef,
  topOffsetPx = 8,
  minThumbPx = 38,
  className = '',
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startY: number;
    startScrollTop: number;
  } | null>(null);

  const [metrics, setMetrics] = useState<ScrollMetrics>(INITIAL_METRICS);
  const [isActive, setIsActive] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const getScrollMetrics = useCallback(() => {
    const el = targetRef?.current;
    if (el) {
      return {
        scrollTop: el.scrollTop,
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
      };
    }
    const doc = document.documentElement;
    return {
      scrollTop: window.scrollY || doc.scrollTop,
      scrollHeight: doc.scrollHeight,
      clientHeight: window.innerHeight,
    };
  }, [targetRef]);

  const setScrollTop = useCallback(
    (nextTop: number, smooth = false) => {
      const el = targetRef?.current;
      if (el) {
        el.scrollTo({ top: nextTop, behavior: smooth ? 'smooth' : 'auto' });
      } else {
        window.scrollTo({ top: nextTop, behavior: smooth ? 'smooth' : 'auto' });
      }
    },
    [targetRef],
  );

  const pulseVisibility = useCallback(() => {
    setIsActive(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setIsActive(false);
    }, 1400);
  }, []);

  const recompute = useCallback(() => {
    const track = trackRef.current;
    const { scrollTop, scrollHeight, clientHeight } = getScrollMetrics();
    const maxScroll = scrollHeight - clientHeight;

    if (maxScroll <= 2) {
      setMetrics(INITIAL_METRICS);
      return;
    }

    const trackHeight = track ? track.clientHeight : Math.max(1, clientHeight - topOffsetPx - 8);
    const ratio = clientHeight / scrollHeight;
    const thumbHeight = Math.min(trackHeight, Math.max(minThumbPx, trackHeight * ratio));
    const maxThumbTop = Math.max(1, trackHeight - thumbHeight);
    const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));

    setMetrics({
      visible: true,
      thumbHeight,
      thumbTop: progress * maxThumbTop,
      percent: Math.round(progress * 100),
    });
  }, [getScrollMetrics, minThumbPx, topOffsetPx]);

  // Ocultar la barra nativa mientras este componente está montado
  useEffect(() => {
    const targetNode = targetRef?.current ?? document.documentElement;
    targetNode.classList.add('no-native-scrollbar');
    return () => {
      targetNode.classList.remove('no-native-scrollbar');
    };
  }, [targetRef]);

  // Escuchar scroll y cambios de tamaño a 60fps
  useEffect(() => {
    let rafId = 0;
    const scheduleUpdate = (pulse: boolean) => {
      if (pulse) pulseVisibility();
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          recompute();
        });
      }
    };

    const scrollTarget: Window | HTMLElement = targetRef?.current ?? window;
    const onScroll = () => scheduleUpdate(true);
    const onResize = () => scheduleUpdate(false);

    scheduleUpdate(false);
    scrollTarget.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const resizeObserver = new ResizeObserver(() => scheduleUpdate(false));
    resizeObserver.observe(targetRef?.current ?? document.body);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
      scrollTarget.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      resizeObserver.disconnect();
    };
  }, [targetRef, recompute, pulseVisibility]);

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const { scrollTop } = getScrollMetrics();
    dragStateRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      startScrollTop: scrollTop,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setIsActive(true);
  };

  const handleThumbPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const track = trackRef.current;
    if (!drag || !track) return;

    const { scrollHeight, clientHeight } = getScrollMetrics();
    const maxScroll = Math.max(1, scrollHeight - clientHeight);
    const maxThumbTop = Math.max(1, track.clientHeight - metrics.thumbHeight);
    const deltaY = e.clientY - drag.startY;
    const nextScrollTop = drag.startScrollTop + (deltaY / maxThumbTop) * maxScroll;

    setScrollTop(Math.min(maxScroll, Math.max(0, nextScrollTop)));
  };

  const handleThumbPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current?.pointerId === e.pointerId) {
      dragStateRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      setIsDragging(false);
      pulseVisibility();
    }
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;

    const rect = track.getBoundingClientRect();
    const clickY = e.clientY - rect.top - metrics.thumbHeight / 2;
    const maxThumbTop = Math.max(1, rect.height - metrics.thumbHeight);
    const ratio = Math.min(1, Math.max(0, clickY / maxThumbTop));
    const { scrollHeight, clientHeight } = getScrollMetrics();
    const maxScroll = Math.max(0, scrollHeight - clientHeight);

    setScrollTop(ratio * maxScroll, true);
    pulseVisibility();
  };

  const expanded = isHovered || isDragging;
  const visibleOpacity = !metrics.visible ? 0 : expanded || isActive ? 1 : 0.35;

  return (
    <div
      ref={trackRef}
      role="scrollbar"
      aria-label="Desplazamiento vertical"
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={metrics.percent}
      onPointerDown={handleTrackPointerDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        top: `${topOffsetPx}px`,
        bottom: '8px',
        opacity: visibleOpacity,
      }}
      className={`${
        targetRef ? 'absolute' : 'fixed'
      } right-1.5 z-[60] w-3 flex justify-center select-none transition-opacity duration-300 ${
        metrics.visible ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
      } ${className}`}
    >
      {/* Carril translúcido sutil visible al hover o arrastre */}
      <div
        aria-hidden="true"
        className={`h-full rounded-full transition-all duration-200 ${
          expanded ? 'w-[7px] bg-white/[0.06] backdrop-blur-md' : 'w-[3px] bg-transparent'
        }`}
      />

      {/* Thumb vidriado ultra delgado */}
      <div
        onPointerDown={handleThumbPointerDown}
        onPointerMove={handleThumbPointerMove}
        onPointerUp={handleThumbPointerUp}
        onPointerCancel={handleThumbPointerUp}
        style={{
          height: `${metrics.thumbHeight}px`,
          transform: `translate3d(0, ${metrics.thumbTop}px, 0)`,
        }}
        className={`absolute top-0 rounded-full backdrop-blur-md transition-[width,background-color,box-shadow,border-color] duration-200 will-change-transform ${
          isDragging
            ? 'w-[7px] bg-brand border border-white/40 shadow-[0_0_14px_var(--brand-glow)] cursor-grabbing'
            : expanded
              ? 'w-[7px] bg-white/45 hover:bg-brand/90 border border-white/35 shadow-[0_0_12px_var(--brand-glow)] cursor-grab'
              : 'w-[4px] bg-white/28 border border-white/20'
        }`}
      />
    </div>
  );
};

export default GlassScrollbar;
