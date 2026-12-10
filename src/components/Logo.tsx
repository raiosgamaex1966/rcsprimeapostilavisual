import React from 'react';

interface LogoProps {
  compact?: boolean;
  centered?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ compact = false, centered = false }) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${centered ? 'justify-center' : ''}`}>
      {/* Ícone livro aberto multicolorido */}
      <svg
        viewBox="0 0 64 48"
        className={compact ? 'h-9 w-11 shrink-0' : 'h-10 w-12 shrink-0'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Capa roxa externa */}
        <path
          d="M6 12C6 9.5 8 8 10.5 8H28C30.5 8 32 9.5 32 12V40C30 38.2 26.5 37.5 22 37.5H10C7.8 37.5 6 35.8 6 33.5V12Z"
          fill="#6633d9"
        />
        <path
          d="M58 12C58 9.5 56 8 53.5 8H36C33.5 8 32 9.5 32 12V40C34 38.2 37.5 37.5 42 37.5H54C56.2 37.5 58 35.8 58 33.5V12Z"
          fill="#f97316"
        />
        {/* Páginas internas */}
        <path
          d="M10 10.5C10 9.4 10.9 8.5 12 8.5H27.5C29.8 8.5 31.5 10.2 31.5 12.5V36.5C29.5 35 26.5 34.5 22 34.5H12C10.9 34.5 10 33.6 10 32.5V10.5Z"
          fill="#ffffff"
          stroke="#22c55e"
          strokeWidth="2.5"
        />
        <path
          d="M54 10.5C54 9.4 53.1 8.5 52 8.5H36.5C34.2 8.5 32.5 10.2 32.5 12.5V36.5C34.5 35 37.5 34.5 42 34.5H52C53.1 34.5 54 33.6 54 32.5V10.5Z"
          fill="#ffffff"
          stroke="#eab308"
          strokeWidth="2.5"
        />
        {/* Detalhes visuais nas páginas */}
        <path d="M15 17H26M15 22H26M15 27H23" stroke="#06b6d4" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="46.5" cy="17.5" r="2.3" fill="#f97316" />
        <path d="M36.5 29L41.5 22L45.5 26.5L48.5 23.5L51.5 29H36.5Z" fill="#6633d9" />
        {/* Lombada inferior */}
        <path d="M8 38.5C15 42 25 42 32 40C39 42 49 42 56 38.5" stroke="#eab308" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      {compact ? (
        <span className="text-base font-extrabold tracking-tight bg-gradient-to-r from-[#6633d9] via-[#0ea5e9] to-[#22c55e] bg-clip-text text-transparent">
          RCS Prime
        </span>
      ) : (
        <div className="flex flex-col leading-none">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#6633d9]">
            RCS Prime
          </span>
          <span className="text-[17px] font-extrabold tracking-tight bg-gradient-to-r from-[#6633d9] via-[#0284c7] to-[#16a34a] bg-clip-text text-transparent">
            Apostila Visual
          </span>
        </div>
      )}
    </div>
  );
};
