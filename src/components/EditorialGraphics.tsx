import React, { useState } from 'react';
import { Calendar, Users } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackVariant?: 'orange' | 'cream' | 'dark' | 'red';
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle = 'EVENTBRIDGE',
  fallbackVariant = 'orange',
}) => {
  const [failed, setFailed] = useState(false);

  const variantClasses: Record<NonNullable<EditorialImageProps['fallbackVariant']>, string> = {
    orange: 'bg-[#F5A623] text-[#101010]',
    cream: 'bg-[#F1E9D8] text-[#291713]',
    dark: 'bg-[#252525] text-[#F1E9D8]',
    red: 'bg-[#BC382A] text-[#FFFFFF]',
  };

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-6 border border-current/20 eb-halftone-dark ${variantClasses[fallbackVariant]} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex items-center gap-2 mb-2 opacity-80">
          <Calendar className="w-5 h-5" aria-hidden="true" />
          <Users className="w-5 h-5" aria-hidden="true" />
        </div>
        <span className="font-display text-xl uppercase tracking-wide text-center">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const InkUnderline: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-44 h-3',
  color = '#BC382A',
}) => (
  <svg
    viewBox="0 0 220 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M2 9.5C58 3.2 146 2.5 218 8.2"
      stroke={color}
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M14 12C76 7.8 148 7.5 204 11"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.7"
    />
  </svg>
);

export const RegistrationMark: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 1V23M1 12H23" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
