import React from 'react';
import { BrandLogo } from '@/shared/components/BrandLogo';
import { useAutoHideOnScroll } from '@/shared/hooks/useAutoHideOnScroll';

export type LandingSectionId = 'practicas' | 'vinculacion' | 'certificados' | 'espacios';

export interface LandingHeaderProps {
  activeSection: LandingSectionId;
  onNavigateSection: (sectionId: LandingSectionId) => void;
  onEnterPortal: () => void;
}

const NAV_ITEMS: ReadonlyArray<{ id: LandingSectionId; label: string }> = [
  { id: 'practicas', label: 'Prácticas' },
  { id: 'vinculacion', label: 'Vinculación' },
  { id: 'certificados', label: 'Certificados' },
  { id: 'espacios', label: 'Espacios' },
];

export const LandingHeader: React.FC<LandingHeaderProps> = ({
  activeSection,
  onNavigateSection,
  onEnterPortal,
}) => {
  const isVisible = useAutoHideOnScroll({
    topThreshold: 56,
    tolerance: 10,
    edgeRevealPx: 20,
  });

  return (
    <header
      className={`landing-nav fixed top-0 left-0 right-0 z-50 transform-gpu transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity] focus-within:translate-y-0 focus-within:opacity-100 focus-within:pointer-events-auto ${
        isVisible
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : '-translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="w-full h-full mx-auto px-6 sm:px-9 flex items-center justify-between gap-6">
        {/* Identidad izquierda: monograma WT + nombre */}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3.5 text-white hover:opacity-90 transition-opacity outline-none cursor-pointer"
          aria-label="Wilfrido Trujillo - Inicio"
        >
          <BrandLogo size={36} />
          <span className="text-[26px] sm:text-[29px] font-medium tracking-[-0.03em] text-white leading-none">
            Wilfrido Trujillo
          </span>
        </a>

        {/* Navegación central */}
        <nav aria-label="Secciones principales" className="hidden md:flex items-center gap-10 lg:gap-12 h-full">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateSection(item.id)}
                className={`relative h-full flex items-center text-[16px] lg:text-[18px] font-normal tracking-[-0.01em] transition-colors cursor-pointer ${
                  isActive ? 'text-white' : 'text-white/75 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 right-0 h-[2.5px] bg-brand transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Acción principal derecha */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onEnterPortal}
            className="landing-cta-blue h-[48px] px-8 text-[16px] inline-flex items-center justify-center cursor-pointer"
          >
            Ingresar
          </button>
        </div>
      </div>
    </header>
  );
};

export default LandingHeader;
