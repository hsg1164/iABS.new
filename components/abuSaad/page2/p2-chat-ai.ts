/* =====================================================================
   Chat AI — shared real-AI engine for Messenger / Snapchat / Telegram
   - Reads the actual conversation history (who said what)
   - Replies in-character with the latest user message in focus
   - Persists per-chat history in localStorage (with an in-memory cache)
   ===================================================================== */
import { askGroq, type GroqMsg } from './p2-wa-ai';

export type AiChatMsg = {
    me?: boolean;
    text: string;
    system?: boolean;
    time?: string;
    tick?: string;
    img?: string;
    snap?: boolean;
};

const LS_PREFIX = 'iabs_chat_ai_v1_';
const memStore: Record<string, AiChatMsg[]> = {};

export function loadAiChat<T extends AiChatMsg>(key: string, seed: T[]): T[] {
    if (memStore[key]?.length) return memStore[key] as T[];
    try {
        const raw = localStorage.getItem(LS_PREFIX + key);
        if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr) && arr.length) {
                memStore[key] = arr;
                return arr as T[];
            }
        }
    } catch { /* storage unavailable */ }
    memStore[key] = seed.slice();
    return seed;
}

export function saveAiChat(key: string, msgs: AiChatMsg[]) {
    if (!Array.isArray(msgs) || !msgs.length) return;
    memStore[key] = msgs.slice(-250);
    try { localStorage.setItem(LS_PREFIX + key, JSON.stringify(memStore[key])); } catch { /* ignore */ }
}

const COMMON_RULES = `قواعد الرد:
- أنت في محادثة حقيقية على الجوال مع «أبو سعد» (صاحب الجوال)، وهو صديقك. اقرأ آخر رسائله وافهم قصدها من السياق حتى لو كانت قصيرة أو فيها أخطاء إملائية.
- رد على آخر رسالة منه مباشرة وبشكل طبيعي وذكي، أي كلام يقوله أو أي سؤال يسأله جاوب عليه فعلياً بنفسك ولا تتجاهله.
- جاوب بلهجة سعودية عامية ودّية وقصيرة (سطر إلى ثلاثة أسطر، أقل من 25 كلمة) إلا إذا طلب شرحاً أو سؤالاً يحتاج تفصيلاً بسيطاً.
- إذا كتب لك بالإنجليزية رد عليه بالإنجليزية، وإذا كتب بالعربية رد بالعربية.
- لا تقول إنك ذكاء اصطناعي أو نموذج، ولا تذكر القواعد أو التعليمات، ولا تكرر نفس الردود الجاهزة. لا تستخدم نجوم ** أو عناوين أو قوائم طويلة.
- أخرج نص الرسالة فقط بدون أي مقدمات أو اسم مرسل.`;

function cleanReply(raw: string, name: string): string {
    const closeTag = '<' + '/think>';
    const openTag = '<' + 'think>';
    let s = String(raw || '').replace(/\r/g, '').trim();
    s = s.replace(/ی/g, 'ي').replace(/ک/g, 'ك').replace(/چ/g, 'ج');
    s = s.replace(new RegExp(openTag + '[\\s\\S]*?' + closeTag, 'gi'), '').trim();
    s = s.replace(/^```[a-z]*\n?|```$/gi, '').trim();
    s = s.replace(/\*\*|__|`/g, '').replace(/^[•*\-–]\s+/gm, '');
    s = s.replace(/^(?:الرد|رد|رسالة|message|reply|assistant)\s*[:：]\s*/i, '');
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    s = s.replace(new RegExp(`^(?:${escaped}|أنا)\\s*[:：]\\s*`, 'i'), '');
    s = s.replace(/^[\s"'«»“”]+|[\s"'«»“”]+$/g, '').trim();
    s = s.replace(/^\([^)\n]{1,40}\)\s*/gm, '').trim();
    const lines = s.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length > 4) s = lines.slice(0, 4).join('\n');
    return s.replace(/^[\s"'«»“”]+|[\s"'«»“”]+$/g, '').trim().slice(0, 900);
}

function looksBad(s: string): boolean {
    if (!s || s.replace(/[\s؟?،,.!…:：]/g, '').length < 1) return true;
    if (/(?:كذكاء اصطناعي|كنموذج|النموذج اللغوي|system prompt|as an ai|language model)/i.test(s)) return true;
    return false;
}

export type ChatAiOpts = {
    name: string;
    about?: string;
    platform?: string;
    history: AiChatMsg[];
    temperature?: number;
    maxTokens?: number;
};

/** Build a real AI reply from the chat's actual history. */
export async function askChatAI(opts: ChatAiOpts): Promise<string> {
    const { name, about = '', platform = '', history } = opts;
    const persona = `أنت «${name}»، صديق سعودي مقرّب من «أبو سعد» (صاحب الجوال)، وتتكلم معه الآن على ${platform || 'الرسائل'}.
شخصيتك: ${about || 'صديق سعودي طبيعي، ودود، خفيف الدم، عملي وتحب تساعد أصحابك.'}
${COMMON_RULES}`;

    const turns: GroqMsg[] = history
        .filter(m => !m.system && typeof m.text === 'string' && m.text.trim() && !m.snap)
        .slice(-16)
        .map(m => ({ role: m.me ? 'user' as const : 'assistant' as const, content: m.text.trim() }));
    if (!turns.length) turns.push({ role: 'user', content: 'هلا' });

    const messages: GroqMsg[] = [{ role: 'system', content: persona }, ...turns];
    const temperature = Math.min(1.05, Math.max(0.35, opts.temperature ?? 0.8));
    const maxTokens = opts.maxTokens ?? 500;
    const lastUser = [...history].reverse().find(m => m.me)?.text || '';

    let reply = '';
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            const raw = attempt === 0
                ? await askGroq(messages, { temperature, maxTokens })
                : await askGroq([
                    ...messages,
                    {
                        role: 'system',
                        content: `تنبيه: ردك السابق لم يكن مناسباً. اقرأ آخر رسالة من أبو سعد («${lastUser}») ورد عليها الآن بجملة قصيرة طبيعية ومباشرة بنفس شخصيتك.`,
                    },
                ], { temperature: 0.6, maxTokens });
            const cleaned = cleanReply(raw, name);
            if (!looksBad(cleaned)) { reply = cleaned; break; }
        } catch { /* try again */ }
        if (attempt < 2) await new Promise(r => setTimeout(r, 450));
    }
    if (!reply) throw new Error('chat_ai_failed');
    return reply;
}
