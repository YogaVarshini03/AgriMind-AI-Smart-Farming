import React from 'react';
import { Sprout } from 'lucide-react';

export function BrandLogo({ darkText = false, size = 'md' }) {
  const iconBox = size === 'sm' ? 'w-8 h-8 rounded-xl' : size === 'lg' ? 'w-11 h-11 rounded-2xl' : 'w-9 h-9 rounded-xl';
  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} bg-gradient-to-br from-emeraldBrand via-emeraldBrand-dark to-forest flex items-center justify-center shadow-sm ring-1 ring-limeBrand/40`}
      >
        <Sprout className={`${iconSize} text-limeBrand`} strokeWidth={2.3} />
      </div>
      <div className="leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${textSize} ${
            darkText ? 'text-forest dark:text-white' : 'text-white'
          }`}
        >
          Agri<span className="text-emeraldBrand">Mind</span>
        </span>
      </div>
    </div>
  );
}
