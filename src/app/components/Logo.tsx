import React from 'react';

interface LogoProps {
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = "h-32 w-auto" }) => {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <svg width="128" height="128" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="8" width="8" height="16" rx="2" fill="#D5583C" />
        <rect x="14" y="4" width="8" height="24" rx="2" fill="#D5583C" fillOpacity="0.8" />
        <rect x="24" y="10" width="4" height="12" rx="2" fill="#D5583C" fillOpacity="0.6" />
      </svg>
    </div>
  );
};
