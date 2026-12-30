import React from 'react';

/* Hand-drawn Apple app icons — crisp at any size. Every gradient id is namespaced. */
export type AppleGlyphName =
    | 'calendar' | 'photos' | 'camera' | 'maps' | 'tv' | 'clock' | 'notes' | 'stocks'
    | 'news' | 'podcasts' | 'appstore' | 'health' | 'settings' | 'shortcuts' | 'mail'
    | 'reminders' | 'phone' | 'safari' | 'messages' | 'music'
    | 'facetime' | 'weather' | 'calculator' | 'files' | 'voicememo' | 'fitness' | 'wallet'
    | 'books' | 'contacts' | 'findmy' | 'freeform' | 'journal' | 'applestore' | 'translate';

const APPLE_PATH = 'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.56-1.702';
const APPSTORE_PATH = 'M8.8086 14.9194l6.1107-11.0368c.0837-.1513.1682-.302.2437-.4584.0685-.142.1267-.2854.1646-.4403.0803-.3259.0588-.6656-.066-.9767-.1238-.3095-.3417-.5678-.6201-.7355a1.4175 1.4175 0 0 0-.921-.1924c-.3207.043-.6135.1935-.8443.4288-.1094.1118-.1996.2361-.2832.369-.092.1463-.175.2979-.259.4492l-.3864.6979-.3865-.6979c-.0837-.1515-.1667-.303-.2587-.4492-.0837-.1329-.1739-.2572-.2835-.369-.2305-.2353-.5233-.3857-.844-.429a1.4181 1.4181 0 0 0-.921.1926c-.2784.1677-.4964.426-.6203.7355-.1246.311-.1461.6508-.066.9767.038.155.0962.2984.1648.4403.0753.1564.1598.307.2437.4584l1.248 2.2543-4.8625 8.7825H2.0295c-.1676 0-.3351-.0007-.5026.0092-.1522.009-.3004.0284-.448.0714-.3108.0906-.5822.2798-.7783.548-.195.2665-.3006.5929-.3006.9279 0 .3352.1057.6612.3006.9277.196.2683.4675.4575.7782.548.1477.043.296.0623.4481.0715.1675.01.335.009.5026.009h13.0974c.0171-.0357.059-.1294.1-.2697.415-1.4151-.6156-2.843-2.0347-2.843zM3.113 18.5418l-.7922 1.5008c-.0818.1553-.1644.31-.2384.4705-.067.1458-.124.293-.1611.452-.0785.3346-.0576.6834.0645 1.0029.1212.3175.3346.583.607.7549.2727.172.5891.2416.9013.1975.3139-.044.6005-.1986.8263-.4402.1072-.1148.1954-.2424.2772-.3787.0902-.1503.1714-.3059.2535-.4612L6 19.4636c-.0896-.149-.9473-1.4704-2.887-.9218m20.5861-3.0056a1.4707 1.4707 0 0 0-.779-.5407c-.1476-.0425-.2961-.0616-.4483-.0705-.1678-.0099-.3352-.0091-.503-.0091H18.648l-4.3891-7.817c-.6655.7005-.9632 1.485-1.0773 2.1976-.1655 1.0333.0367 2.0934.546 3.0004l5.2741 9.3933c.084.1494.167.299.2591.4435.0837.131.1739.2537.2836.364.231.2323.5238.3809.8449.4232.3192.0424.643-.0244.9217-.1899.2784-.1653.4968-.4204.621-.7257.1246-.3072.146-.6425.0658-.9641-.0381-.1529-.0962-.2945-.165-.4346-.0753-.1543-.1598-.303-.2438-.4524l-1.216-2.1662h1.596c.1677 0 .3351.0009.5029-.009.1522-.009.3007-.028.4483-.0705a1.4707 1.4707 0 0 0 .779-.5407A1.5386 1.5386 0 0 0 24 16.452a1.539 1.539 0 0 0-.3009-.9158Z';
const CANVA_PATH = 'M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zM6.962 7.68c.754 0 1.337.549 1.405 1.2.069.583-.171 1.097-.822 1.406-.343.171-.48.172-.549.069-.034-.069 0-.137.069-.206.617-.514.617-.926.548-1.508-.034-.378-.308-.618-.583-.618-1.2 0-2.914 2.674-2.674 4.629.103.754.549 1.646 1.509 1.646.308 0 .65-.103.96-.24.5-.264.799-.47 1.097-.8-.073-.885.704-2.046 1.851-2.046.515 0 .926.205.96.583.068.514-.377.582-.514.582s-.378-.034-.378-.17c-.034-.138.309-.07.275-.378-.035-.206-.24-.274-.446-.274-.72 0-1.131.994-1.029 1.611.035.275.172.549.447.549.205 0 .514-.31.617-.755.068-.308.343-.514.583-.514.102 0 .17.034.205.171v.138c-.034.137-.137.548-.102.651 0 .069.034.171.17.171.092 0 .436-.18.777-.459.117-.59.253-1.298.253-1.357.034-.24.137-.48.617-.48.103 0 .171.034.205.171v.138l-.136.617c.445-.583 1.097-.994 1.508-.994.172 0 .309.102.309.274 0 .103 0 .274-.069.446-.137.377-.309.96-.412 1.474 0 .137.035.274.207.274.171 0 .685-.206 1.096-.754l.007-.004c-.002-.068-.007-.134-.007-.202 0-.411.035-.754.104-.994.068-.274.411-.514.617-.514.103 0 .205.069.205.171 0 .035 0 .103-.034.137-.137.446-.24.857-.24 1.269 0 .24.034.582.102.788 0 .034.035.069.07.069.068 0 .548-.445.89-1.028-.308-.206-.48-.549-.48-.96 0-.72.446-1.097.858-1.097.343 0 .617.24.617.72 0 .308-.103.65-.274.96h.102a.77.77 0 0 0 .584-.24.293.293 0 0 1 .134-.117c.335-.425.83-.74 1.41-.74.48 0 .924.205.959.582.068.515-.378.618-.515.618l-.002-.002c-.138 0-.377-.035-.377-.172 0-.137.309-.068.274-.376-.034-.206-.24-.275-.446-.275-.686 0-1.13.891-1.028 1.611.034.275.171.583.445.583.206 0 .515-.308.652-.754.068-.274.343-.514.583-.514.103 0 .17.034.205.171 0 .069 0 .206-.137.652-.17.308-.171.48-.137.617.034.274.171.48.309.583.034.034.068.102.068.102 0 .069-.034.138-.137.138-.034 0-.068 0-.103-.035-.514-.205-.72-.548-.789-.891-.205.24-.445.377-.72.377-.445 0-.89-.411-.96-.926a1.609 1.609 0 0 1 .075-.649c-.203.13-.422.203-.623.203h-.17c-.447.652-.927 1.098-1.27 1.303a.896.896 0 0 1-.377.104c-.068 0-.171-.035-.205-.104-.095-.152-.156-.392-.193-.667-.481.527-1.145.805-1.453.805-.343 0-.548-.206-.582-.55v-.376c.102-.754.377-1.2.377-1.337a.074.074 0 0 0-.069-.07c-.24 0-1.028.824-1.166 1.373l-.103.445c-.068.309-.377.515-.582.515-.103 0-.172-.035-.206-.172v-.137l.046-.233c-.435.31-.87.508-1.075.508-.308 0-.48-.172-.514-.412-.206.274-.445.412-.754.412-.352 0-.696-.24-.862-.593-.244.275-.523.553-.852.764-.48.309-1.028.549-1.68.549-.582 0-1.097-.309-1.371-.583-.412-.377-.651-.96-.686-1.509-.205-1.68.823-3.84 2.4-4.8.378-.205.755-.343 1.132-.343zm9.77 3.291c-.104 0-.172.172-.172.343 0 .274.137.583.309.755a1.74 1.74 0 0 0 .102-.583c0-.343-.137-.515-.24-.515z';
const SHAZAM_PATH = 'M12 0C5.373 0-.001 5.371-.001 12c0 6.625 5.374 12 12.001 12s12-5.375 12-12c0-6.629-5.373-12-12-12M9.872 16.736c-1.287 0-2.573-.426-3.561-1.281-1.214-1.049-1.934-2.479-2.029-4.024-.09-1.499.42-2.944 1.436-4.067C6.86 6.101 8.907 4.139 8.993 4.055c.555-.532 1.435-.511 1.966.045.53.557.512 1.439-.044 1.971-.021.02-2.061 1.976-3.137 3.164-.508.564-.764 1.283-.719 2.027.049.789.428 1.529 1.07 2.086.844.73 2.51.891 3.553-.043.619-.559 1.372-1.377 1.38-1.386.52-.567 1.4-.603 1.965-.081.565.52.603 1.402.083 1.969-.035.035-.852.924-1.572 1.572-1.005.902-2.336 1.357-3.666 1.357m8.41-.099c-1.143 1.262-3.189 3.225-3.276 3.309-.27.256-.615.385-.96.385-.368 0-.732-.145-1.006-.43-.531-.559-.512-1.439.044-1.971.021-.02 2.063-1.977 3.137-3.166.508-.563.764-1.283.719-2.027-.048-.789-.428-1.529-1.07-2.084-.844-.73-2.51-.893-3.552.044-.621.556-1.373 1.376-1.38 1.384-.521.566-1.399.604-1.966.084-.564-.521-.604-1.404-.082-1.971.034-.037.85-.926 1.571-1.573 1.979-1.778 5.221-1.813 7.227-.077 1.214 1.051 1.935 2.48 2.028 4.025.092 1.497-.419 2.945-1.434 4.068';
const MEET_PATH = 'M5.53 2.13 0 7.75h5.53zm.398 0v5.62h7.608v3.65l5.47-4.45c-.014-1.22.031-2.25-.025-3.46-.148-1.09-1.287-1.47-2.236-1.36zM23.1 4.32c-.802.295-1.358.995-2.047 1.49-2.506 2.05-4.982 4.12-7.468 6.19 3.025 2.59 6.04 5.18 9.065 7.76 1.218.671 1.428-.814 1.328-1.64v-13a.828.828 0 0 0-.877-.825zM.038 8.15v7.7h5.53v-7.7zm13.577 8.1H6.008v5.62c3.864-.006 7.737.011 11.58-.009 1.02-.07 1.618-1.12 1.468-2.07v-2.51l-5.47-4.68v3.65zm-13.577 0c.02 1.44-.041 2.88.033 4.31.162.948 1.158 1.43 2.047 1.31h3.464v-5.62z';

const FONT = 'Inter, -apple-system, BlinkMacSystemFont, "SF Pro Display", Arial, sans-serif';

/* Gear polygon (12 teeth) */
const GEAR_POINTS = (() => {
    const pts: string[] = [];
    const teeth = 12;
    for (let i = 0; i < teeth * 4; i++) {
        const a = (i / (teeth * 4)) * Math.PI * 2 - Math.PI / 2;
        const r = i % 4 === 1 || i % 4 === 2 ? 26.5 : 21.4;
        pts.push(`${(32 + Math.cos(a) * r).toFixed(2)},${(32 + Math.sin(a) * r).toFixed(2)}`);
    }
    return pts.join(' ');
})();

const riyadhHm = (now?: Date) => {
    try {
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(now || new Date());
        const g = (t: string) => Number(parts.find(p => p.type === t)?.value ?? 0);
        return { h: g('hour'), m: g('minute'), s: g('second') };
    } catch { return { h: 9, m: 41, s: 0 }; }
};

const Noise: React.FC<{ id: string }> = ({ id }) => (
    <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" result="n" />
        <feColorMatrix in="n" type="saturate" values="0" />
        <feComponentTransfer><feFuncA type="linear" slope="0.22" /></feComponentTransfer>
        <feComposite operator="in" in2="SourceGraphic" />
    </filter>
);

export const AppleGlyph: React.FC<{ name: AppleGlyphName; now?: Date }> = ({ name, now }) => {
    const time = riyadhHm(now);

    switch (name) {
        case 'calendar': {
            let weekday = 'أربعاء';
            let day = '9';
            try {
                const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Riyadh', weekday: 'short', day: 'numeric' }).formatToParts(now || new Date());
                const wd = parts.find(p => p.type === 'weekday')?.value?.toUpperCase();
                const d = parts.find(p => p.type === 'day')?.value;
                const arDays: Record<string, string> = { SUN: 'أحد', MON: 'اثنين', TUE: 'ثلاثاء', WED: 'أربعاء', THU: 'خميس', FRI: 'جمعة', SAT: 'سبت' };
                if (wd && arDays[wd]) weekday = arDays[wd];
                if (d) day = d;
            } catch { /* keep fallback date */ }
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs><clipPath id="asp-ic-cal"><rect width="64" height="64" rx="15" /></clipPath></defs>
                    <g clipPath="url(#asp-ic-cal)">
                        <rect width="64" height="64" fill="#ffffff" />
                        <text x="32" y="16.5" textAnchor="middle" fontFamily={FONT} fontSize="10" fontWeight="800" fill="#ff3b30" letterSpacing="0">{weekday}</text>
                        <text x="32" y="52" textAnchor="middle" fontFamily={FONT} fontSize="37" fontWeight="600" fill="#1c1c1e" letterSpacing="-1">{day}</text>
                    </g>
                </svg>
            );
        }

        case 'photos': {
            const petals = ['#ff9500', '#ffcc00', '#34c759', '#00c7be', '#007aff', '#5856d6', '#af52de', '#ff2d55'];
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs><clipPath id="asp-ic-photos"><rect width="64" height="64" rx="15" /></clipPath></defs>
                    <g clipPath="url(#asp-ic-photos)">
                        <rect width="64" height="64" fill="#fff" />
                        {petals.map((c, i) => (
                            <ellipse key={i} cx="32" cy="19" rx="8.4" ry="11.6" fill={c} fillOpacity="0.82" transform={`rotate(${i * 45} 32 32)`} style={{ mixBlendMode: 'multiply' }} />
                        ))}
                        <circle cx="32" cy="32" r="5.4" fill="#fff" fillOpacity="0.92" />
                    </g>
                </svg>
            );
        }

        case 'camera':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-cam"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-cam-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8e8ed" /><stop offset="1" stopColor="#9c9ca5" /></linearGradient>
                        <linearGradient id="asp-ic-cam-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4b4b50" /><stop offset="1" stopColor="#1f1f22" /></linearGradient>
                        <radialGradient id="asp-ic-cam-lens" cx="0.38" cy="0.34" r="0.75"><stop offset="0" stopColor="#7ac8ff" /><stop offset="0.32" stopColor="#2d3b78" /><stop offset="0.7" stopColor="#12121e" /><stop offset="1" stopColor="#000" /></radialGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-cam)">
                        <rect width="64" height="64" fill="url(#asp-ic-cam-bg)" />
                        <rect x="24" y="12" width="17" height="11" rx="4" fill="#2a2a2e" />
                        <rect x="7" y="20" width="50" height="31" rx="8" fill="url(#asp-ic-cam-body)" />
                        <rect x="39" y="17" width="7" height="4" rx="2" fill="#ffd60a" />
                        <circle cx="33" cy="36" r="13.2" fill="#161619" stroke="#6e6e76" strokeWidth="2.2" />
                        <circle cx="33" cy="36" r="9.2" fill="url(#asp-ic-cam-lens)" />
                        <circle cx="29.6" cy="32.4" r="2.4" fill="#fff" fillOpacity="0.65" />
                        <circle cx="47" cy="26.5" r="2.2" fill="#1b1b1e" />
                        <circle cx="47" cy="26.5" r="0.9" fill="#ff9f0a" />
                    </g>
                </svg>
            );

        case 'maps':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-maps"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-maps-water" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9ed8ff" /><stop offset="1" stopColor="#58b6ff" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-maps)">
                        <rect width="64" height="64" fill="#e6f2e2" />
                        <path d="M-6 42 C 12 32 28 36 44 44 C 52 48 58 50 70 48 L 70 70 L -6 70 Z" fill="#b7e2b0" />
                        <path d="M42 -6 C 38 10 46 18 62 22 L 70 24 L 70 -6 Z" fill="url(#asp-ic-maps-water)" />
                        <path d="M-6 8 C 10 10 16 16 18 26 C 20 34 16 42 8 50 C 3 55 1 61 0 70 L -6 70 Z" fill="url(#asp-ic-maps-water)" />
                        <path d="M-4 52 C 14 42 26 28 22 -4" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
                        <path d="M64 26 C 44 29 36 42 33 68" fill="none" stroke="#ffd60a" strokeWidth="4.2" />
                        <path d="M-2 26 L 66 34 M 14 -2 L 28 66 M 46 -2 L 40 66" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeOpacity="0.95" />
                        <circle cx="21" cy="25" r="10.6" fill="#fff" />
                        <circle cx="21" cy="25" r="8.8" fill="#0a84ff" />
                        <path d="M21 18.4 L 26.4 30.2 L 21 27.6 L 15.6 30.2 Z" fill="#fff" />
                        <circle cx="45" cy="43" r="5.4" fill="#ff3b30" stroke="#fff" strokeWidth="1.8" />
                    </g>
                </svg>
            );

        case 'tv':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-tv"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-tv-bg" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stopColor="#3d3d44" /><stop offset="0.45" stopColor="#17171b" /><stop offset="1" stopColor="#000" /></linearGradient>
                        <linearGradient id="asp-ic-tv-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.14" /><stop offset="0.4" stopColor="#fff" stopOpacity="0" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-tv)">
                        <rect width="64" height="64" fill="url(#asp-ic-tv-bg)" />
                        <rect width="64" height="30" fill="url(#asp-ic-tv-sheen)" />
                        <g transform="translate(6.5 15) scale(1.5)"><path d={APPLE_PATH} fill="#fff" /></g>
                        <text x="39.5" y="39.5" fontFamily={FONT} fontSize="20" fontWeight="800" fill="#fff" letterSpacing="-0.8">tv</text>
                    </g>
                </svg>
            );

        case 'clock': {
            const hourAngle = ((time.h % 12) + time.m / 60) * 30;
            const minAngle = (time.m + time.s / 60) * 6;
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-clock"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-clock-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#242428" /><stop offset="1" stopColor="#000" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-clock)">
                        <rect width="64" height="64" fill="url(#asp-ic-clock-bg)" />
                        <circle cx="32" cy="32" r="24.5" fill="none" stroke="#fff" strokeWidth="2.6" />
                        {Array.from({ length: 12 }).map((_, i) => (
                            <line key={i} x1="32" y1="11.2" x2="32" y2={i % 3 === 0 ? 15.6 : 13.8} stroke="#fff" strokeWidth={i % 3 === 0 ? 1.9 : 1.1} strokeLinecap="round" transform={`rotate(${i * 30} 32 32)`} />
                        ))}
                        <line x1="32" y1="32" x2="32" y2="20.5" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" transform={`rotate(${hourAngle} 32 32)`} />
                        <line x1="32" y1="32" x2="32" y2="14.2" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${minAngle} 32 32)`} />
                        <line x1="32" y1="34" x2="32" y2="15" stroke="#ff9f0a" strokeWidth="1.2" strokeLinecap="round" transform={`rotate(${time.s * 6} 32 32)`} />
                        <circle cx="32" cy="32" r="2.3" fill="#ff9f0a" />
                    </g>
                </svg>
            );
        }

        case 'notes':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-notes"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-notes-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe14a" /><stop offset="1" stopColor="#ffcc00" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-notes)">
                        <rect width="64" height="64" fill="#fffdf6" />
                        <rect width="64" height="20" fill="url(#asp-ic-notes-top)" />
                        {[29.5, 38, 46.5, 55].map(y => <line key={y} x1="9" y1={y} x2="55" y2={y} stroke="#d5d1c2" strokeWidth="1.5" />)}
                    </g>
                </svg>
            );

        case 'stocks':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-stocks"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-stocks-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#30d158" stopOpacity="0.5" /><stop offset="1" stopColor="#30d158" stopOpacity="0" /></linearGradient>
                        <linearGradient id="asp-ic-stocks-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1d1f24" /><stop offset="1" stopColor="#050506" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-stocks)">
                        <rect width="64" height="64" fill="url(#asp-ic-stocks-bg)" />
                        {[16, 26, 36, 46].map(y => <line key={y} x1="8" y1={y} x2="56" y2={y} stroke="#fff" strokeOpacity="0.07" strokeWidth="1" />)}
                        {[14, 24, 34, 44, 54].map((x, i) => <line key={x} x1={x} y1={18 + (i % 3) * 5} x2={x} y2={50 - (i % 2) * 4} stroke="#fff" strokeOpacity="0.14" strokeWidth="1.1" />)}
                        <path d="M6 46 L14 41 L21 43 L28 32 L35 35 L42 24 L49 27 L58 12 L58 58 L6 58 Z" fill="url(#asp-ic-stocks-area)" />
                        <polyline points="6,46 14,41 21,43 28,32 35,35 42,24 49,27 58,12" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="58" cy="12" r="3" fill="#30d158" stroke="#fff" strokeWidth="1.3" />
                    </g>
                </svg>
            );

        case 'news':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-news"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-news-g" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#ff6482" /><stop offset="0.55" stopColor="#ff375f" /><stop offset="1" stopColor="#ff1f4b" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-news)">
                        <rect width="64" height="64" fill="#fff" />
                        <path d="M16 47 L46 17 L54 25 L24 55 Z" fill="url(#asp-ic-news-g)" opacity="0.16" />
                        <text x="32" y="48" textAnchor="middle" fontFamily={FONT} fontSize="45" fontWeight="900" fontStyle="italic" fill="url(#asp-ic-news-g)" letterSpacing="-3">N</text>
                    </g>
                </svg>
            );

        case 'podcasts':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-pod"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-pod-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d56bff" /><stop offset="0.5" stopColor="#9b4dff" /><stop offset="1" stopColor="#6a2ee8" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-pod)">
                        <rect width="64" height="64" fill="url(#asp-ic-pod-bg)" />
                        <circle cx="32" cy="32" r="34" fill="#fff" fillOpacity="0.06" />
                        <circle cx="32" cy="30" r="5" fill="#fff" />
                        <path d="M32 35 C 27.5 35 25 39 25.5 44 L 27.5 52 H 36.5 L 38.5 44 C 39 39 36.5 35 32 35 Z" fill="#fff" />
                        <path d="M22.5 25.5 A 12.5 13.5 0 0 0 22.5 42" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
                        <path d="M41.5 25.5 A 12.5 13.5 0 0 1 41.5 42" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
                        <path d="M16 19.5 A 21.5 22 0 0 0 16 49" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="3.2" strokeLinecap="round" />
                        <path d="M48 19.5 A 21.5 22 0 0 1 48 49" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="3.2" strokeLinecap="round" />
                    </g>
                </svg>
            );

        case 'appstore':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-as"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-as-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1fc3ff" /><stop offset="1" stopColor="#0a6cff" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-as)">
                        <rect width="64" height="64" fill="url(#asp-ic-as-bg)" />
                        <circle cx="32" cy="15" r="34" fill="#fff" fillOpacity="0.12" />
                        <g transform="translate(10.5 10.5) scale(1.79)"><path d={APPSTORE_PATH} fill="#fff" /></g>
                    </g>
                </svg>
            );

        case 'health':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-health"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-health-h" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stopColor="#ff6482" /><stop offset="1" stopColor="#ff2d55" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-health)">
                        <rect width="64" height="64" fill="#fff" />
                        <path d="M32 53 C 13.5 40 8 31.5 8 22.5 C 8 14.5 14 9.5 20.5 9.5 C 25.5 9.5 29.6 12.3 32 17 C 34.4 12.3 38.5 9.5 43.5 9.5 C 50 9.5 56 14.5 56 22.5 C 56 31.5 50.5 40 32 53 Z" fill="url(#asp-ic-health-h)" />
                        <polyline points="13,30 23,30 27,23 32,38 36.5,28 51,28" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.95" />
                    </g>
                </svg>
            );

        case 'settings':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-set"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-set-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e2e2e7" /><stop offset="1" stopColor="#8e8e93" /></linearGradient>
                        <linearGradient id="asp-ic-set-gear" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f5f5f7" /><stop offset="0.45" stopColor="#a7a7ad" /><stop offset="0.7" stopColor="#d9d9de" /><stop offset="1" stopColor="#77777e" /></linearGradient>
                        <radialGradient id="asp-ic-set-hole" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stopColor="#3a3a3e" /><stop offset="1" stopColor="#141416" /></radialGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-set)">
                        <rect width="64" height="64" fill="url(#asp-ic-set-bg)" />
                        <ellipse cx="32" cy="36" rx="26" ry="24" fill="#000" fillOpacity="0.16" />
                        <polygon points={GEAR_POINTS} fill="url(#asp-ic-set-gear)" stroke="#5f5f66" strokeWidth="0.8" strokeLinejoin="round" />
                        <circle cx="32" cy="32" r="16.2" fill="#8c8c92" stroke="#f0f0f4" strokeOpacity="0.65" strokeWidth="1" />
                        <circle cx="32" cy="32" r="11.6" fill="url(#asp-ic-set-hole)" />
                        <circle cx="32" cy="32" r="6.4" fill="#c9c9cf" />
                        <circle cx="32" cy="32" r="2.6" fill="#232326" />
                    </g>
                </svg>
            );

        case 'shortcuts':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-short"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-short-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#33b6ff" /><stop offset="0.45" stopColor="#5e5ce6" /><stop offset="1" stopColor="#c44dff" /></linearGradient>
                        <linearGradient id="asp-ic-short-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff8bb0" /><stop offset="1" stopColor="#ff2d78" /></linearGradient>
                        <linearGradient id="asp-ic-short-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8df2ff" /><stop offset="1" stopColor="#2a7cff" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-short)">
                        <rect width="64" height="64" fill="url(#asp-ic-short-bg)" />
                        <ellipse cx="20" cy="12" rx="34" ry="22" fill="#fff" fillOpacity="0.16" transform="rotate(-25 20 12)" />
                        <rect x="23" y="10" width="19" height="44" rx="9.5" fill="url(#asp-ic-short-a)" transform="rotate(38 32.5 32)" style={{ mixBlendMode: 'screen' }} />
                        <rect x="22" y="10" width="19" height="44" rx="9.5" fill="url(#asp-ic-short-b)" transform="rotate(-38 31.5 32)" style={{ mixBlendMode: 'screen' }} />
                    </g>
                </svg>
            );

        case 'mail':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-mail"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-mail-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2bb8ff" /><stop offset="1" stopColor="#0a7cff" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-mail)">
                        <rect width="64" height="64" fill="url(#asp-ic-mail-bg)" />
                        <rect x="7" y="17" width="50" height="32" rx="6" fill="#f4fbff" />
                        <path d="M8.5 20 L32 36 L55.5 20" fill="none" stroke="#0a84ff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M9 46 L25.5 31.5 M55 46 L38.5 31.5" stroke="#b7dcff" strokeWidth="2" strokeLinecap="round" />
                    </g>
                </svg>
            );

        case 'reminders':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs><clipPath id="asp-ic-rem"><rect width="64" height="64" rx="15" /></clipPath></defs>
                    <g clipPath="url(#asp-ic-rem)">
                        <rect width="64" height="64" fill="#fff" />
                        {[
                            { y: 16.5, c: '#ff3b30' }, { y: 27.5, c: '#0a84ff' }, { y: 38.5, c: '#ff9500' }, { y: 49.5, c: '#34c759' },
                        ].map(r => (
                            <g key={r.y}>
                                <circle cx="13.5" cy={r.y} r="4.6" fill={r.c} />
                                <line x1="22" y1={r.y} x2="53" y2={r.y} stroke="#c9c9ce" strokeWidth="2.6" strokeLinecap="round" />
                            </g>
                        ))}
                    </g>
                </svg>
            );

        case 'phone':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-phone"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-phone-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#77f07f" /><stop offset="0.5" stopColor="#35d158" /><stop offset="1" stopColor="#1fb347" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-phone)">
                        <rect width="64" height="64" fill="url(#asp-ic-phone-bg)" />
                        <ellipse cx="22" cy="10" rx="36" ry="23" fill="#fff" fillOpacity="0.22" />
                        <g transform="translate(11.5 11.5) scale(1.72)">
                            <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" fill="#fff" />
                        </g>
                    </g>
                </svg>
            );

        case 'safari':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-saf"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-saf-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1fc9ff" /><stop offset="1" stopColor="#0a6cff" /></linearGradient>
                        <radialGradient id="asp-ic-saf-face" cx="0.5" cy="0.4" r="0.65"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e4f2ff" /></radialGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-saf)">
                        <rect width="64" height="64" fill="url(#asp-ic-saf-bg)" />
                        <circle cx="32" cy="32" r="26" fill="url(#asp-ic-saf-face)" stroke="#d7ecff" strokeWidth="1.6" />
                        <circle cx="32" cy="32" r="23.4" fill="none" stroke="#0a84ff" strokeOpacity="0.35" strokeWidth="1.1" />
                        {Array.from({ length: 24 }).map((_, i) => (
                            <line key={i} x1="32" y1="9.4" x2="32" y2={i % 6 === 0 ? 13.6 : 11.6} stroke="#5a95d6" strokeWidth={i % 6 === 0 ? 1.5 : 0.8} strokeLinecap="round" transform={`rotate(${i * 15} 32 32)`} />
                        ))}
                        <g transform="rotate(45 32 32)">
                            <path d="M32 10 L37.2 32 L32 32 Z" fill="#ff3b30" />
                            <path d="M32 54 L26.8 32 L32 32 Z" fill="#c7d6e8" />
                        </g>
                        <circle cx="32" cy="32" r="2.4" fill="#fff" stroke="#c7d6e8" strokeWidth="0.8" />
                    </g>
                </svg>
            );

        case 'messages':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-msg"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-msg-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#78f07e" /><stop offset="0.5" stopColor="#35d158" /><stop offset="1" stopColor="#1fb347" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-msg)">
                        <rect width="64" height="64" fill="url(#asp-ic-msg-bg)" />
                        <ellipse cx="22" cy="10" rx="36" ry="23" fill="#fff" fillOpacity="0.22" />
                        <path d="M32 15 C 19 15 10.5 22.3 10.5 31.5 C 10.5 36.6 13.3 41.2 17.8 44.3 C 17.5 47.2 15.9 50.1 13.8 52.2 C 17.8 52 21.4 50.6 24.2 48.5 C 26.7 49.2 29.3 49.6 32 49.6 C 45 49.6 53.5 42.3 53.5 31.5 C 53.5 22.3 45 15 32 15 Z" fill="#fff" />
                    </g>
                </svg>
            );

        case 'music':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-music"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-music-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff6482" /><stop offset="0.55" stopColor="#fa2d48" /><stop offset="1" stopColor="#e51b3d" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-music)">
                        <rect width="64" height="64" fill="url(#asp-ic-music-bg)" />
                        <ellipse cx="22" cy="10" rx="36" ry="22" fill="#fff" fillOpacity="0.16" />
                        <path d="M25 43.5 V 20 L 49 14 V 38" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
                        <path d="M25 25 L 49 19" stroke="#fff" strokeWidth="4" />
                        <ellipse cx="20" cy="44.5" rx="7.2" ry="5.7" fill="#fff" transform="rotate(-18 20 44.5)" />
                        <ellipse cx="44" cy="39" rx="7.2" ry="5.7" fill="#fff" transform="rotate(-18 44 39)" />
                    </g>
                </svg>
            );

        case 'facetime':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-ft"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-ft-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#77f07f" /><stop offset="1" stopColor="#1fb347" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-ft)">
                        <rect width="64" height="64" fill="url(#asp-ic-ft-bg)" />
                        <ellipse cx="22" cy="10" rx="36" ry="23" fill="#fff" fillOpacity="0.2" />
                        <rect x="8" y="20" width="31" height="25" rx="7" fill="#fff" />
                        <path d="M41.5 29 L55 20.5 V44.5 L41.5 36 Z" fill="#fff" />
                    </g>
                </svg>
            );

        case 'weather':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-wth"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-wth-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3db8ff" /><stop offset="1" stopColor="#0a5cff" /></linearGradient>
                        <linearGradient id="asp-ic-wth-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d6ebff" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-wth)">
                        <rect width="64" height="64" fill="url(#asp-ic-wth-bg)" />
                        <circle cx="42" cy="22" r="10.5" fill="#ffd60a" />
                        <circle cx="42" cy="22" r="14" fill="#ffd60a" fillOpacity="0.22" />
                        <path d="M18 47 C 12 47 8 43 8 37.6 C 8 32.6 11.8 28.8 16.8 28.3 C 18.4 21.7 24.3 17 31.3 17 C 39.4 17 46 23.3 46.3 31.2 C 51 31.9 54.6 35.7 54.6 40.2 C 54.6 44.3 51.3 47 46.5 47 Z" fill="url(#asp-ic-wth-cloud)" />
                    </g>
                </svg>
            );

        case 'calculator':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-calc"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-calc-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c2c2e" /><stop offset="1" stopColor="#0c0c0d" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-calc)">
                        <rect width="64" height="64" fill="url(#asp-ic-calc-bg)" />
                        <rect x="9" y="8" width="46" height="10" rx="3" fill="#1b1b1d" />
                        <text x="51" y="16" textAnchor="end" fontFamily={FONT} fontSize="8" fontWeight="600" fill="#fff">1,024</text>
                        {[0, 1, 2].map(r => [0, 1, 2].map(c => (
                            <rect key={`${r}-${c}`} x={10 + c * 12} y={23 + r * 12} width="10" height="10" rx="2.6" fill={c === 2 ? '#ff9f0a' : '#5a5a5e'} />
                        )))}
                        <rect x="10" y="47" width="22" height="8.5" rx="2.6" fill="#5a5a5e" />
                        <rect x="34" y="47" width="10" height="8.5" rx="2.6" fill="#5a5a5e" />
                        <rect x="46" y="23" width="10" height="32.5" rx="2.6" fill="#ff9f0a" />
                    </g>
                </svg>
            );

        case 'files':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-files"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-files-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#e8eef7" /></linearGradient>
                        <linearGradient id="asp-ic-files-fold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#55b8ff" /><stop offset="1" stopColor="#0a7cff" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-files)">
                        <rect width="64" height="64" fill="url(#asp-ic-files-bg)" />
                        <path d="M8 19 C 8 16 10.4 13.6 13.4 13.6 H 25 L 30 19 H 50.6 C 53.6 19 56 21.4 56 24.4 V 44.6 C 56 47.6 53.6 50 50.6 50 H 13.4 C 10.4 50 8 47.6 8 44.6 Z" fill="url(#asp-ic-files-fold)" />
                        <path d="M8 25 H 56 V 30 H 8 Z" fill="#fff" fillOpacity="0.18" />
                    </g>
                </svg>
            );

        case 'voicememo':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-vm"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-vm-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c2c2f" /><stop offset="1" stopColor="#08080a" /></linearGradient>
                        <linearGradient id="asp-ic-vm-wave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff6482" /><stop offset="1" stopColor="#ff2d55" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-vm)">
                        <rect width="64" height="64" fill="url(#asp-ic-vm-bg)" />
                        {[9, 16, 23, 30, 37, 44, 51, 55].map((x, i) => {
                            const h = [10, 20, 34, 24, 42, 28, 16, 8][i];
                            return <rect key={x} x={x} y={32 - h / 2} width="3.8" height={h} rx="1.9" fill="url(#asp-ic-vm-wave)" />;
                        })}
                    </g>
                </svg>
            );

        case 'fitness':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs><clipPath id="asp-ic-fit"><rect width="64" height="64" rx="15" /></clipPath></defs>
                    <g clipPath="url(#asp-ic-fit)">
                        <rect width="64" height="64" fill="#0a0a0c" />
                        <g transform="rotate(-90 32 32)" fill="none" strokeLinecap="round">
                            <circle cx="32" cy="32" r="24" stroke="#3a1220" strokeWidth="5" />
                            <circle cx="32" cy="32" r="24" stroke="#fa2d55" strokeWidth="5" strokeDasharray="126 151" />
                            <circle cx="32" cy="32" r="17.5" stroke="#12301c" strokeWidth="5" />
                            <circle cx="32" cy="32" r="17.5" stroke="#a4ff3a" strokeWidth="5" strokeDasharray="86 110" />
                            <circle cx="32" cy="32" r="11" stroke="#0c2a33" strokeWidth="5" />
                            <circle cx="32" cy="32" r="11" stroke="#2ee6f6" strokeWidth="5" strokeDasharray="48 69" />
                        </g>
                    </g>
                </svg>
            );

        case 'wallet':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-wal"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-wal-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c2c30" /><stop offset="1" stopColor="#060607" /></linearGradient>
                        <linearGradient id="asp-ic-wal-pouch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2f2f5" /><stop offset="1" stopColor="#b9b9c0" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-wal)">
                        <rect width="64" height="64" fill="url(#asp-ic-wal-bg)" />
                        <rect x="13" y="15" width="38" height="11" rx="4" fill="#34c759" />
                        <rect x="11" y="22" width="42" height="11" rx="4" fill="#ffd60a" />
                        <rect x="9" y="29" width="46" height="12" rx="4" fill="#ff375f" />
                        <rect x="10" y="36" width="44" height="12" rx="4" fill="#0a84ff" />
                        <path d="M6 42 C 6 39.8 7.8 38 10 38 H 54 C 56.2 38 58 39.8 58 42 V 49 C 58 52.4 55.4 55 52 55 H 12 C 8.6 55 6 52.4 6 49 Z" fill="url(#asp-ic-wal-pouch)" />
                        <circle cx="32" cy="47" r="1.7" fill="#8e8e93" />
                    </g>
                </svg>
            );

        case 'books':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-books"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-books-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc24a" /><stop offset="1" stopColor="#ff8a00" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-books)">
                        <rect width="64" height="64" fill="url(#asp-ic-books-bg)" />
                        <path d="M32 18 C 25.5 14.2 16.5 14 10 16.2 V 46.4 C 16.5 44.4 25.5 44.8 32 48.8 Z" fill="#fffdf8" />
                        <path d="M32 18 C 38.5 14.2 47.5 14 54 16.2 V 46.4 C 47.5 44.4 38.5 44.8 32 48.8 Z" fill="#fff3dd" />
                        <path d="M32 18 V 48.8" stroke="#e7d6b6" strokeWidth="1.4" />
                        {[23, 28, 33, 38].map((y, i) => (
                            <g key={y}>
                                <path d={`M15 ${y} C 20 ${y - 1.2} 25 ${y - 1} 28 ${y + 0.8}`} fill="none" stroke="#e3d3b6" strokeWidth="1.3" strokeLinecap="round" />
                                <path d={`M49 ${y} C 44 ${y - 1.2} 39 ${y - 1} 36 ${y + 0.8}`} fill="none" stroke="#e3d3b6" strokeWidth="1.3" strokeLinecap="round" />
                            </g>
                        ))}
                    </g>
                </svg>
            );

        case 'contacts':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-cont"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-cont-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7f7fa" /><stop offset="1" stopColor="#cfcfd6" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-cont)">
                        <rect width="64" height="64" fill="url(#asp-ic-cont-bg)" />
                        <rect x="53" y="10" width="10" height="7" fill="#ff9500" />
                        <rect x="53" y="18" width="10" height="7" fill="#ff3b30" />
                        <rect x="53" y="26" width="10" height="7" fill="#af52de" />
                        <rect x="53" y="34" width="10" height="7" fill="#007aff" />
                        <circle cx="28" cy="24" r="10.5" fill="#8e8e93" />
                        <path d="M8 54 C 8 42 17 36 28 36 C 39 36 48 42 48 54 Z" fill="#8e8e93" />
                        <circle cx="28" cy="24" r="10.5" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.8" />
                    </g>
                </svg>
            );

        case 'findmy':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-find"><rect width="64" height="64" rx="15" /></clipPath>
                        <radialGradient id="asp-ic-find-bg" cx="0.35" cy="0.3" r="0.9"><stop offset="0" stopColor="#6ff08d" /><stop offset="0.6" stopColor="#2bc95a" /><stop offset="1" stopColor="#128a45" /></radialGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-find)">
                        <rect width="64" height="64" fill="url(#asp-ic-find-bg)" />
                        <ellipse cx="22" cy="12" rx="34" ry="22" fill="#fff" fillOpacity="0.22" />
                        <circle cx="32" cy="32" r="23" fill="none" stroke="#fff" strokeOpacity="0.34" strokeWidth="1.5" />
                        <circle cx="32" cy="32" r="15.5" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.5" />
                        <circle cx="32" cy="32" r="8.6" fill="#fff" fillOpacity="0.28" />
                        <circle cx="32" cy="32" r="5" fill="#0a84ff" stroke="#fff" strokeWidth="2.4" />
                    </g>
                </svg>
            );

        case 'freeform':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-free"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-free-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5ac8fa" /><stop offset="1" stopColor="#5856d6" /></linearGradient>
                        <linearGradient id="asp-ic-free-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffcc00" /><stop offset="1" stopColor="#ff9500" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-free)">
                        <rect width="64" height="64" fill="#fff" />
                        <path d="M11 42 C 16 22 28 16 34 26 C 40 36 30 48 22 42 C 16 37 28 28 42 32 C 50 34 53 40 52 46" fill="none" stroke="url(#asp-ic-free-a)" strokeWidth="5.6" strokeLinecap="round" />
                        <path d="M40 16 L 52 19 L 49 31 L 37 28 Z" fill="url(#asp-ic-free-b)" transform="rotate(8 45 23)" />
                        <circle cx="20" cy="40" r="5" fill="#ff375f" fillOpacity="0.85" />
                    </g>
                </svg>
            );

        case 'journal':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-jrn"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-jrn-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff7f2" /><stop offset="1" stopColor="#ffe1d6" /></linearGradient>
                        <linearGradient id="asp-ic-jrn-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb340" /><stop offset="0.5" stopColor="#ff5e7a" /><stop offset="1" stopColor="#af52de" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-jrn)">
                        <rect width="64" height="64" fill="url(#asp-ic-jrn-bg)" />
                        <path d="M32 51 C 17 40 11 33 11 24 C 11 17 16 12 22 12 C 26.5 12 30 14.8 32 19 C 34 14.8 37.5 12 42 12 C 48 12 53 17 53 24 C 53 33 47 40 32 51 Z" fill="url(#asp-ic-jrn-a)" />
                        <path d="M20 30 C 24 36 29 40 36 44" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.6" strokeLinecap="round" />
                    </g>
                </svg>
            );

        case 'applestore':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-as-store"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-as-store-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1fc3ff" /><stop offset="1" stopColor="#0a6cff" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-as-store)">
                        <rect width="64" height="64" fill="url(#asp-ic-as-store-bg)" />
                        <ellipse cx="24" cy="12" rx="36" ry="24" fill="#fff" fillOpacity="0.16" />
                        <path d="M22 22 C 22 16 26 12 32 12 C 38 12 42 16 42 22" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
                        <path d="M15 22 H 49 L 52 50 C 52.3 53 50 55 47 55 H 17 C 14 55 11.7 53 12 50 Z" fill="#fff" />
                        <g transform="translate(26 29) scale(0.5)"><path d={APPLE_PATH} fill="#0a7cff" /></g>
                    </g>
                </svg>
            );

        case 'translate':
            return (
                <svg viewBox="0 0 64 64" aria-hidden="true">
                    <defs>
                        <clipPath id="asp-ic-tr"><rect width="64" height="64" rx="15" /></clipPath>
                        <linearGradient id="asp-ic-tr-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#25b9ff" /><stop offset="1" stopColor="#0a6cff" /></linearGradient>
                    </defs>
                    <g clipPath="url(#asp-ic-tr)">
                        <rect width="64" height="64" fill="url(#asp-ic-tr-bg)" />
                        <path d="M8 15 C 8 11.7 10.7 9 14 9 H 33 C 36.3 9 39 11.7 39 15 V 26 C 39 29.3 36.3 32 33 32 H 22 L 15 38 V 32 H 14 C 10.7 32 8 29.3 8 26 Z" fill="#fff" />
                        <text x="23.5" y="26" textAnchor="middle" fontFamily={FONT} fontSize="17" fontWeight="800" fill="#0a6cff">A</text>
                        <path d="M27 32 C 27 28.7 29.7 26 33 26 H 50 C 53.3 26 56 28.7 56 32 V 44 C 56 47.3 53.3 50 50 50 H 49 V 56 L 42 50 H 33 C 29.7 50 27 47.3 27 44 Z" fill="#0a4bc4" fillOpacity="0.72" />
                        <text x="41.5" y="45" textAnchor="middle" fontFamily="'Noto Sans Arabic', 'Tajawal', sans-serif" fontSize="16" fontWeight="800" fill="#fff">ع</text>
                    </g>
                </svg>
            );

        default:
            return null;
    }
};

/* App icon for Google Meet (official multicolour mark on white). */
export const GoogleMeetGlyph: React.FC = () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs><clipPath id="asp-ic-meet"><rect width="64" height="64" rx="15" /></clipPath></defs>
        <g clipPath="url(#asp-ic-meet)">
            <rect width="64" height="64" fill="#fff" />
            <g transform="translate(5 5) scale(2.25)">
                <path d={MEET_PATH} fill="#00832d" />
                <path d="M0 8.15v7.7h5.53V7.75H0z" fill="#0066da" />
                <path d="M5.928 2.13 0 7.75h5.928z" fill="#00ac47" />
                <path d="M5.928 2.13v5.62h7.608v3.65l5.47-4.45c-.014-1.22.031-2.25-.025-3.46-.148-1.09-1.287-1.47-2.236-1.36z" fill="#00ac47" />
                <path d="M13.536 11.4v-3.65H5.928v5.62h7.608z" fill="#2684fc" />
                <path d="M0 16.25v7.7h5.53v-7.7z" fill="#ffba00" />
                <path d="M13.536 16.25H6.008v5.62h11.58c1.02-.07 1.618-1.12 1.468-2.07v-2.51z" fill="#2684fc" />
                <path d="M23.1 4.32c-.802.295-1.358.995-2.047 1.49-2.506 2.05-4.982 4.12-7.468 6.19 3.025 2.59 6.04 5.18 9.065 7.76 1.218.671 1.428-.814 1.328-1.64v-13a.828.828 0 0 0-.877-.825z" fill="#00ac47" />
            </g>
        </g>
    </svg>
);

/* Used only for the secondary panel mini tiles */
export const AppleLogoMark: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true"><path d={APPLE_PATH} fill="currentColor" /></svg>
);

export const ShazamGlyph: React.FC = () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
            <clipPath id="asp-ic-shz"><rect width="64" height="64" rx="15" /></clipPath>
            <linearGradient id="asp-ic-shz-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2ac9ff" /><stop offset="1" stopColor="#0866ff" /></linearGradient>
        </defs>
        <g clipPath="url(#asp-ic-shz)">
            <rect width="64" height="64" fill="url(#asp-ic-shz-bg)" />
            <g transform="translate(7 7) scale(2.0833)"><path d={SHAZAM_PATH} fill="#fff" /></g>
        </g>
    </svg>
);

export const CanvaGlyph: React.FC = () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
            <clipPath id="asp-ic-cnv"><rect width="64" height="64" rx="15" /></clipPath>
            <linearGradient id="asp-ic-cnv-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#25d4d8" /><stop offset="0.55" stopColor="#3f7bff" /><stop offset="1" stopColor="#7d2ae8" /></linearGradient>
        </defs>
        <g clipPath="url(#asp-ic-cnv)">
            <rect width="64" height="64" fill="url(#asp-ic-cnv-bg)" />
            <g transform="translate(8 9) scale(1.92)"><path d={CANVA_PATH} fill="#fff" /></g>
        </g>
    </svg>
);

export default AppleGlyph;
