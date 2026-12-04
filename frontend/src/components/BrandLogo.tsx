import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  to?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  size = 'md',
  to = '/',
}) => {
  const textColor = variant === 'light' ? 'text-white' : 'text-[#161616]';
  const sizeClass =
    size === 'lg' ? 'text-2xl sm:text-3xl' : size === 'sm' ? 'text-lg' : 'text-xl';
  const iconBox =
    size === 'lg' ? 'w-9 h-9 rounded-lg' : size === 'sm' ? 'w-6 h-6 rounded-md' : 'w-7 h-7 rounded-md';

  const content = (
    <span className="inline-flex items-center gap-2.5 group">
      <span
        className={`${iconBox} bg-[#EA5B3C] text-white inline-flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="w-4 h-4">
          <path d="M3 10.5L12 3l9 7.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.5 9.5V20h13V9.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className={`font-display font-bold tracking-tight ${sizeClass} ${textColor}`}>
        Trip&amp;Stay<span className="text-[#EA5B3C]">.</span>
      </span>
    </span>
  );

  if (!to) return content;
  return (
    <Link to={to} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
};
