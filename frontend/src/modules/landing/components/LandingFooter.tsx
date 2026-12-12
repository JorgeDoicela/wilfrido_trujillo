import React from 'react';

export const LandingFooter: React.FC = () => {
  const currentYear = new Date().getFullYear().toString();

  return (
    <footer className="w-full bg-surface-noir border-t border-white/10">
      <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
        <span>© {currentYear} Wilfrido Trujillo</span>
        <div className="flex items-center gap-4 text-xs text-white/45">
          <span>Prácticas</span>
          <span>·</span>
          <span>Vinculación</span>
          <span>·</span>
          <span>Conferencias</span>
          <span>·</span>
          <span>Certificados</span>
        </div>
      </div>
    </footer>
  );
};

export default LandingFooter;
