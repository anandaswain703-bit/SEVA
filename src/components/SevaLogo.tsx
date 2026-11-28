import React from 'react';

interface SevaLogoProps {
  variant?: 'horizontal' | 'vertical' | 'icon';
  tone?: 'auto' | 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export const SevaLogo: React.FC<SevaLogoProps> = ({
  variant = 'horizontal',
  tone = 'auto',
  size = 'md',
}) => {
  const iconDim = size === 'sm' ? 28 : size === 'lg' ? 44 : 34;
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  const textColor =
    tone === 'light'
      ? 'text-white'
      : tone === 'dark'
      ? 'text-[#142B4A]'
      : 'text-[#142B4A] dark:text-white';

  const sStrokeColor =
    tone === 'light' ? '#FFFFFF' : tone === 'dark' ? '#142B4A' : 'currentColor';

  const SymbolSvg = (
    <svg
      width={iconDim}
      height={iconDim}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Circular community connection ring */}
      <circle
        cx="24"
        cy="24"
        r="19.5"
        stroke="#2563EB"
        strokeWidth="2.5"
        strokeDasharray="88 26"
        strokeLinecap="round"
        transform="rotate(-25 24 24)"
      />
      {/* Subtle geometric letter S forming central bridge */}
      <path
        d="M30.5 16.5C30.5 13.7 27.6 12 24 12C20.2 12 17.5 13.9 17.5 16.7C17.5 19.6 20.5 20.8 24 21.8C27.5 22.8 30.5 24 30.5 27.2C30.5 30.1 27.7 32 24 32C20.3 32 17.5 30.2 17.5 27.5"
        stroke={sStrokeColor}
        strokeWidth="2.8"
        strokeLinecap="round"
        className={tone === 'auto' ? 'text-[#142B4A] dark:text-white' : ''}
      />
      {/* Two helping hands cradling the community circle from below */}
      <path
        d="M11.5 29.5C13.8 34.8 18.5 38.5 24 38.5"
        stroke="#16A36A"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M36.5 29.5C34.2 34.8 29.5 38.5 24 38.5"
        stroke="#16A36A"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Small handshake apex dots */}
      <circle cx="11.5" cy="25.5" r="1.8" fill="#16A36A" />
      <circle cx="36.5" cy="25.5" r="1.8" fill="#2563EB" />
    </svg>
  );

  if (variant === 'icon') {
    return <span className="inline-flex items-center justify-center shrink-0">{SymbolSvg}</span>;
  }

  if (variant === 'vertical') {
    return (
      <div className="inline-flex flex-col items-center gap-1.5 shrink-0 select-none">
        {SymbolSvg}
        <span className={`font-display font-bold tracking-tight leading-none ${textSize} ${textColor}`}>
          SEVA
        </span>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap select-none">
      {SymbolSvg}
      <span className={`font-display font-bold tracking-tight leading-none ${textSize} ${textColor}`}>
        SEVA
      </span>
    </span>
  );
};
