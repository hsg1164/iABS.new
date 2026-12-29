import React from 'react';

/* Hand-drawn icons for popular Saudi apps that are not on the App Store CDN lookup. */

export const StcPayGlyph: React.FC = () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
            <clipPath id="asp-ex-stc"><rect width="64" height="64" rx="15" /></clipPath>
            <linearGradient id="asp-ex-stc-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#8d5bff" /><stop offset="0.55" stopColor="#6328f5" /><stop offset="1" stopColor="#3d12cf" />
            </linearGradient>
        </defs>
        <g clipPath="url(#asp-ex-stc)">
            <rect width="64" height="64" fill="url(#asp-ex-stc-bg)" />
            <ellipse cx="20" cy="8" rx="36" ry="22" fill="#fff" fillOpacity="0.16" />
            <path d="M8 21 C 8 18.2 10.2 16 13 16 H 51 C 53.8 16 56 18.2 56 21 V 44 C 56 46.8 53.8 49 51 49 H 13 C 10.2 49 8 46.8 8 44 Z" fill="#fff" fillOpacity="0.16" />
            <circle cx="48" cy="16" r="12" fill="#b28dff" fillOpacity="0.45" />
            <text x="12" y="40" fontFamily="Inter, Arial, sans-serif" fontSize="23" fontWeight="900" fontStyle="italic" fill="#fff" letterSpacing="-1.4">stc</text>
            <rect x="45.5" y="34" width="8.5" height="8.5" rx="2.8" fill="#53fcb8" />
            <circle cx="49.75" cy="38.25" r="1.6" fill="#3d12cf" />
        </g>
    </svg>
);

export const TabbyGlyph: React.FC = () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
            <clipPath id="asp-ex-tby"><rect width="64" height="64" rx="15" /></clipPath>
            <linearGradient id="asp-ex-tby-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ff88a6" /><stop offset="0.5" stopColor="#ff4f7d" /><stop offset="1" stopColor="#e62862" />
            </linearGradient>
        </defs>
        <g clipPath="url(#asp-ex-tby)">
            <rect width="64" height="64" fill="url(#asp-ex-tby-bg)" />
            <ellipse cx="24" cy="8" rx="38" ry="23" fill="#fff" fillOpacity="0.16" />
            <text x="32" y="38" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontSize="20" fontWeight="900" fill="#fff" letterSpacing="-1.2">tabby</text>
            <path d="M16 46 C 24 50 40 50 48 46" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="2.4" strokeLinecap="round" />
        </g>
    </svg>
);

export const HarajGlyph: React.FC = () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
            <clipPath id="asp-ex-hrj"><rect width="64" height="64" rx="15" /></clipPath>
            <linearGradient id="asp-ex-hrj-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ff5a5f" /><stop offset="0.5" stopColor="#ef2d36" /><stop offset="1" stopColor="#b80f1c" />
            </linearGradient>
        </defs>
        <g clipPath="url(#asp-ex-hrj)">
            <rect width="64" height="64" fill="url(#asp-ex-hrj-bg)" />
            <ellipse cx="24" cy="8" rx="36" ry="22" fill="#fff" fillOpacity="0.16" />
            <text x="32" y="41" textAnchor="middle" fontFamily="Tajawal, 'Noto Sans Arabic', Arial, sans-serif" fontSize="25" fontWeight="900" fill="#fff">حراج</text>
            <rect x="22" y="47" width="20" height="3" rx="1.5" fill="#fff" fillOpacity="0.85" />
        </g>
    </svg>
);

export const AqarGlyph: React.FC = () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
            <clipPath id="asp-ex-aqr"><rect width="64" height="64" rx="15" /></clipPath>
            <linearGradient id="asp-ex-aqr-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#35a4ff" /><stop offset="0.55" stopColor="#0c6fe8" /><stop offset="1" stopColor="#0743a8" />
            </linearGradient>
        </defs>
        <g clipPath="url(#asp-ex-aqr)">
            <rect width="64" height="64" fill="url(#asp-ex-aqr-bg)" />
            <ellipse cx="24" cy="8" rx="36" ry="22" fill="#fff" fillOpacity="0.16" />
            <path d="M12 36 L 32 16 L 52 36" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M18 36 V 50 H 46 V 36" fill="#fff" fillOpacity="0.95" />
            <rect x="27" y="38" width="10" height="12" rx="2" fill="#0c6fe8" />
            <circle cx="47" cy="18" r="5.5" fill="#ffd60a" />
        </g>
    </svg>
);

export const AbuSaadLogo: React.FC<{ size?: number }> = ({ size = 42 }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
        <defs>
            <linearGradient id="asp-abu-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ff7a45" /><stop offset="0.5" stopColor="#ff2d2d" /><stop offset="1" stopColor="#8f0f1f" />
            </linearGradient>
        </defs>
        <rect width="48" height="48" rx="14" fill="url(#asp-abu-bg)" />
        <rect x="1" y="1" width="46" height="46" rx="13" fill="none" stroke="#fff" strokeOpacity="0.24" />
        <path d="M13 33 C 13 26 18 21 24 21 C 30 21 35 26 35 33" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="24" cy="17" r="4.2" fill="#fff" />
        <path d="M17 36 H 31" stroke="#fff" strokeOpacity="0.6" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
);
