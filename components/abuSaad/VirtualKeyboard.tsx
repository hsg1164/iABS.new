import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './virtual-keyboard.css';

/* =========================================================================
   VirtualKeyboard — on-screen keyboard that lives inside the phone screen.
   - Text fields get `inputmode="none"` so iOS/Android never open the native
     keyboard (which used to wreck the scaled phone layout).
   - Keys write into the focused field through the native value setter +
     `input` event so React controlled inputs update exactly like real typing.
   ========================================================================= */

type Lang = 'ar' | 'en';
type PageMode = 'letters' | 'num' | 'sym';
type VKAction = 'shift' | 'backspace' | 'lang' | 'space' | 'return' | 'num' | 'sym' | 'letters' | 'dismiss';
type VKKind = 'key' | 'special' | 'shift' | 'backspace' | 'lang' | 'space' | 'return';

type VKKey = {
    id: string;
    label?: string;
    insert?: string;
    action?: VKAction;
    kind?: VKKind;
    aria?: string;
    on?: boolean;
};

type VKRow = { dir: 'ltr'; keys: VKKey[] };

const LANG_KEY = 'asp-vk-lang';
const TEXT_INPUT_TYPES = new Set(['text', 'search', 'email', 'url', 'tel', 'password', 'number']);
const FIELD_SELECTOR = 'input, textarea, [contenteditable]';

/* ------------------------------ layouts ------------------------------ */
/* Every row is laid out left-to-right (dir="ltr"), exactly like the real
   iOS keyboard: the Arabic rows also start on the left with ض / ش / shift
   and end on the right with ج / ك / backspace. */
const AR_ROWS: string[][] = [
    ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج'],
    ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك'],
    ['ذ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ'],
];
const AR_SHIFT_ROW = ['َ', 'ُ', 'ِ', 'ّ', 'ْ', 'ً', 'ٌ', 'ٍ', 'ـ', '؟'];

const EN_ROWS: string[][] = [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const NUM_ROWS: string[][] = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['-', '/', ':', ';', '(', ')', '﷼', '&', '@', '"'],
    ['.', ',', '?', '!', "'", '#', '+', '-', '*', '='],
];

const SYM_ROWS: string[][] = [
    ['[', ']', '{', '}', '#', '%', '^', '*', '+', '='],
    ['_', '\\', '|', '~', '<', '>', '€', '£', '¥', '•'],
    ['°', '±', '×', '÷', '≠', '≈', '…', '§', '∞', '`'],
];

/* ------------------------------ predictive bar ------------------------------ */
const PREDICT: Record<Lang, { defaults: string[]; words: string[] }> = {
    ar: {
        defaults: ['السلام عليكم', 'كيف حالك', 'إن شاء الله'],
        words: [
            'مرحبا', 'شكرا', 'العفو', 'السلام', 'عليكم', 'كيف', 'حالك', 'إن', 'شاء', 'الله',
            'تمام', 'الحمد', 'لله', 'أهلا', 'وسهلا', 'صباح', 'الخير', 'مساء', 'النور',
            'بالتوفيق', 'يعطيك', 'العافية', 'طيب', 'زين', 'أبشر', 'علومك', 'أخبارك',
            'اليوم', 'بكرة', 'مشكور', 'ممتاز', 'جميل', 'رهيب', 'أكيد', 'بصراحة', 'والله',
            'على', 'خير', 'سلام', 'وصل', 'انتظر', 'أرسل', 'رسالة', 'اتصل', 'بعدين',
        ],
    },
    en: {
        defaults: ['The', 'I', 'Thanks'],
        words: [
            'hello', 'thanks', 'thank', 'please', 'tomorrow', 'today', 'how', 'what', 'where',
            'good', 'morning', 'night', 'okay', 'sure', 'sorry', 'welcome', 'great', 'awesome',
            'perfect', 'message', 'send', 'meeting', 'later', 'now', 'yes', 'cool', 'nice',
            'love', 'want', 'need', 'know', 'think', 'going', 'about', 'right', 'awesome',
        ],
    },
};

const getSuggestions = (field: HTMLElement | null, lang: Lang): string[] => {
    const { defaults, words } = PREDICT[lang];
    let text = '';
    if (field) {
        if (isTextControl(field)) text = field.value || '';
        else text = field.textContent || '';
    }
    const trailingSpace = /[\s\u00A0]$/.test(text);
    const tokens = text.replace(/[\s\u00A0]+$/, '').split(/[\s\u00A0]+/);
    const last = tokens[tokens.length - 1] || '';
    const out: string[] = [];
    if (last && !trailingSpace) {
        const low = last.toLowerCase();
        for (const w of words) {
            if (w.length > low.length && w.toLowerCase().startsWith(low) && !out.includes(w)) out.push(w);
            if (out.length === 3) break;
        }
    }
    for (let i = 0; i < defaults.length && out.length < 3; i++) {
        if (!out.includes(defaults[i])) out.push(defaults[i]);
    }
    return out.slice(0, 3);
};

/* ------------------------------ helpers ------------------------------ */
const isInput = (el: Element): el is HTMLInputElement => el.tagName === 'INPUT';
const isTextControl = (el: Element): el is HTMLInputElement | HTMLTextAreaElement =>
    el.tagName === 'INPUT' || el.tagName === 'TEXTAREA';

const isFieldCandidate = (el: Element): el is HTMLElement => {
    if (!(el instanceof HTMLElement)) return false;
    if (isInput(el)) return TEXT_INPUT_TYPES.has(el.type);
    if (el.tagName === 'TEXTAREA') return true;
    return el.isContentEditable;
};

const isEditableField = (el: Element | null): el is HTMLElement => {
    if (!(el instanceof HTMLElement)) return false;
    if (isInput(el)) return !el.disabled && !el.readOnly && TEXT_INPUT_TYPES.has(el.type);
    if (el.tagName === 'TEXTAREA') {
        const ta = el as HTMLTextAreaElement;
        return !ta.disabled && !ta.readOnly;
    }
    return el.isContentEditable;
};

const isNumericField = (el: HTMLElement): boolean => {
    if (!isInput(el)) return false;
    if (el.type === 'number' || el.type === 'tel') return true;
    const orig = el.dataset.aspIm || '';
    return orig === 'numeric' || orig === 'decimal';
};

const supportsSelection = (el: HTMLInputElement | HTMLTextAreaElement): boolean => {
    try { return typeof el.selectionStart === 'number'; } catch { return false; }
};

const setNativeValue = (el: HTMLInputElement | HTMLTextAreaElement, next: string) => {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) setter.call(el, next);
    else el.value = next;
    el.dispatchEvent(new Event('input', { bubbles: true }));
};

const setCaret = (el: HTMLInputElement | HTMLTextAreaElement, pos: number) => {
    const apply = () => {
        try {
            const p = Math.max(0, Math.min(pos, el.value.length));
            el.setSelectionRange(p, p);
        } catch { /* number inputs do not support selection */ }
    };
    apply();
    requestAnimationFrame(() => { if (document.activeElement === el) apply(); });
};

let segmenter: { segment(s: string): Iterable<{ index: number }> } | null | undefined;
const prevBoundary = (s: string, pos: number): number => {
    if (pos <= 0) return 0;
    if (segmenter === undefined) {
        const Ctor = (Intl as unknown as {
            Segmenter?: new (locales?: string | string[], options?: { granularity: 'grapheme' }) => {
                segment(input: string): Iterable<{ index: number }>;
            };
        }).Segmenter;
        segmenter = typeof Ctor === 'function' ? new Ctor(undefined, { granularity: 'grapheme' }) : null;
    }
    if (segmenter) {
        let last = 0;
        for (const part of segmenter.segment(s.slice(0, pos))) last = part.index;
        return last;
    }
    const chars = Array.from(s.slice(0, pos));
    chars.pop();
    return chars.join('').length;
};

const dispatchEditableInput = (el: HTMLElement, data: string) => {
    try {
        el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data }));
    } catch {
        el.dispatchEvent(new Event('input', { bubbles: true }));
    }
};

const insertIntoEditable = (el: HTMLElement, text: string) => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        if (el.contains(range.commonAncestorContainer)) {
            range.deleteContents();
            const node = document.createTextNode(text);
            range.insertNode(node);
            range.setStartAfter(node);
            range.collapse(true);
            sel.removeAllRanges();
            sel.addRange(range);
            dispatchEditableInput(el, text);
            return;
        }
    }
    el.textContent = (el.textContent ?? '') + text;
    dispatchEditableInput(el, text);
};

const insertText = (field: HTMLElement | null, raw: string) => {
    if (!field || !raw) return;
    if (isTextControl(field)) {
        const el = field;
        const isNumber = isInput(el) && el.type === 'number';
        const max = el.maxLength;
        let add = raw;

        if (isNumber || !supportsSelection(el)) {
            if (isNumber && !/^[0-9.,+\-eE]+$/.test(add)) return;
            const before = el.value;
            const beforeLen = before.length;
            let ok = false;
            try { ok = document.execCommand('insertText', false, add); } catch { ok = false; }
            if (ok && (el.value !== before || el.value.length !== beforeLen)) return;
            if (isNumber) {
                // Fallback for engines without execCommand support: safe integer append.
                if (/^\d+$/.test(add)) {
                    const base = /^-?\d*$/.test(el.value) ? el.value : '';
                    setNativeValue(el, base + add);
                }
                return;
            }
            if (ok) return;
            setNativeValue(el, el.value + add);
            return;
        }

        const start = el.selectionStart ?? el.value.length;
        const end = el.selectionEnd ?? start;
        if (max >= 0) {
            const room = max - (el.value.length - (end - start));
            if (room <= 0) return;
            if (add.length > room) add = add.slice(0, room);
        }
        const next = el.value.slice(0, start) + add + el.value.slice(end);
        setNativeValue(el, next);
        setCaret(el, start + add.length);
        return;
    }
    if (field.isContentEditable) {
        if (document.activeElement !== field) field.focus({ preventScroll: true });
        let ok = false;
        try { ok = document.execCommand('insertText', false, raw); } catch { ok = false; }
        if (!ok) insertIntoEditable(field, raw);
    }
};

const deleteFromField = (field: HTMLElement | null) => {
    if (!field) return;
    if (isTextControl(field)) {
        const el = field;
        const isNumber = isInput(el) && el.type === 'number';
        if (isNumber || !supportsSelection(el)) {
            let ok = false;
            try { ok = document.execCommand('delete'); } catch { ok = false; }
            if (!ok && el.value) setNativeValue(el, el.value.slice(0, -1));
            return;
        }
        const start = el.selectionStart ?? el.value.length;
        const end = el.selectionEnd ?? start;
        if (start !== end) {
            setNativeValue(el, el.value.slice(0, start) + el.value.slice(end));
            setCaret(el, start);
            return;
        }
        if (start <= 0) return;
        const prev = prevBoundary(el.value, start);
        setNativeValue(el, el.value.slice(0, prev) + el.value.slice(start));
        setCaret(el, prev);
        return;
    }
    if (field.isContentEditable) {
        let ok = false;
        try { ok = document.execCommand('delete'); } catch { ok = false; }
        if (!ok) {
            const sel = window.getSelection();
            if (sel && sel.rangeCount > 0) {
                const range = sel.getRangeAt(0);
                if (range.collapsed && field.contains(range.startContainer)) {
                    const node = range.startContainer;
                    if (node.nodeType === Node.TEXT_NODE) {
                        const off = range.startOffset;
                        if (off > 0) range.setStart(node, off - 1);
                    }
                    range.deleteContents();
                    sel.removeAllRanges();
                    sel.addRange(range);
                }
                dispatchEditableInput(field, '');
            }
        }
    }
};

const pressReturn = (field: HTMLElement | null) => {
    if (!field) return;
    if (field.tagName === 'TEXTAREA' || field.isContentEditable) {
        insertText(field, '\n');
        return;
    }
    const ev = new KeyboardEvent('keydown', {
        key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true,
    } as KeyboardEventInit);
    const notCancelled = field.dispatchEvent(ev);
    if (!notCancelled) return;
    const form = isInput(field) ? field.form : null;
    if (form) {
        try {
            if (typeof form.requestSubmit === 'function') form.requestSubmit();
            else form.submit();
        } catch { /* ignore */ }
    }
};

/* ------------------------------ icons ------------------------------ */
const ShiftIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 5 12h4.2v7h5.6v-7H19L12 4Z" /></svg>
);
const BackspaceIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 5.5h9.3A2.5 2.5 0 0 1 21 8v8a2.5 2.5 0 0 1-2.5 2.5H9.2L3.5 12l5.7-6.5Z" /><path d="m12.4 9.4 5.2 5.2m0-5.2-5.2 5.2" /></svg>
);
const GlobeIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.6 2.4 4 5.3 4 8.5s-1.4 6.1-4 8.5c-2.6-2.4-4-5.3-4-8.5s1.4-6.1 4-8.5Z" /></svg>
);
const ReturnIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 6v6.5a3 3 0 0 1-3 3H6" /><path d="m10 11-4.5 4.5L10 20" /></svg>
);
const ChevronDownIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6" /></svg>
);
const ShiftOnIcon: React.FC = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 5 12h4.2v7h5.6v-7H19L12 4Z" fill="currentColor" /><path d="M8 21h8" /></svg>
);

/* ------------------------------ layouts builder ------------------------------ */
const buildRows = (page: PageMode, lang: Lang, shift: boolean, multiline: boolean): VKRow[] => {
    const shiftKey: VKKey = { id: 'shift', action: 'shift', kind: 'shift', aria: shift ? 'Shift on' : 'Shift', on: shift };
    const backKey: VKKey = { id: 'backspace', action: 'backspace', kind: 'backspace', aria: 'Backspace' };
    const globe: VKKey = { id: 'globe', action: 'lang', kind: 'lang', aria: 'Change keyboard language' };
    const space: VKKey = { id: 'space', action: 'space', kind: 'space', aria: 'Space' };
    const dot: VKKey = { id: 'dot', label: '.', insert: '.', aria: 'Period' };
    const ret: VKKey = {
        id: 'return', action: 'return', kind: 'return',
        label: multiline ? undefined : (lang === 'ar' ? 'إرسال' : 'Send'),
        aria: multiline ? 'New line' : (lang === 'ar' ? 'إرسال' : 'Send'),
    };

    if (page === 'num' || page === 'sym') {
        const src = page === 'num' ? NUM_ROWS : SYM_ROWS;
        const rows: VKRow[] = src.map((chars, ri) => {
            const keys: VKKey[] = chars.map((ch, i) => ({ id: `${page}-${ri}-${i}`, label: ch, insert: ch, aria: ch }));
            if (ri === 2) {
                keys.unshift({
                    id: `${page}-switch`, action: page === 'num' ? 'sym' : 'num', kind: 'special',
                    label: page === 'num' ? '#+=' : '123',
                    aria: page === 'num' ? 'More symbols' : 'Numbers',
                });
                keys.push(backKey);
            }
            return { dir: 'ltr' as const, keys };
        });
        rows.push({
            dir: 'ltr',
            keys: [
                { id: 'abc', action: 'letters', kind: 'special', label: 'ABC', aria: 'Letters' },
                globe, space, dot, ret,
            ],
        });
        return rows;
    }

    if (lang === 'ar') {
        const rows: VKRow[] = AR_ROWS.map((row, ri) => {
            const chars = ri === 2 && shift ? AR_SHIFT_ROW : row;
            const keys: VKKey[] = chars.map((ch, i) => ({ id: `ar-${ri}-${i}`, label: ch, insert: ch, aria: ch }));
            if (ri === 2) { keys.unshift(shiftKey); keys.push(backKey); }
            return { dir: 'ltr' as const, keys };
        });
        rows.push({
            dir: 'ltr',
            keys: [
                { id: 'num', action: 'num', kind: 'special', label: '123', aria: 'Numbers and symbols' },
                globe, space, dot, ret,
            ],
        });
        return rows;
    }

    const rows: VKRow[] = EN_ROWS.map((row, ri) => {
        const keys: VKKey[] = row.map((ch, i) => {
            const c = shift ? ch.toUpperCase() : ch;
            return { id: `en-${ri}-${i}`, label: c, insert: c, aria: c };
        });
        if (ri === 2) { keys.unshift(shiftKey); keys.push(backKey); }
        return { dir: 'ltr' as const, keys };
    });
    rows.push({
        dir: 'ltr',
        keys: [
            { id: 'num', action: 'num', kind: 'special', label: '123', aria: 'Numbers' },
            globe, space, dot, ret,
        ],
    });
    return rows;
};

/* ------------------------------ component ------------------------------ */
export type VirtualKeyboardProps = {
    screenRef: React.RefObject<HTMLElement | null>;
};

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({ screenRef }) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const fieldRef = useRef<HTMLElement | null>(null);
    const repeatRef = useRef<{ t: number; i: number } | null>(null);
    const [open, setOpen] = useState(false);
    const [rev, setRev] = useState(0);
    const bump = useCallback(() => setRev(v => v + 1), []);
    const [lang, setLang] = useState<Lang>(() => {
        try {
            const saved = window.localStorage.getItem(LANG_KEY);
            if (saved === 'ar' || saved === 'en') return saved;
        } catch { /* storage may be blocked */ }
        return 'ar';
    });
    const [page, setPage] = useState<PageMode>('letters');
    const [shift, setShift] = useState(false);
    const [multiline, setMultiline] = useState(false);

    const hide = useCallback(() => {
        fieldRef.current = null;
        setShift(false);
        setOpen(false);
    }, []);

    const dismiss = useCallback(() => {
        const f = fieldRef.current;
        hide();
        try { f?.blur(); } catch { /* ignore */ }
    }, [hide]);

    /* ---------------- focus wiring: native keyboard off, custom keyboard on ---------------- */
    useEffect(() => {
        const screen = screenRef.current;
        if (!screen) return;
        let hideTimer = 0;
        let gcTimer = 0;

        const harden = (el: Element) => {
            if (!isFieldCandidate(el)) return;
            if (el.dataset.aspIm === undefined) el.dataset.aspIm = el.getAttribute('inputmode') ?? '';
            if (el.getAttribute('inputmode') !== 'none') el.setAttribute('inputmode', 'none');
        };
        const hardenTree = (root: Element) => {
            harden(root);
            root.querySelectorAll(FIELD_SELECTOR).forEach(harden);
        };

        const reveal = (field: HTMLElement) => {
            window.setTimeout(() => {
                if (!document.contains(field) || !screen.contains(field)) return;
                let sc: HTMLElement | null = field.parentElement;
                while (sc && sc !== screen) {
                    const st = window.getComputedStyle(sc);
                    if (/(auto|scroll)/.test(st.overflowY) && sc.scrollHeight > sc.clientHeight + 2) break;
                    sc = sc.parentElement;
                }
                if (!sc || sc === screen) return;
                const sr = sc.getBoundingClientRect();
                const fr = field.getBoundingClientRect();
                if (sr.height <= 0 || fr.height <= 0) return;
                const k = sc.offsetWidth > 0 ? sr.width / sc.offsetWidth : 1;
                if (fr.bottom > sr.bottom - 8) sc.scrollTop += (fr.bottom - sr.bottom + 12) / k;
                else if (fr.top < sr.top + 8) sc.scrollTop -= (sr.top - fr.top + 12) / k;
            }, 150);
        };

        const openFor = (field: HTMLElement) => {
            harden(field);
            fieldRef.current = field;
            const numeric = isNumericField(field);
            setPage(numeric ? 'num' : 'letters');
            setShift(false);
            setMultiline(field.tagName === 'TEXTAREA' || field.isContentEditable);
            setOpen(true);
            reveal(field);
        };

        const onFocusIn = (e: FocusEvent) => {
            const t = e.target;
            if (!(t instanceof HTMLElement) || !screen.contains(t)) return;
            if (!isEditableField(t)) return;
            window.clearTimeout(hideTimer);
            openFor(t);
        };

        const onFocusOut = (e: FocusEvent) => {
            const t = e.target;
            if (!(t instanceof HTMLElement) || !isEditableField(t)) return;
            const next = e.relatedTarget as Node | null;
            if (next && rootRef.current?.contains(next)) return;
            window.clearTimeout(hideTimer);
            hideTimer = window.setTimeout(() => {
                const active = document.activeElement;
                if (active && active !== document.body && isEditableField(active) && screen.contains(active)) return;
                hide();
            }, 100);
        };

        /* Safari decides whether to open the native keyboard at pointerdown:
           make sure the field is already `inputmode="none"` before that. */
        const ensureNone = (e: Event) => {
            const t = e.target;
            if (!(t instanceof Element)) return;
            const f = t.closest(FIELD_SELECTOR);
            if (f) harden(f);
        };

        const mo = new MutationObserver(muts => {
            for (const m of muts) {
                if (m.type === 'attributes') {
                    const t = m.target;
                    if (!(t instanceof HTMLElement) || !isFieldCandidate(t)) continue;
                    const cur = t.getAttribute('inputmode');
                    if (cur && cur !== 'none') t.dataset.aspIm = cur;
                    harden(t);
                } else {
                    m.addedNodes.forEach(n => { if (n instanceof Element) hardenTree(n); });
                    if (m.removedNodes.length) {
                        window.clearTimeout(gcTimer);
                        gcTimer = window.setTimeout(() => {
                            const f = fieldRef.current;
                            if (f && (!document.contains(f) || !screen.contains(f))) hide();
                        }, 30);
                    }
                }
            }
        });

        hardenTree(screen);
        mo.observe(screen, { childList: true, subtree: true, attributes: true, attributeFilter: ['inputmode'] });

        screen.addEventListener('focusin', onFocusIn, true);
        screen.addEventListener('focusout', onFocusOut);
        screen.addEventListener('pointerdown', ensureNone, true);
        screen.addEventListener('touchstart', ensureNone, { capture: true, passive: true } as AddEventListenerOptions);
        screen.addEventListener('mousedown', ensureNone, true);

        return () => {
            window.clearTimeout(hideTimer);
            window.clearTimeout(gcTimer);
            mo.disconnect();
            screen.removeEventListener('focusin', onFocusIn, true);
            screen.removeEventListener('focusout', onFocusOut);
            screen.removeEventListener('pointerdown', ensureNone, true);
            screen.removeEventListener('touchstart', ensureNone, true);
            screen.removeEventListener('mousedown', ensureNone, true);
        };
    }, [screenRef, hide]);

    /* ---------------- immediate dismiss (app open / close / home) ---------------- */
    useEffect(() => {
        const onDismiss = () => {
            const f = fieldRef.current;
            hide();
            try { f?.blur(); } catch { /* ignore */ }
        };
        window.addEventListener('asp-vk-dismiss', onDismiss);
        return () => window.removeEventListener('asp-vk-dismiss', onDismiss);
    }, [hide]);

    /* ---------------- expose keyboard height to the screen CSS ---------------- */
    useEffect(() => {
        const screen = screenRef.current;
        if (!screen) return;
        screen.classList.toggle('is-vk', open);
        if (!open) return;
        const kb = rootRef.current;
        if (!kb) return;
        const sync = () => {
            const h = kb.offsetHeight;
            if (h > 0) screen.style.setProperty('--asp-vk-h', `${h}px`);
        };
        sync();
        const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
        ro?.observe(kb);
        return () => { ro?.disconnect(); };
    }, [open, screenRef]);

    useEffect(() => {
        const screen = screenRef.current;
        return () => {
            if (!screen) return;
            screen.classList.remove('is-vk');
            screen.style.removeProperty('--asp-vk-h');
        };
    }, [screenRef]);

    /* ---------------- backspace auto-repeat ---------------- */
    const stopRepeat = useCallback(() => {
        const r = repeatRef.current;
        if (!r) return;
        if (r.t) window.clearTimeout(r.t);
        if (r.i) window.clearInterval(r.i);
        repeatRef.current = null;
    }, []);

    useEffect(() => {
        window.addEventListener('pointerup', stopRepeat, true);
        window.addEventListener('pointercancel', stopRepeat, true);
        window.addEventListener('blur', stopRepeat);
        return () => {
            window.removeEventListener('pointerup', stopRepeat, true);
            window.removeEventListener('pointercancel', stopRepeat, true);
            window.removeEventListener('blur', stopRepeat);
            stopRepeat();
        };
    }, [stopRepeat]);

    const startBackspace = useCallback(() => {
        stopRepeat();
        deleteFromField(fieldRef.current);
        bump();
        const t = window.setTimeout(() => {
            const i = window.setInterval(() => { deleteFromField(fieldRef.current); bump(); }, 70);
            repeatRef.current = { t: 0, i };
        }, 420);
        repeatRef.current = { t, i: 0 };
    }, [stopRepeat, bump]);

    /* ---------------- key actions ---------------- */
    const toggleLang = useCallback(() => {
        setLang(prev => {
            const next: Lang = prev === 'ar' ? 'en' : 'ar';
            try { window.localStorage.setItem(LANG_KEY, next); } catch { /* ignore */ }
            return next;
        });
        setPage('letters');
        setShift(false);
    }, []);

    const press = useCallback((key: VKKey) => {
        const field = fieldRef.current && document.contains(fieldRef.current) ? fieldRef.current : null;
        if (key.action) {
            switch (key.action) {
                case 'shift': setShift(s => !s); return;
                case 'lang': toggleLang(); return;
                case 'num': setPage('num'); setShift(false); return;
                case 'sym': setPage('sym'); setShift(false); return;
                case 'letters': setPage('letters'); setShift(false); return;
                case 'backspace': deleteFromField(field); bump(); return;
                case 'dismiss': dismiss(); return;
                case 'return': pressReturn(field); bump(); return;
                case 'space':
                    insertText(field, ' ');
                    setShift(false);
                    bump();
                    return;
            }
        }
        if (key.insert) {
            insertText(field, key.insert);
            setShift(s => (s ? false : s));
            bump();
        }
    }, [dismiss, toggleLang, bump]);

    const applySuggestion = useCallback((word: string) => {
        const field = fieldRef.current && document.contains(fieldRef.current) ? fieldRef.current : null;
        if (!field) return;
        if (isTextControl(field) && supportsSelection(field)) {
            const el = field;
            const start = el.selectionStart ?? el.value.length;
            const end = el.selectionEnd ?? start;
            const before = el.value.slice(0, start);
            const m = before.match(/\S*$/);
            const tokenStart = m ? before.length - m[0].length : 0;
            const next = el.value.slice(0, tokenStart) + word + ' ' + el.value.slice(end);
            if (el.maxLength >= 0 && next.length > el.maxLength) return;
            setNativeValue(el, next);
            setCaret(el, tokenStart + word.length + 1);
        } else {
            insertText(field, word + ' ');
        }
        bump();
    }, [bump]);

    const rows = useMemo(() => buildRows(page, lang, shift, multiline), [page, lang, shift, multiline]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const suggestions = useMemo(() => (page === 'letters' ? getSuggestions(fieldRef.current, lang) : []), [page, lang, rev, open]);

    if (!open) return null;

    const dirForRow = (row: VKRow) => row.dir;

    const renderKey = (key: VKKey) => {
        const kindClass = key.kind && key.kind !== 'key' ? ` is-${key.kind}` : '';
        const onClass = key.on ? ' is-on' : '';
        let content: React.ReactNode = key.label ?? '';
        if (key.kind === 'shift') content = shift ? <ShiftOnIcon /> : <ShiftIcon />;
        else if (key.kind === 'backspace') content = <BackspaceIcon />;
        else if (key.kind === 'lang') content = <GlobeIcon />;
        else if (key.action === 'return' && !key.label) content = <ReturnIcon />;
        const popup = key.insert && key.label && key.label.length <= 2 ? key.label : undefined;
        return (
            <button
                key={key.id}
                type="button"
                tabIndex={-1}
                className={`asp-vk-key${kindClass}${onClass}`}
                data-key={popup}
                aria-label={key.aria ?? key.label}
                onPointerDown={e => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (key.action === 'backspace') startBackspace();
                    else press(key);
                }}
                onClick={e => {
                    /* keyboard / assistive activation only (pointer input is handled on pointerdown) */
                    if (e.detail === 0) press(key);
                }}
            >
                {content}
            </button>
        );
    };

    return (
        <div
            ref={rootRef}
            className="asp-vk"
            dir="ltr"
            role="group"
            aria-label={lang === 'ar' ? 'لوحة مفاتيح الجوال' : 'Phone keyboard'}
        >
            <div className="asp-vk-bar">
                {page === 'letters' ? (
                    <div className="asp-vk-suggest" dir={lang === 'ar' ? 'rtl' : 'ltr'} role="group" aria-label={lang === 'ar' ? 'اقتراحات الكتابة' : 'Predictions'}>
                        {suggestions.map((word, i) => (
                            <button
                                key={`${rev}-${i}-${word}`}
                                type="button"
                                tabIndex={-1}
                                className={`asp-vk-cand${i === 1 ? ' is-main' : ''}`}
                                onPointerDown={e => { e.preventDefault(); e.stopPropagation(); applySuggestion(word); }}
                                onClick={e => { if (e.detail === 0) applySuggestion(word); }}
                            >{word}</button>
                        ))}
                    </div>
                ) : (
                    <div className="asp-vk-suggest asp-vk-suggest-empty" aria-hidden="true" />
                )}
                <button
                    type="button"
                    tabIndex={-1}
                    className="asp-vk-dismiss"
                    aria-label={lang === 'ar' ? 'إخفاء لوحة المفاتيح' : 'Hide keyboard'}
                    onPointerDown={e => { e.preventDefault(); e.stopPropagation(); dismiss(); }}
                    onClick={e => { if (e.detail === 0) dismiss(); }}
                >
                    <ChevronDownIcon />
                </button>
            </div>
            <div className="asp-vk-rows">
                {rows.map((row, ri) => (
                    <div key={ri} className="asp-vk-row" dir={dirForRow(row)}>
                        {row.keys.map(renderKey)}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default VirtualKeyboard;
