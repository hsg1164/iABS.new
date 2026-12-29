import React, { lazy, Suspense, useEffect, useRef } from 'react';
import './AbuSaadPhonePage.css';

const AbuSaadPhone = lazy(() => import('./AbuSaadPhone'));

type Props = {
    lang: 'ar' | 'en';
    onBack: () => void;
};

const isTextField = (t: EventTarget | null): t is HTMLElement => {
    const el = t as HTMLElement | null;
    if (!el || !el.tagName) return false;
    return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable;
};

/**
 * Full-viewport, app-like shell for the interactive iPhone.
 * - Keeps the phone fully visible at every viewport (scale is computed from available width AND height).
 * - Tracks the visual viewport so the on-screen keyboard never hides the phone or the focused field.
 */
export default function AbuSaadPhonePage({ lang, onBack }: Props) {
    const shellRef = useRef<HTMLDivElement>(null);
    const fullHRef = useRef(0);

    useEffect(() => {
        const root = shellRef.current;
        if (!root) return;
        const vv = window.visualViewport;
        let raf = 0;
        let blurTimer = 0;

        const apply = () => {
            raf = 0;
            const el = shellRef.current;
            if (!el) return;
            const vh = vv ? vv.height : window.innerHeight;
            const vTop = vv ? vv.offsetTop : 0;
            const focused = isTextField(document.activeElement);
            if (!focused) fullHRef.current = vh;
            const base = fullHRef.current || vh;
            const keyboard = focused && vh < base * 0.82;
            el.style.setProperty('--asp-vvh', `${Math.round(vh)}px`);
            el.style.setProperty('--asp-vvtop', `${Math.max(0, Math.round(vTop))}px`);
            el.classList.toggle('is-kb', keyboard);
        };
        const schedule = () => { if (!raf) raf = requestAnimationFrame(apply); };

        /* keep a focused text field comfortably visible inside its own scroll container */
        const keepFieldVisible = (target: HTMLElement) => {
            window.setTimeout(() => {
                const cur = shellRef.current;
                if (!cur || !document.contains(target)) return;
                let sc: HTMLElement | null = target.parentElement;
                while (sc && sc !== cur) {
                    const st = window.getComputedStyle(sc);
                    if (/(auto|scroll)/.test(st.overflowY) && sc.scrollHeight > sc.clientHeight + 4) break;
                    sc = sc.parentElement;
                }
                if (!sc || sc === cur) return;
                const sr = sc.getBoundingClientRect();
                const fr = target.getBoundingClientRect();
                if (sr.height <= 0 || fr.height <= 0) return;
                const pad = Math.min(64, sr.height * 0.24);
                if (fr.top < sr.top + pad || fr.bottom > sr.bottom - pad) {
                    const delta = (fr.top + fr.height / 2) - (sr.top + sr.height / 2);
                    sc.scrollTop += delta;
                }
            }, 340);
        };

        const onFocusIn = (e: FocusEvent) => {
            window.clearTimeout(blurTimer);
            if (!isTextField(e.target)) return;
            schedule();
            window.setTimeout(schedule, 280);
            keepFieldVisible(e.target);
        };
        const onFocusOut = () => {
            window.clearTimeout(blurTimer);
            blurTimer = window.setTimeout(schedule, 120);
        };
        const onResize = () => schedule();
        const onScroll = () => schedule();

        /* lock the outer page + stop iOS focus zoom while the phone experience is open */
        document.documentElement.classList.add('asp-lock-scroll');
        const meta = document.querySelector('meta[name="viewport"]');
        const prevMeta = meta?.getAttribute('content') ?? null;
        if (meta) {
            meta.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, viewport-fit=cover, interactive-widget=resizes-content');
        }

        apply();
        vv?.addEventListener('resize', onResize);
        vv?.addEventListener('scroll', onScroll);
        window.addEventListener('resize', onResize);
        document.addEventListener('focusin', onFocusIn);
        document.addEventListener('focusout', onFocusOut);

        return () => {
            if (raf) cancelAnimationFrame(raf);
            window.clearTimeout(blurTimer);
            document.removeEventListener('focusin', onFocusIn);
            document.removeEventListener('focusout', onFocusOut);
            window.removeEventListener('resize', onResize);
            vv?.removeEventListener('resize', onResize);
            vv?.removeEventListener('scroll', onScroll);
            document.documentElement.classList.remove('asp-lock-scroll');
            if (meta) meta.setAttribute('content', prevMeta ?? 'width=device-width, initial-scale=1.0, maximum-scale=5.0');
        };
    }, []);

    return (
        <div ref={shellRef} className="asp-shell" dir={lang === 'en' ? 'ltr' : 'rtl'}>
            <div className="asp-shell-bg" aria-hidden="true"><i /><i /><i /><i /></div>
            <header className="asp-shell-head">
                <button
                    type="button"
                    className="asp-shell-back"
                    onClick={onBack}
                    aria-label={lang === 'en' ? 'Back to home' : 'العودة إلى الموقع الرئيسي'}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7" /></svg>
                    <span>{lang === 'en' ? 'Back' : 'العودة'}</span>
                </button>
                <div className="asp-shell-title">
                    <span className="asp-shell-dot" aria-hidden="true" />
                    <b>{lang === 'en' ? "Abu Saad's iPhone" : 'جوال أبو سعد'}</b>
                    <em>{lang === 'en' ? 'iPhone 18 Pro' : 'آيفون ١٨ برو'}</em>
                </div>
            </header>
            <main className="asp-shell-main">
                <Suspense fallback={<div className="asp-shell-loading" aria-label="جارٍ تحميل الجوال"><i /></div>}>
                    <AbuSaadPhone />
                </Suspense>
            </main>
        </div>
    );
}
