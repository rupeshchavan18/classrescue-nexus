import React from 'react';

export const Logo: React.FC<{ size?: number; className?: string }> = ({
  size = 34,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="cr-logo-bg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2DD4BF" />
        <stop offset="52%" stopColor="#22D3EE" />
        <stop offset="100%" stopColor="#6366F1" />
      </linearGradient>
      <linearGradient id="cr-logo-inner" x1="8" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#CFFAFE" />
      </linearGradient>
    </defs>
    <rect width="40" height="40" rx="11" fill="url(#cr-logo-bg)" />
    <rect x="1" y="1" width="38" height="38" rx="10" stroke="white" strokeOpacity="0.28" strokeWidth="1" />
    {/* Geometric interlocking grid/shield pulse symbolizing schedule restoration */}
    <path
      d="M20 8L30 12.5V20.5C30 26.2 25.8 30.8 20 32.5C14.2 30.8 10 26.2 10 20.5V12.5L20 8Z"
      fill="#060B16"
      fillOpacity="0.26"
    />
    <path
      d="M14.5 20.2L18.3 24L25.8 16"
      stroke="url(#cr-logo-inner)"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="14.5" cy="14" r="1.7" fill="white" fillOpacity="0.9" />
    <circle cx="25.5" cy="25.5" r="1.7" fill="white" fillOpacity="0.8" />
  </svg>
);
