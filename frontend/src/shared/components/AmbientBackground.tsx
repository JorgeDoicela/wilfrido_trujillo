import React from 'react';

/**
 * Fondo atmosférico Noir (#000000) con iluminación difusa mínima en --color-brand
 * para proporcionar refracción real a las superficies glassmorphism sin perder el negro puro.
 */
export const AmbientBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none overflow-hidden select-none z-0 bg-surface-noir"
    >
      {/* Halo cenital muy sutil en tono de marca */}
      <div
        className="absolute -top-[18%] left-1/2 -translate-x-1/2 w-[78vw] max-w-[960px] h-[460px] rounded-full blur-[150px] opacity-25 transform-gpu"
        style={{
          background: 'radial-gradient(circle, var(--color-brand) 0%, transparent 72%)',
        }}
      />

      {/* Contención atmosférica lateral tenue */}
      <div
        className="absolute bottom-[-22%] right-[-10%] w-[55vw] max-w-[720px] h-[420px] rounded-full blur-[160px] opacity-15 transform-gpu"
        style={{
          background: 'radial-gradient(circle, var(--color-brand) 0%, transparent 70%)',
        }}
      />
    </div>
  );
};

export default AmbientBackground;
