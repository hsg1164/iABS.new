import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './SubscriptionHelp.css';

interface SubscriptionHelpProps {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  { t: 'ادخل على البطاقات', d: 'من تطبيق برق، افتح قسم «البطاقات» ثم اختر «إصدار بطاقة جديدة».' },
  { t: 'أصدر بطاقة برق الرقمية', d: 'اختر بطاقة رمز الريال السعودي، وأكمل خطوات الإصدار وفعّلها بما يتواصل معك التطبيق.' },
  { t: 'اشحن البطاقة', d: 'بعد التفعيل، أضف الرصيد اللي بتستخدمه للاشتراك.' },
  { t: 'اختر Apple Pay', d: 'وقت الاشتراك في Kick لا تدفع بالبطاقة مباشرة، اختر Apple Pay كطريقة للدفع.' },
  { t: 'غيّر وسيلة الدفع إلى بطاقة برق', d: 'داخل Apple Pay، اختر بطاقة برق (Riyal symbol) بدل أي بطاقة ثانية، ثم أكمل عملية الدفع.' },
];

const IMGS = [
  { src: '/birq-1.webp', cap: 'الخطوتين 1 و 2', alt: 'خطوات إصدار بطاقة برق: الخطوات 1 و 2' },
  { src: '/birq-2.webp', cap: 'الخطوات 3 و 4 و 5', alt: 'خطوات شحن البطاقة والدفع عبر Apple Pay: الخطوات 3 و 4 و 5' },
];

export const SubscriptionHelp: React.FC<SubscriptionHelpProps> = ({ open, onClose }) => {
  const [zoom, setZoom] = useState<string | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const zoomRef = useRef<string | null>(null);
  const onCloseRef = useRef(onClose);
  zoomRef.current = zoom;
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) { setZoom(null); return; }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (zoomRef.current) setZoom(null);
      else onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="subm-ov"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subm-title"
      dir="rtl"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="subm-card">
        <button ref={closeBtn} type="button" className="subm-x" aria-label="إغلاق" onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>

        <header className="subm-head">
          <span className="subm-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <rect x="2.5" y="5" width="19" height="14" rx="3" />
              <path d="M2.5 10h19" />
              <path d="M6.5 15h4" />
            </svg>
          </span>
          <div>
            <span className="subm-eyebrow">بطاقة برق · Apple Pay</span>
            <h3 id="subm-title">حل مشكلة الاشتراك</h3>
          </div>
        </header>

        <p className="subm-lead">
          كثير منكم تواجه مشكلة الاشتراك في Kick ما يشتغل بالبطاقة مباشرة. هذا الحل اللي نجح مع كثير 🤞
        </p>

        <ol className="subm-steps">
          {STEPS.map((s, i) => (
            <li key={i}>
              <span className="subm-n">{i + 1}</span>
              <div>
                <b>{s.t}</b>
                <p>{s.d}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="subm-gal">
          {IMGS.map(im => (
            <figure
              key={im.src}
              role="button"
              tabIndex={0}
              aria-label={`تكبير صورة ${im.cap}`}
              onClick={() => setZoom(im.src)}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setZoom(im.src); } }}
            >
              <img src={im.src} alt={im.alt} loading="lazy" />
              <figcaption>{im.cap}</figcaption>
            </figure>
          ))}
        </div>

        <div className="subm-done">
          <b>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 1.6 14.7 4l3.6-.3.7 3.6 2.7 2.4-1.8 3.2 1.8 3.2-2.7 2.4-.7 3.6-3.6-.3L12 22.4 9.3 20l-3.6.3-.7-3.6L2.3 14.3l1.8-3.2-1.8-3.2L5 5.5 5.7 1.9 9.3 2.2 12 1.6zm-1.3 14.1 5.9-5.9-1.6-1.6-4.3 4.3-2.2-2.2-1.6 1.6 3.8 3.8z" />
            </svg>
            وهكذا يتم الاشتراك في Kick بدون مشاكل بإذن الله
          </b>
          <span>اتبع الصور من 1 إلى 5 واتبع الخطوات تماماً.</span>
        </div>
      </div>

      {zoom && (
        <div
          className="subm-zoom"
          role="dialog"
          aria-modal="true"
          aria-label="عرض الصورة"
          onClick={e => { e.stopPropagation(); setZoom(null); }}
        >
          <button
            type="button"
            className="subm-x"
            aria-label="إغلاق الصورة"
            onClick={e => { e.stopPropagation(); setZoom(null); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
          <img src={zoom} alt="خطوات حل مشكلة الاشتراك" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>,
    document.body
  );
};

export default SubscriptionHelp;
