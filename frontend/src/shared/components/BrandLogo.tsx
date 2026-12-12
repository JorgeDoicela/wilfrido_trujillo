import React from 'react';

export interface BrandLogoProps {
  className?: string;
  size?: number;
}

/**
 * Monograma editorial simétrico WT para Wilfrido Trujillo.
 * Doble V entrelazada (W) en blanco marfil articulada sobre el eje vertical
 * central de la T, con remates geométricos nítidos.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', size = 36 }) => {
  const height = Math.round((size * 32) / 36);

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 36 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Barra superior y eje vertical central de la T */}
      <path
        d="M8.5 5H27.5"
        stroke="var(--color-ink-primary)"
        strokeWidth="1.65"
        strokeLinecap="square"
      />
      <path
        d="M18 5V26.5"
        stroke="var(--color-brand)"
        strokeWidth="1.65"
        strokeLinecap="square"
      />

      {/* W editorial formada por dos V entrelazadas con simetría exacta en x = 18 */}
      <path
        d="M4.5 9.5L12.2 26.5L19.9 9.5"
        stroke="var(--color-ink-primary)"
        strokeWidth="1.65"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M16.1 9.5L23.8 26.5L31.5 9.5"
        stroke="var(--color-ink-primary)"
        strokeWidth="1.65"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
};

export default BrandLogo;
