import { useEffect, useRef, useState } from 'react';

export interface UseAutoHideOnScrollOptions {
  /** Distancia desde el tope (px) dentro de la cual el elemento permanece siempre visible. */
  topThreshold?: number;
  /** Mínimo desplazamiento acumulado (px) antes de cambiar visibilidad (evita parpadeos). */
  tolerance?: number;
  /** Distancia al borde superior del viewport (px) que revela la barra al acercar el cursor. */
  edgeRevealPx?: number;
}

/**
 * Hook headless reutilizable para ocultar/mostrar cabeceras fijas según dirección de scroll.
 * - Siempre visible cerca del tope (`topThreshold`).
 * - Se oculta al bajar y reaparece al subir con histéresis (`tolerance`).
 * - Reaparece al acercar el puntero al borde superior (`edgeRevealPx`).
 * - Usa rAF y listeners pasivos para evitar re-renders innecesarios.
 */
export function useAutoHideOnScroll({
  topThreshold = 56,
  tolerance = 10,
  edgeRevealPx = 20,
}: UseAutoHideOnScrollOptions = {}): boolean {
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const visibleRef = useRef(true);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    let rafId = 0;

    const commitVisibility = (next: boolean) => {
      if (next !== visibleRef.current) {
        visibleRef.current = next;
        setIsVisible(next);
      }
    };

    const evaluateScroll = () => {
      rafId = 0;
      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastScrollYRef.current;

      if (currentY <= topThreshold) {
        commitVisibility(true);
        lastScrollYRef.current = currentY;
        return;
      }

      if (Math.abs(delta) < tolerance) {
        return;
      }

      commitVisibility(delta < 0);
      lastScrollYRef.current = currentY;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluateScroll);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (e.clientY <= edgeRevealPx && !visibleRef.current) {
        commitVisibility(true);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [topThreshold, tolerance, edgeRevealPx]);

  return isVisible;
}

export default useAutoHideOnScroll;
