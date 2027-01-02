import React from 'react';
import type { Language } from '../types';
import './AbuSaadLauncher.css';

type Feature = { icon: string; ar: [string, string]; en: [string, string] };

const FEATURES: Feature[] = [
    { icon: '/abu-saad/apps/whatsapp.jpg', ar: ['واتساب AI', 'شخصيات ترد عليك'], en: ['WhatsApp AI', 'Personas that reply'] },
    { icon: '/abu-saad/apps/chatgpt.jpg', ar: ['ChatGPT Live', 'محادثة صوتية حية'], en: ['ChatGPT Live', 'Live voice chat'] },
    { icon: '/abu-saad/apps/claude.jpg', ar: ['Claude Live', 'صوت سعودي طبيعي'], en: ['Claude Live', 'Natural Saudi voice'] },
    { icon: '/abu-saad/apps/shahid.jpg', ar: ['شاهد VIP', 'أفلام ومسلسلات وبث'], en: ['Shahid VIP', 'Movies, series & live'] },
    { icon: '/abu-saad/apps/pinterest.jpg', ar: ['Pinterest', 'أفكار وإلهام'], en: ['Pinterest', 'Ideas & inspiration'] },
    { icon: '/abu-saad/apps/haraj.jpg', ar: ['حراج', 'بيع وشراء بسهولة'], en: ['Haraj', 'Buy & sell easily'] },
];

const COPY = {
    ar: {
        kicker: 'تجربة iABS التفاعلية',
        kickerTag: 'جديد',
        titleLead: 'جوال ',
        titleAccent: 'أبو سعد',
        sub: 'آيفون ١٨ برو — تجربة تفاعلية متكاملة في صفحة مستقلة وسريعة',
        stats: [
            { value: '50+', label: 'تطبيق وتجربة' },
            { value: '3', label: 'مساعدات ذكية' },
            { value: '100%', label: 'داخل المتصفح' },
        ],
        badgeLive: 'متاح الآن',
        badgeDevice: 'iPhone 18 Pro',
        badgeNote: 'تجربة تفاعلية كاملة',
        headingLead: 'آيفون ١٨ برو',
        headingAccent: 'بين يديك',
        desc: 'شاشة قفل حقيقية، أكثر من 50 تطبيقاً، واتساب بشخصيات ذكية، وChatGPT وClaude بالصوت السعودي — كلها في تجربة واحدة تفتحها من المتصفح.',
        cta: 'افتح جوال أبو سعد الآن',
        ctaSub: 'تجربة فورية داخل المتصفح',
        note: 'بدون تثبيت · يعمل على الجوال والكمبيوتر',
        floatChatTitle: 'ChatGPT Live',
        floatChatText: 'جاهز يساعدك الآن',
        floatClaudeTitle: 'Claude Live',
        floatClaudeText: 'صوت سعودي طبيعي',
        floatAppsTitle: '+50 تطبيق',
        floatAppsText: 'جاهز للاستكشاف',
    },
    en: {
        kicker: 'iABS Interactive Experience',
        kickerTag: 'NEW',
        titleLead: "Abu Saad's ",
        titleAccent: 'iPhone',
        sub: 'iPhone 18 Pro — a complete interactive experience in a fast standalone page',
        stats: [
            { value: '50+', label: 'Apps & experiences' },
            { value: '3', label: 'Smart assistants' },
            { value: '100%', label: 'In your browser' },
        ],
        badgeLive: 'Available now',
        badgeDevice: 'iPhone 18 Pro',
        badgeNote: 'Full interactive experience',
        headingLead: 'iPhone 18 Pro',
        headingAccent: 'in your hands',
        desc: 'A real lock screen, 50+ apps, WhatsApp with AI personas, and ChatGPT & Claude with a Saudi voice — all in one experience that opens right in your browser.',
        cta: "Open Abu Saad's Phone now",
        ctaSub: 'Instant experience in your browser',
        note: 'No install · Works on mobile & desktop',
        floatChatTitle: 'ChatGPT Live',
        floatChatText: 'Ready to help you',
        floatClaudeTitle: 'Claude Live',
        floatClaudeText: 'Natural Saudi voice',
        floatAppsTitle: '+50 apps',
        floatAppsText: 'Ready to explore',
    },
} as const;

const PhoneGlyph: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="6.5" y="2.5" width="11" height="19" rx="3.2" />
        <path d="M10.4 5.2h3.2M11 18.4h2" />
    </svg>
);

const ArrowGlyph: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
);

const ShieldGlyph: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3 5 5.8v5.4c0 4.2 2.8 7.4 7 9.8 4.2-2.4 7-5.6 7-9.8V5.8L12 3Z" />
        <path d="m9.2 12 2 2 3.6-4" />
    </svg>
);

const SparkGlyph: React.FC = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.8c.6 4.6 2.6 6.6 7.2 7.2-4.6.6-6.6 2.6-7.2 7.2-.6-4.6-2.6-6.6-7.2-7.2 4.6-.6 6.6-2.6 7.2-7.2Z" />
        <path d="M18.6 15.2c.3 2 1.2 2.9 3.2 3.2-2 .3-2.9 1.2-3.2 3.2-.3-2-1.2-2.9-3.2-3.2 2-.3 2.9-1.2 3.2-3.2Z" opacity=".7" />
    </svg>
);

type Props = { lang: Language; onOpen: () => void };

const AbuSaadLauncher: React.FC<Props> = ({ lang, onOpen }) => {
    const c = COPY[lang];

    return (
        <section id="abu-saad-phone" className="asl-section pt-12 md:pt-16 scroll-mt-28" aria-labelledby="asl-title">
            <div className="asl-head">
                <div className="asl-head-copy">
                    <span className="asl-eyebrow">
                        <em>{c.kickerTag}</em>
                        <span>{c.kicker}</span>
                        <i aria-hidden="true" />
                        <b dir="ltr">iPhone 18 Pro</b>
                    </span>
                    <h2 id="asl-title" className="asl-title">
                        {c.titleLead}
                        <span className="asl-title-accent">{c.titleAccent}</span>
                    </h2>
                    <p className="asl-sub">{c.sub}</p>
                </div>
                <div className="asl-stats">
                    {c.stats.map(s => (
                        <div className="asl-stat" key={s.label}>
                            <b dir="ltr">{s.value}</b>
                            <span>{s.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="asl-card">
                <div className="asl-card-in">
                    <span className="asl-aurora asl-aurora-a" aria-hidden="true" />
                    <span className="asl-aurora asl-aurora-b" aria-hidden="true" />
                    <span className="asl-aurora asl-aurora-c" aria-hidden="true" />
                    <span className="asl-grid-bg" aria-hidden="true" />

                    <div className="asl-layout">
                        <div className="asl-content">
                            <span className="asl-badge">
                                <span className="asl-badge-live"><i aria-hidden="true" />{c.badgeLive}</span>
                                <span className="asl-badge-device" dir="ltr">{c.badgeDevice}</span>
                                <span className="asl-badge-note">{c.badgeNote}</span>
                            </span>

                            <h3 className="asl-h3">
                                {c.headingLead} <span className="asl-h3-accent">{c.headingAccent}</span>
                            </h3>
                            <p className="asl-desc">{c.desc}</p>

                            <div className="asl-features">
                                {FEATURES.map(f => (
                                    <div className="asl-feature" key={f.en[0]}>
                                        <img src={f.icon} alt="" width={36} height={36} loading="lazy" decoding="async" />
                                        <span className="asl-feature-copy">
                                            <b>{lang === 'en' ? f.en[0] : f.ar[0]}</b>
                                            <small>{lang === 'en' ? f.en[1] : f.ar[1]}</small>
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="asl-actions">
                                <button type="button" className="asl-cta" onClick={onOpen}>
                                    <span className="asl-cta-ico" aria-hidden="true"><PhoneGlyph /></span>
                                    <span className="asl-cta-copy">
                                        <b>{c.cta}</b>
                                        <small>{c.ctaSub}</small>
                                    </span>
                                    <span className="asl-cta-go" aria-hidden="true"><ArrowGlyph /></span>
                                </button>
                                <span className="asl-note">
                                    <ShieldGlyph />
                                    <span>{c.note}</span>
                                </span>
                            </div>
                        </div>

                        <div className="asl-visual" aria-hidden="true">
                            <span className="asl-ring asl-ring-a" />
                            <span className="asl-ring asl-ring-b" />
                            <span className="asl-orbit"><i /></span>
                            <span className="asl-visual-glow" />

                            <div className="asl-phone">
                                <span className="asl-side asl-side-l" aria-hidden="true" />
                                <span className="asl-side asl-side-r" aria-hidden="true" />
                                <div className="asl-device">
                                    <div className="asl-screen">
                                        <img src="/abu-saad/phone-home-preview.png" alt="" width={468} height={1013} loading="lazy" decoding="async" draggable={false} />
                                    </div>
                                </div>
                            </div>

                            <div className="asl-float asl-float-chat">
                                <img src="/abu-saad/apps/chatgpt.jpg" alt="" width={32} height={32} loading="lazy" decoding="async" />
                                <span className="asl-float-copy">
                                    <small>{c.floatChatTitle}</small>
                                    <b>{c.floatChatText}</b>
                                </span>
                                <span className="asl-float-spark"><SparkGlyph /></span>
                            </div>

                            <div className="asl-float asl-float-claude">
                                <img src="/abu-saad/apps/claude.jpg" alt="" width={32} height={32} loading="lazy" decoding="async" />
                                <span className="asl-float-copy">
                                    <small>{c.floatClaudeTitle}</small>
                                    <b>{c.floatClaudeText}</b>
                                </span>
                                <span className="asl-eq"><i /><i /><i /><i /></span>
                            </div>

                            <div className="asl-float asl-float-apps">
                                <span className="asl-stack">
                                    <img src="/abu-saad/apps/whatsapp.jpg" alt="" width={26} height={26} loading="lazy" decoding="async" />
                                    <img src="/abu-saad/apps/chatgpt.jpg" alt="" width={26} height={26} loading="lazy" decoding="async" />
                                    <img src="/abu-saad/apps/shahid.jpg" alt="" width={26} height={26} loading="lazy" decoding="async" />
                                    <img src="/abu-saad/apps/pinterest.jpg" alt="" width={26} height={26} loading="lazy" decoding="async" />
                                </span>
                                <span className="asl-float-copy">
                                    <b>{c.floatAppsTitle}</b>
                                    <small>{c.floatAppsText}</small>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AbuSaadLauncher;
