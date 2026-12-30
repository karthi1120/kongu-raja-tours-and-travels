import React from 'react';
import { useTravelData } from '../../context/TravelDataContext';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark', compact = false }) => {
  const { settings } = useTravelData();

  return (
    <div className="flex items-center gap-3 select-none">
      {settings.logoImageUrl ? (
        <img
          src={settings.logoImageUrl}
          alt={settings.companyName}
          className="h-11 w-11 rounded-xl object-cover border-2 border-[#D4AF37] shadow-sm"
        />
      ) : (
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1F3A] to-[#173A69] border-2 border-[#D4AF37] shadow-md">
          <svg
            viewBox="0 0 40 40"
            className="h-7 w-7"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Royal Crown */}
            <path
              d="M9 14L13 8L20 12.5L27 8L31 14H9Z"
              fill="#D4AF37"
              stroke="#F7E396"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Tourist Coach Silhouette */}
            <rect
              x="7"
              y="16"
              width="26"
              height="13"
              rx="3"
              fill="#FFFFFF"
              fillOpacity="0.95"
            />
            <rect x="9.5" y="18.5" width="21" height="5.5" rx="1" fill="#0B1F3A" />
            <circle cx="13" cy="29.5" r="2.5" fill="#D4AF37" />
            <circle cx="27" cy="29.5" r="2.5" fill="#D4AF37" />
            <path d="M8 33.5H32" stroke="#D4AF37" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      )}

      <div className="leading-tight">
        <div
          className={`font-display font-bold tracking-wide ${
            compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
          } ${variant === 'light' ? 'text-white' : 'text-[#0B1F3A]'}`}
        >
          {settings.companyName}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider uppercase text-[#D4AF37]">
          <span>{settings.location}</span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">Tourist Coach Operators</span>
        </div>
      </div>
    </div>
  );
};
