import React from 'react';
import { Product } from '../types';

export function ButtonLogo({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer golden bevel ring */}
      <circle cx="32" cy="32" r="30" fill="#0B1F3A" stroke="#D9A93B" strokeWidth="3.5" />
      {/* Inner recessed dish rim */}
      <circle cx="32" cy="32" r="22.5" fill="#122D52" stroke="#E5C065" strokeWidth="1.5" strokeDasharray="3 2.5" />
      {/* 4 buttonholes */}
      <circle cx="24.5" cy="24.5" r="3.4" fill="#061326" stroke="#D9A93B" strokeWidth="1.2" />
      <circle cx="39.5" cy="24.5" r="3.4" fill="#061326" stroke="#D9A93B" strokeWidth="1.2" />
      <circle cx="24.5" cy="39.5" r="3.4" fill="#061326" stroke="#D9A93B" strokeWidth="1.2" />
      <circle cx="39.5" cy="39.5" r="3.4" fill="#061326" stroke="#D9A93B" strokeWidth="1.2" />
      {/* Golden cross-stitch thread */}
      <path
        d="M24.5 24.5L39.5 39.5M39.5 24.5L24.5 39.5"
        stroke="#E8C25B"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ProductMedia({
  product,
  className = 'w-full h-44',
}: {
  product: Pick<Product, 'name' | 'image' | 'fallbackIcon'>;
  className?: string;
}) {
  const [imgError, setImgError] = React.useState(false);

  if (product.image && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#EEF1F6] dark:bg-[#0D1E36] ${className}`}>
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0E2444] via-[#13325C] to-[#09182E] text-[#E6C060] ${className}`}
    >
      <svg
        viewBox="0 0 80 80"
        fill="none"
        className="w-16 h-16 opacity-90"
        aria-hidden="true"
      >
        {product.fallbackIcon === 'oil' ? (
          <>
            <path d="M40 14L44 34H36L40 14Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M26 36H54L58 64H22L26 36Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="40" cy="50" r="5" stroke="currentColor" strokeWidth="2" />
          </>
        ) : product.fallbackIcon === 'panni' ? (
          <>
            <rect x="20" y="18" width="40" height="46" rx="4" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="2.5" />
            <path d="M28 18V12H52V18" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M28 34H52M28 44H46" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </>
        ) : product.fallbackIcon === 'eye' ? (
          <>
            <path d="M20 44C20 33 29 26 40 26C51 26 60 33 60 44" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="24" cy="48" r="5" stroke="currentColor" strokeWidth="2.5" />
            <circle cx="56" cy="48" r="5" stroke="currentColor" strokeWidth="2.5" />
          </>
        ) : product.fallbackIcon === 'bobbin' ? (
          <>
            <rect x="24" y="16" width="32" height="8" rx="2" stroke="currentColor" strokeWidth="2.5" />
            <rect x="24" y="56" width="32" height="8" rx="2" stroke="currentColor" strokeWidth="2.5" />
            <rect x="30" y="24" width="20" height="32" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="2.5" />
            <path d="M30 32H50M30 40H50M30 48H50" stroke="currentColor" strokeWidth="2" />
          </>
        ) : (
          <>
            <circle cx="40" cy="40" r="24" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="2.5" />
            <circle cx="34" cy="34" r="3" fill="currentColor" />
            <circle cx="46" cy="34" r="3" fill="currentColor" />
            <circle cx="34" cy="46" r="3" fill="currentColor" />
            <circle cx="46" cy="46" r="3" fill="currentColor" />
          </>
        )}
      </svg>
      <span className="text-xs font-medium tracking-wide text-[#F3DFAA]">
        {product.name}
      </span>
    </div>
  );
}
