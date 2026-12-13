import React from 'react';

interface Props {
  hat?: string;
}

export const BloomCatSvg: React.FC<Props> = ({ hat = 'none' }) => {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
      <polygon points="22,42 15,12 42,28" fill="#fb923c" />
      <polygon points="78,42 85,12 58,28" fill="#fb923c" />
      <circle cx="50" cy="54" r="32" fill="#f97316" />
      <circle cx="38" cy="50" r="7" fill="#ffffff" />
      <circle cx="38" cy="50" r="4" fill="#10b981" />
      <circle cx="62" cy="50" r="7" fill="#ffffff" />
      <circle cx="62" cy="50" r="4" fill="#10b981" />
      <polygon points="46,59 54,59 50,63" fill="#fda4af" />
      <path d="M43 66 Q50 71 50 64 Q50 71 57 66" fill="none" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" />
      {hat === 'glasses' && (
        <g stroke="#1e293b" strokeWidth="2.5" fill="none">
          <circle cx="38" cy="50" r="9.5" />
          <circle cx="62" cy="50" r="9.5" />
          <line x1="47.5" y1="50" x2="52.5" y2="50" />
        </g>
      )}
      {hat === 'beret' && <ellipse cx="54" cy="24" rx="22" ry="8" fill="#2563eb" />}
      {hat === 'wizard' && <polygon points="30,26 50,-4 70,26" fill="#7c3aed" />}
      {hat === 'crown' && <polygon points="34,26 32,10 42,19 50,8 58,19 68,10 66,26" fill="#fbbf24" />}
    </svg>
  );
};
