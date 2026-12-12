import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LandingHeader, type LandingSectionId } from '../components/LandingHeader';
import { LandingScrollShowcase } from '../components/LandingScrollShowcase';
import { LandingSpacesCarousel } from '../components/LandingSpacesCarousel';
import { LandingFooter } from '../components/LandingFooter';
import { GlassScrollbar } from '@/shared/components/ui/GlassScrollbar';
import type { Workspace } from '@/shared/types/workspace.types';

export interface LandingPageProps {
  workspaces?: Workspace[];
  onEnterPortal: () => void;
  onSelectWorkspace?: (workspace: Workspace) => void;
  onJoinSpace?: (code: string) => void;
  onVerifyCertificate: (hash: string) => void;
}

const PHASE_SCROLL_TARGETS: Record<'practicas' | 'vinculacion' | 'certificados', number> = {
  practicas: 0.28,
  vinculacion: 0.58,
  certificados: 0.88,
};

export const LandingPage: React.FC<LandingPageProps> = ({
  workspaces,
  onEnterPortal,
  onSelectWorkspace,
  onJoinSpace,
  onVerifyCertificate,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeSection, setActiveSection] = useState<LandingSectionId>('practicas');
  const [isSpacesVisible, setIsSpacesVisible] = useState(false);

  useEffect(() => {
    const spacesEl = document.getElementById('espacios');
    if (!spacesEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsSpacesVisible(entry.isIntersecting);
          if (entry.isIntersecting) {
            setActiveSection('espacios');
          }
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(spacesEl);
    return () => observer.disconnect();
  }, []);

  const handlePhaseChange = useCallback(
    (phase: 'practicas' | 'vinculacion' | 'certificados') => {
      if (!isSpacesVisible) {
        setActiveSection(phase);
      }
    },
    [isSpacesVisible],
  );

  const handleNavigateSection = useCallback((sectionId: LandingSectionId) => {
    setActiveSection(sectionId);
    if (sectionId === 'espacios') {
      const target = document.getElementById('espacios');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    const track = trackRef.current;
    if (!track) return;

    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetY = trackTop + scrollable * PHASE_SCROLL_TARGETS[sectionId];
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

  return (
    <div className="landing-root relative min-h-screen w-full bg-surface-noir selection:bg-brand/40 selection:text-white">
      <LandingHeader
        activeSection={activeSection}
        onNavigateSection={handleNavigateSection}
        onEnterPortal={onEnterPortal}
      />

      <main id="main-content" className="w-full bg-surface-noir outline-none">
        <LandingScrollShowcase
          trackRef={trackRef}
          workspaces={workspaces}
          onEnterPortal={onEnterPortal}
          onSelectWorkspace={onSelectWorkspace}
          onJoinSpace={onJoinSpace}
          onVerifyCertificate={onVerifyCertificate}
          onNavigateSection={handleNavigateSection}
          onPhaseChange={handlePhaseChange}
        />

        <LandingSpacesCarousel
          workspaces={workspaces}
          onEnterPortal={onEnterPortal}
          onSelectWorkspace={onSelectWorkspace}
          onVerifyCertificate={onVerifyCertificate}
        />
      </main>

      <LandingFooter />
      <GlassScrollbar topOffsetPx={10} />
    </div>
  );
};

export default LandingPage;
