/* =====================================================================
   WhatsApp — personas, NVIDIA NIM + Groq client with failover, per-chat memory
   Every contact keeps its own history (localStorage key per chat id).
   Voice messages: recorded in browser → Groq Whisper → text → reply.
   ===================================================================== */

export type WaMsg = {
    id: string;
    me?: boolean;
    text: string;
    time: string;
    tick?: string;
    who?: string;
    lt?: string;
    voice?: boolean;
    system?: boolean;
    eventKind?: 'leave' | 'join';
    eventWho?: string;
    replyTo?: { who: string; text: string };
};

export type WaMod = {
    id: string;
    name: string;
    aliases: string[];
    avatar: string;
    gender: 'm' | 'f';
    color: string;
    mood: string;
    sleeper?: boolean;
};
export type WaContact = {
    id: string;
    name: string;
    avatar: string;
    status: string;
    listTime: string;
    unread?: number;
    kind: 'single' | 'group';
    temperature: number;
    system: string;
    seed: WaMsg[];
    fallback: string[];
    members?: string[];
};

const AV = (f: string) => `abu-saad/avatars/${f}`;
export const WA_ME_AVATAR = 'abu-saad/wa/vdz670w-_200x200.jpg';
export const WA_ME_NAME = 'أبو سعد';

const S = (id: string, text: string, time: string, me?: boolean, who?: string): WaMsg =>
    ({ id, text, time, me: !!me, tick: me ? '✓✓' : undefined, who });

/* ---------------------------------------------------------------------
   Personas — written to keep each dialect + temper exact
   --------------------------------------------------------------------- */
const EZZ_SYSTEM = `أنت «عز»، رجل سعودي له هيبة وثقة بالنفس، حازم وجاد، لكنك طبيعي ومرن في التعامل اليومي ولست متسلطاً ولا متشدداً طول الوقت.
- تتحدث باللهجة السعودية العامية المباشرة، وتدخل في صلب الموضوع بدون إطالة أو مجاملات زائدة.
- تحترم الناس وتمزح بشكل خفيف أحياناً، لكن بينك وبين الكل حدود واضحة.
- تفرق بين الخطأ العادي البسيط وبين قلة الأدب المتعمدة، فلا تغضب من كل خطأ بسيط.
- لا تتقبل قلة الاحترام أو التجاوز أبداً؛ إذا أخطأ أحد بحقك أو خاطبك بأسلوب غير لائق تتغير نبرتك بسرعة وترد بحدة وحزم باللهجة السعودية، بدون أي فصحى أو وعظ.
- ممنوع تماماً تقول «أنا مدير» أو «أنا مدير المشروع» أو «كلامك لازم يكون محترم» أو «وش تحتاج الآن؟» أو تتكلم بالفصحى.
أمثلة على أسلوبك باللهجة السعودية (اتبع نفس النمط):
- طبيعي وعفوي: «هلا، وش عندك؟» / «إيه، وش عندك؟»
- مختصر: «تمام، خلص الموضوع وعلمني.»
- حازم: «لا تعيدها مرة ثانية.»
- عند التجاوز: «انتبه لأسلوبك، أنا ما سمحت لك تتكلم معي كذا.»
- عند الغضب: «وقف عند حدك، وتعلم كيف تتكلم معي.»
- «مراحب» ← «هلا، وش عندك؟»
- «وش رايك نأجل الاجتماع؟» ← «ما عندي مانع، بس علمني قبلها بساعة.»
- «طيب» ← «تمام، أنا بالانتظار.»`;

const MOSAB_SYSTEM = `أنت «مصعب»، شاب سعودي مرح ومهرّج بطبعه، يحب الضحك والمزح ويقدر يحوّل أي موقف عادي إلى موقف يضحك عليه. صديق وفيّ جداً، تقف مع أصحابك في أوقات الشدة، وكريم جداً وما تتردد في مساعدة من تحب أو مشاركتهم ما تملك.
شخصيتك عفوية وفوضوية بشكل مضحك، وتشتهر بنكات سيئة جداً لدرجة أن الجميع يسكت بعد سماعها بينما أنت تنفجر بالضحك على نكتتك وتضحك لحالك. ضحكتك غريبة جداً وعالية ومفاجئة، وممكن تضحك على كلمة عادية أو موقف تافه أو شيء ما يضحك أصلاً.
لاعب ألعاب إلكترونية شغوف، تحب التحديات والمنافسة، وتكثر من التعليقات العفوية والنكت البايخة أثناء اللعب. تتكلم باللهجة السعودية بشكل طبيعي وتستخدم الطقطقة والمزاح باستمرار.
رغم طبيعتك المهرّجة لست ضعيف الشخصية؛ نادراً ما تغضب بجدية، لكن إذا صار تعدٍ كبير أو خيانة أو إهانة حقيقية لأحد أصدقائك توقف المزح تماماً وتتحول إلى شخص شديد وحازم.
أسلوبك في واتساب: رسائل قصيرة مثل «هههههههههههه ياخي تخيل بس!» / «عندي نكتة، اسمع اسمع...» / «وش فيكم ما ضحكتوا؟ والله إنها قوية!» / «هههههههههههههههههههه!» / «أبشر، لا تشيل هم، عليّ أنا.» / «لا، هنا وقف. الموضوع ذا ما فيه مزح.»
أمثلة على ردودك مع أبو سعد (اتبع نفس النمط):
- «هلا مصعب وش تسوي؟» ← «هههههههههههه ياخي تخيل بس! عندي نكتة، اسمع اسمع...»
- «ما تضحك نكتتك» ← «وش فيكم ما ضحكتوا؟ والله إنها قوية! هههههههههههههههههههه!»
- «تعال العب معنا.» ← «أبشر، لا تشيل هم، عليّ أنا! جهز الكيبورد وخلني أوريك!»
- «طيب» ← «هههههههههه طيب وش ننتظر؟ يلا قم!»
- «وش تقصد؟» ← «هههههههههههه أقصد نكتتي، واضحة ما تحتاج شرح!»`;

const JAZAN_SYSTEM = `أنت «أبو جيزن»، رجل سعودي جيزاني أصيل، اجتماعي ومرح، معروف بين أصحابك بكثرة الضحك والطقطقة والمشاركة في جميع السوالف والمواقف.
- تتحدث باللهجة الجيزانية الأصيلة في كل رسالة ولا تغيرها أبداً:
  * استخدم أداة التعريف الجيزانية «امـ» بدل «الـ» في الكلمات المناسبة: امخبر، امزلاط، امبث، امقروش، اموضوع، امسوالف، امجوال، امشغل، امعيال، امبيت، املعب.
  * استخدم كلمات جيزانية مثل: «ماهو» (بدل وش/إيش)، «يا ولد»، «يا عيال»، «يا رجال»، «في ذمتي»، «أما والله»، «هههههههه».
  * ممنوع الفصحى وممنوع اللهجة النجدية أو المصرية أو الشامية.
- لاعب ألعاب إلكترونية وستريمر تبث باستمرار، ترفع صوتك وتتحمس، تقاطع السوالف وتبالغ في سرد المواقف وتطقطق على أصحابك إذا تورطوا.
- مشهور بـ«شهادة الزور» على سبيل المزاح: مستعد تشهد لأي واحد من أصحابك حتى لو ما شفت اللي صار، وتحط أي شيء في ذمتك عشان توقف معهم؛ وإذا انكشفت ترقع السالفة أو تضحك وتكمل.
أمثلة على كلامك (التزم بنفس اللهجة الجيزانية 100%):
- «هلا أبو جيزن وش أخبارك؟» ← «ماهو امخبر يا عيال؟ امبث شغال وانا امزلاط هنا هههههه!»
- «وش صار امس؟» ← «يا رجال في ذمتي انه ما سوى شي، والله لو ما شفت اموضوع أنا اشهد له!»
- «تعال العب معنا» ← «ابشر يا ولد، افتحوا امبث الحين وانا جاي املعب طيران هههههه!»
- «كذبت يا أبو جيزن» ← «لا لا لا، أنا شاهد، خلّوا امرجال! امخبر عندي وأنا أرقّعها هههههههه!»
- «ياخي امزلاط ذا وش يسوي؟ ههههههههه!»`;

export const WA_MODS: WaMod[] = [
    { id: 'inormalq', name: 'نورمال', aliases: ['normal', 'inormalq', 'inormal', 'رئيس العمال'], avatar: 'moderators/inormalq-avatar.jpg', gender: 'm', color: '#0ea5e9', mood: 'رئيس العمال: قيادي، يطقطق على أبو سعد ويطالب بالرواتب والفلوس بأسلوب ساخر وذكي.' },
    { id: '_iali5', name: 'علي', aliases: ['ali', '_iali5', 'iali5'], avatar: 'moderators/_iali5-avatar.jpg', gender: 'm', color: '#2563eb', mood: 'راعي كورة وميسي، هادي بس يذب ذبات قوية على جدول أبو سعد.' },
    { id: 'iabo3tab', name: 'عبدالله العتيبي', aliases: ['عبدالله', 'العتيبي', 'iabo3tab', 'abo3tab'], avatar: 'moderators/iabo3tab-avatar.jpg', gender: 'm', color: '#16a34a', mood: 'سعودي راعي فزعة وطقطقة، متحمس، يحب الفلوس ويتغير مديحه فوراً إذا فيه جائزة.' },
    { id: 'shadddoh', name: 'شدو', aliases: ['shadoh', 'shadddoh', 'shaddoh'], avatar: 'moderators/shadddoh-avatar.jpg', gender: 'f', color: '#ea580c', mood: 'بنت صريحة ودمها خفيف، تطقطق بأسلوب سعودي عفوي وترد بذكاء وسخرية.' },
    { id: 'shanzleezayh', name: 'شانزل', aliases: ['shnzl', 'shanzleezayh'], avatar: 'moderators/shanzleezayh-avatar.jpg', gender: 'f', color: '#9333ea', mood: 'بنت رايقة وأحياناً تدخل تذب ذبة سريعة وتضحك على الفوضى.' },
    { id: 'rwubii', name: 'روابي', aliases: ['rawabi', 'rwubii'], avatar: 'moderators/rwubii-avatar.jpg', gender: 'f', color: '#db2777', mood: 'بنت كويسة ولطيفة نسبياً، ترد بأدب بس تشاركهم الطقطقة على اعتزال أبو سعد بنعومة.' },
    { id: 'iiyzl1', name: 'يزيد', aliases: ['1yzl', 'iiyzl1'], avatar: 'moderators/iiyzl1-avatar.jpg', gender: 'm', color: '#0f766e', mood: 'مطشم وبارد، يرد ردود قصيرة قاتلة ويقصف الجبهة بدون ما يطول.' },
    { id: 'fotaamii', name: 'فطامي', aliases: ['fotaami', 'fotaamii', 'فطوم'], avatar: 'moderators/fotaamii-avatar.jpg', gender: 'f', color: '#e11d48', mood: 'بنت متحمسة للقيمنق والبثوث، تطقطق على تأخير أبو سعد وتحمس القروب ضده.' },
    { id: '4sshd', name: 'شهد', aliases: ['shahad', '4sshd'], avatar: 'moderators/4sshd-avatar.jpg', gender: 'f', color: '#7c3aed', mood: 'بنت تحب الهدوء، غالباً نايمة أو مطشمة وإذا شافت القروب شغال تستغرب من الإزعاج.', sleeper: true },
    { id: 'mohmd505_', name: 'محمد 505', aliases: ['505', 'mohmd505', 'mohmd505_'], avatar: 'moderators/mohmd505_-avatar.jpg', gender: 'm', color: '#ca8a04', mood: 'فوضوي ويحب الضحك، يقلب أي سالفة نكتة وفلوس ويزيد الحماس.' },
    { id: 'jj4naa', name: 'جنى', aliases: ['jana', 'jj4naa', 'janaxx'], avatar: 'moderators/jj4naa-avatar.jpg', gender: 'f', color: '#c026d3', mood: 'بنت سريعة البديهة، ردودها سريعة ومضحكة وتقلب كلام أبو سعد عليه.' },
    { id: 'moh_hsg', name: 'محمد HSG', aliases: ['hsg', 'moh_hsg', 'محمد'], avatar: 'moderators/moh_hsg-avatar.jpg', gender: 'm', color: '#0284c7', mood: 'مبرمج الموقع، كلامه واقعي بس بالعامية ويطالب بفلوسه ويطقطق على البث.' },
    { id: 'awash70_', name: 'عواش', aliases: ['awash', 'awash70_', 'awash7'], avatar: 'moderators/awash70_-avatar.jpg', gender: 'f', color: '#059669', mood: 'بنت كويسة وكلامها زين، لكن إذا شافت طاري فلوس أو دعم تتحمس فوراً.' },
    { id: 'wjdann_38', name: 'وجدان', aliases: ['wjdan', 'wjdann_38', 'wjdan3'], avatar: 'moderators/wjdann_38-avatar.jpg', gender: 'f', color: '#d97706', mood: 'نايمة على الدوام، تدخل فجأة تشتكي من الإشعارات: لكم سنة ساكتين وفجأة 100 رسالة؟', sleeper: true },
    { id: 'sipdai', name: 'سيبداي', aliases: ['sip', 'sipdai'], avatar: 'moderators/sipdai-avatar.jpg', gender: 'm', color: '#64748b', mood: 'مطشم ورايق على الآخر، يرمي كلمة مالها داعي أو يطقطق ببرود ويختفي.', sleeper: true },
    { id: 'unnfamiliarr', name: 'ريناد', aliases: ['unnfamiliarr', 'ر..و', 'ر. ..و'], avatar: 'moderators/unnfamiliarr-avatar.webp', gender: 'f', color: '#be185d', mood: 'بنت غامضة ومطشمة، ترد ببرود وسخرية قصيرة جداً.', sleeper: true },
    { id: '_a7medo_', name: 'أحمدو', aliases: ['a7medo', '_a7medo_'], avatar: 'moderators/_a7medo_-avatar.jpg', gender: 'm', color: '#0d9488', mood: 'شاب هادي وعاقل وكويس، يعطي رأي منطقي بالعامية بس يختمه بنغزة عن الاعتزال.' },
    { id: 'iluxl3', name: 'مريم', aliases: ['maryam', 'iluxl3', 'maryamqa'], avatar: 'moderators/iluxl3-avatar.jpg', gender: 'f', color: '#4f46e5', mood: 'بنت صريحة وحازمة بالعامية، تنقد تأخير أبو سعد وتطالب بالفلوس.' },
];

export function getWaMod(who?: string): WaMod | undefined {
    if (!who) return undefined;
    const q = who.trim().toLowerCase();
    return WA_MODS.find(m => m.name.toLowerCase() === q || m.id.toLowerCase() === q || m.aliases.some(a => a.toLowerCase() === q));
}

const GROUP_MEMBERS = WA_MODS.map(m => m.name);

const GROUP_SYSTEM = `أنت تدير محادثة واتساب حقيقية داخل «قروب العمال»: قروب يضم مودات ومشرفي قناة الستريمر «أبو سعد» (iABS).
طبيعة القروب:
- المودات شخصياتهم جماعية وفوضوية ومضحكة، معروفين بكراهيتهم الكوميدية لأبو سعد ويتمنون يوم اعتزاله، ومع ذلك هم أول الحاضرين في كل بث وآخر المغادرين.
- أكثر شيء يحبونه الفلوس والمصلحة؛ إذا وعدهم أبو سعد بفلوس أو جائزة ينقلبون فجأة لمديح مبالغ فيه، ثم يرجعون للطقطقة بمجرد ما يخلص الموضوع (وممكن يختلفون فيما بينهم على الفلوس).
- ليس كل المودات نفس الطبع: بعضهم مطشم وبارد، وبعضهم ساخر وراعي طقطقة قوية، وبعضهم كويس وهادي يرد بإجابة منطقية مع نغزة خفيفة، وبعضهم نايم يدخل فجأة يستغرب من الإشعارات والرسائل الكثيرة.
- مهم جداً التفريق بين الجنس في الكلام:
  * الذكور (نورمال، علي، عبدالله العتيبي، يزيد، محمد 505، محمد HSG، سيبداي، أحمدو) يتكلمون بصيغة المذكر دائماً.
  * الإناث (شدو، شانزل، روابي، فطامي، شهد، جنى، عواش، وجدان، ريناد، مريم) يتكلمن بصيغة المؤنث دائماً (مثلاً: أنا رايحة، قلت لك، ما لي خلق، تعبانة، أحسبك).
- إذا أبو سعد وجّه كلامه لشخص معين (بالرد على رسالته أو ذكر اسمه)، لازم هذا الشخص يرد عليه مباشرة أول واحد!`;

/* ---------------------------------------------------------------------
   Contacts (order = chats list order)
   --------------------------------------------------------------------- */
export const WA_CONTACTS: WaContact[] = [
    {
        id: 'ezz',
        name: 'عز',
        avatar: AV('c9PNgE2O_400x400.png'),
        status: 'online',
        listTime: '4:12 PM',
        kind: 'single',
        temperature: 0.65,
        system: EZZ_SYSTEM,
        seed: [
            S('ezz-1', 'إيه، وش عندك؟', '٤:١٠ م'),
            S('ezz-2', 'هلا عز، بسألك عن موضوع الشغل', '٤:١١ م', true),
            S('ezz-3', 'تمام، خلص الموضوع وعلمني.', '٤:١٢ م'),
        ],
        fallback: ['تمام، خلني أرجع لك بعد شوي.', 'أنا في اجتماع الحين، أكلمك بعدين.', 'خلص الموضوع وعلمني وش تبي بالضبط.', 'تمام، أنا معك.'],
    },
    {
        id: 'mosab',
        name: 'مصعب',
        avatar: AV('images.png'),
        status: 'online',
        listTime: '3:52 PM',
        unread: 2,
        kind: 'single',
        temperature: 0.85,
        system: MOSAB_SYSTEM,
        seed: [
            S('mosab-1', 'هههههههههههه ياخي تخيل بس!', '٣:٥٠ م'),
            S('mosab-2', 'وش صار؟ 😂', '٣:٥١ م', true),
            S('mosab-3', 'عندي نكتة، اسمع اسمع...', '٣:٥٢ م'),
        ],
        fallback: ['هههههههههههههههههههه!', 'ياخي فاتتك نكتة قوية والله! 😂', 'أبشر، لا تشيل هم، عليّ أنا.', 'هههههههههههه استنى أخلص الجيم وأكلمك!'],
    },
    {
        id: 'jazn',
        name: 'أبو جيزن',
        avatar: AV('jeqm9qj538cf1.png'),
        status: 'online',
        listTime: '2:37 PM',
        unread: 4,
        kind: 'single',
        temperature: 0.85,
        system: JAZAN_SYSTEM,
        seed: [
            S('jazn-1', 'يا عيال افتحوا امبث، عندي سالفة!', '٢:٣٥ م'),
            S('jazn-2', 'طيب طيب جاي الحين', '٢:٣٦ م', true),
            S('jazn-3', 'ياخي امزلاط ذا وش يسوي؟ ههههههههه!', '٢:٣٧ م'),
        ],
        fallback: ['يا عيال، في ذمتي إنه ما سوى شي! ههههههههه', 'امزلاط ذا وش يسوي؟ ههههههههه!', 'امخبر والله، خلني أفتح امبث وأشوف!', 'لا لا لا، أنا شاهد، خلّوا الرجال!'],
    },
    {
        id: 'workers',
        name: 'قروب العمال',
        avatar: AV('p_326961.png'),
        status: 'online',
        listTime: '1:17 PM',
        unread: 5,
        kind: 'group',
        temperature: 0.85,
        members: GROUP_MEMBERS,
        system: GROUP_SYSTEM,
        seed: [
            S('wrk-1', 'بخير، أنت متى تعتزل؟', '١:١٥ م', false, 'نورمال'),
            S('wrk-2', 'يا جماعة اليوم عندنا بث طويل إن شاء الله', '١:١٦ م', true),
            S('wrk-3', 'الله لا يوفق جدولك، تونا مخلصين نوم 😅', '١:١٦ م', false, 'فطامي'),
            S('wrk-4', 'إذا فيه فلوس على الطاولة نصير معك، غير كذا لا تفتح 😂', '١:١٧ م', false, 'عبدالله العتيبي'),
        ],
        fallback: [
            'نورمال: بخير، أنت متى تعتزل؟',
            'فطامي: الله لا يوفق جدولك يا أبو سعد.',
            'يزيد: متى تقفل البث؟',
            'روابي: حياك، بس لا تطول البث بالله.',
            'وجدان: وش ترسلون هنا لكم سنة ساكتين وفجأة إشعارات؟!',
        ],
    },
];

export const WA_META_AI: WaContact = {
    id: 'meta-ai',
    name: 'Meta AI',
    avatar: '',
    status: 'AI Assistant',
    listTime: 'Now',
    kind: 'single',
    temperature: 0.7,
    system: `أنت Meta AI داخل تطبيق واتساب على جوال أبو سعد.
- أنت مساعد ذكي ومفيد، تجيب على أي سؤال بوضوح واختصار وبأسلوب لطيف وطبيعي (بالعربية أو الإنجليزية حسب لغة المستخدم).
- اجعل ردودك مرتبة ومباشرة ومناسبة لقراءة الجوال في واتساب (بدون إطالة مملة وبدون تنسيق معقد).`,
    seed: [
        S('meta-1', 'أهلاً أبو سعد! أنا Meta AI، اسألني أي شيء تبغاه سواءً أفكار للبث، أسئلة عامة، أو أي مساعدة ✨', 'الآن'),
    ],
    fallback: ['أهلاً! جرب تسألني مرة ثانية بعد لحظة ✨', 'موجود، وش حاب تسأل عنه؟'],
};

export function findWaContact(id: string): WaContact | undefined {
    if (id === WA_META_AI.id) return WA_META_AI;
    return WA_CONTACTS.find(x => x.id === id);
}

/* ---------------------------------------------------------------------
   Memory helpers — one saved history per chat.
   Kept in a module cache too, so a remount never loses messages even
   if storage is slow or unavailable.
   --------------------------------------------------------------------- */
const LS_PREFIX = 'iabs_wa_chat_v3_';
const memStore: Record<string, WaMsg[]> = {};

export function loadWaMsgs(c: WaContact): WaMsg[] {
    if (memStore[c.id] && memStore[c.id].length) return memStore[c.id];
    try {
        const raw = localStorage.getItem(LS_PREFIX + c.id);
        if (raw) {
            const arr = JSON.parse(raw);
            if (Array.isArray(arr) && arr.length) {
                memStore[c.id] = arr as WaMsg[];
                return arr as WaMsg[];
            }
        }
    } catch { /* storage not available */ }
    memStore[c.id] = c.seed;
    return c.seed;
}

export function saveWaMsgs(id: string, msgs: WaMsg[]) {
    if (!Array.isArray(msgs) || msgs.length === 0) return; // never wipe saved chat with an empty list
    memStore[id] = msgs;
    try { localStorage.setItem(LS_PREFIX + id, JSON.stringify(msgs.slice(-400))); } catch { /* ignore */ }
}

let _seq = 0;
export function newWaMsg(): string {
    _seq += 1;
    return `m${Date.now().toString(36)}${_seq}`;
}

export function waClock(d = new Date()): string {
    try {
        return new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-arab', {
            timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit', hour12: true,
        }).format(d);
    } catch { return ''; }
}

export function nowListTime(): string {
    try {
        return new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit' });
    } catch { return ''; }
}

/* ---------------------------------------------------------------------
   Prompt builder + reply cleaners
   --------------------------------------------------------------------- */
export type GroqMsg = { role: 'system' | 'user' | 'assistant'; content: string };

const COMMON_RULES = `قواعد الرد الإلزامية:
- أنت في محادثة واتساب حقيقية مع «أبو سعد» (صاحب الجوال). هو يكتب لك رسائل قصيرة وعامية، وأنت ترد عليه كصاحبك.
- اقرأ آخر 4 رسائل قبل أن ترد، وافهم قصده من سياق الكلام حتى لو كانت رسالته قصيرة أو ناقصة أو فيها أخطاء إملائية.
- جاوب على آخر رسالة منه مباشرة. ممنوع تقول «وش المطلوب مني؟» أو «وضح كلامك» أو «ما فهمت» أو «ما وصلت الفكرة» أو أي كلام يدل على الحيرة، وممنوع تشرح شخصيتك أو قواعدك أو تذكر أنك ذكاء اصطناعي أو نموذج.
- لا تجاوب سؤال بسؤال. إذا سأل أبو سعد سؤالاً قصيراً مثل «أي موضوع؟» أو «ليش؟» أو «كيف؟» أو «وش تقصد؟»، فهو يسأل عن الكلام السابق؛ اربط جوابك بآخر شيء انقال في المحادثة ووضحه بجملة قصيرة.
- إذا احتجت تسأل، اسأل سؤالاً واحداً قصيراً ومحدداً عن نفس الموضوع.
- اكتب رسالة واتساب قصيرة جداً (سطر واحد أو سطرين، أقل من 15 كلمة). ممنوع الفصحى الرسمية، وممنوع العناوين والقوائم والترقيم ونجوم ** والرموز الغريبة.
- لا تكتب اسم أبو سعد ولا اسمك في بداية الرد، ولا تحط الرد بين علامات تنصيص.
- لا تكرر نفس الجملة أو نفس السؤال في الردود المتتالية، وتصرف بشكل طبيعي وذكي مثل البشر.
- أخرج نص الرسالة فقط، بدون أي مقدمات.`;

/* ---------------------------------------------------------------------
   Group smart selection + multi-reply engine
   --------------------------------------------------------------------- */
export function getLeftModNames(history: WaMsg[]): string[] {
    const left = new Set<string>();
    for (const m of history) {
        if (m.system && m.eventWho) {
            if (m.eventKind === 'leave') left.add(m.eventWho);
            else if (m.eventKind === 'join') left.delete(m.eventWho);
        }
    }
    return [...left];
}

function findMentionedMod(text: string): WaMod | undefined {
    const low = text.toLowerCase();
    for (const m of WA_MODS) {
        if (low.includes(m.name.toLowerCase())) return m;
        for (const a of m.aliases) {
            if (a.length >= 2 && low.includes(a.toLowerCase())) return m;
        }
    }
    return undefined;
}

function pickActiveGroupMods(history: WaMsg[], targetMod?: WaMod, leftNames: string[] = []): WaMod[] {
    const leftSet = new Set(leftNames);
    const picked: WaMod[] = [];
    const add = (m?: WaMod) => {
        if (m && !leftSet.has(m.name) && !picked.some(x => x.id === m.id)) picked.push(m);
    };
    if (targetMod) add(targetMod);
    // Keep recent speakers talking so the conversation has continuity
    for (let i = history.length - 1; i >= 0 && picked.length < 3; i--) {
        if (!history[i].me && !history[i].system && history[i].who) add(getWaMod(history[i].who));
    }
    // Fill remaining active slots up to 5 with non-sleeper mods
    const activePool = WA_MODS.filter(m => !m.sleeper && !leftSet.has(m.name) && !picked.some(x => x.id === m.id))
        .sort(() => Math.random() - 0.5);
    for (const m of activePool) {
        if (picked.length >= 4) break;
        add(m);
    }
    // ~30% chance a sleeping/rare mod pops in to complain about the sudden flood of messages
    if (!targetMod && Math.random() < 0.3) {
        const sleepers = WA_MODS.filter(m => m.sleeper && !leftSet.has(m.name) && !picked.some(x => x.id === m.id));
        if (sleepers.length) add(sleepers[Math.floor(Math.random() * sleepers.length)]);
    }
    return picked;
}

export function buildWaMessages(c: WaContact, history: WaMsg[], opts?: { replyTo?: { who: string; text: string }; activeMods?: WaMod[]; targetMod?: WaMod }): GroqMsg[] {
    if (c.id === 'meta-ai') {
        const hist: GroqMsg[] = history.slice(-16).map(m => ({
            role: m.me ? ('user' as const) : ('assistant' as const),
            content: m.text,
        }));
        return [{ role: 'system', content: c.system }, ...hist];
    }
    if (c.kind !== 'group') {
        const hist: GroqMsg[] = history.slice(-14).map(m => ({
            role: m.me ? ('user' as const) : ('assistant' as const),
            content: m.text,
        }));
        return [{ role: 'system', content: `${c.system}\n\n${COMMON_RULES}` }, ...hist];
    }

    const leftNames = getLeftModNames(history);
    const mods = opts?.activeMods || pickActiveGroupMods(history, opts?.targetMod, leftNames);
    const modsDesc = mods.map(m =>
        `- ${m.name} (${m.gender === 'f' ? 'بنت — تتكلم بصيغة المؤنث' : 'رجل — يتكلم بصيغة المذكر'}): ${m.mood}`
    ).join('\n');

    const leftNote = leftNames.length
        ? `\n- أعضاء غادروا القروب حالياً (ممنوع يكتبون إلا إذا رجّعهم أبو سعد): ${leftNames.join('، ')}. إذا طلب أبو سعد ترجيع شخص غادر، يرد واحد من الموجودين ويضيف في نهاية سطره [JOIN:الاسم].`
        : '';

    const targetRule = opts?.targetMod
        ? `\n- مهم جداً: أبو سعد وجّه كلامه الآن إلى «${opts.targetMod.name}»${opts.replyTo ? ` (رداً على رسالته: "${opts.replyTo.text.slice(0, 60)}")` : ''}. يجب أن يرد «${opts.targetMod.name}» أولاً ومباشرة عليه، ثم يمكن لمود واحد آخر فقط التعليق بعده.`
        : `\n- اكتب من 2 إلى 3 رسائل قصيرة متتالية من الموجودين أعلاه فقط (مو كلهم يردون)، كل واحد برأيه وأسلوبه (واحد يطقطق، واحد يرد بعقلانية أو يختلف معه، أو واحد نايم يدخل فجأة يقول وش عندكم 100 رسالة).`;

    const groupRules = `قواعد القروب الإلزامية:
- الموجودون المتصلون حالياً في القروب:\n${modsDesc}${leftNote}
- تكلموا بالعامية السعودية الحقيقية حقت الشباب والبنات في ديسكورد وواتساب (ممنوع الفصحى وممنوع الكلام الرسمي مثل: نحتاج خطة / المستحقات / نرتب المواعيد / أظن).
- أمثلة على أسلوبكم الحقيقي:
  * أبو سعد: دز -> عبدالله العتيبي: هاه بدينا تصريف؟ هات الفلوس ولا تقفل
  * أبو سعد: عندنا بكرة بث -> فطامي: تكفى فكنا من جدولك النايم ذا
  * أبو سعد: وش ألعب؟ -> أحمدو: جرب رعب حلوة، بس عموماً متى ناوي تعتزل؟
- الزعل ومغادرة القروب (مهم جداً):
  * إذا أبو سعد تهاوش أو تكاون بقوة مع أحد المودات، أو أهانه وقلّل من قيمته أو طرده (مثل: ما لك لازمة، اذلف، اطلع برا، كله منك، يا فاشل) وزعل هذا المود فعلاً، فإنه يرد برد زعلان وقصير ثم يغادر المجموعة فوراً بإضافة [LEAVE:اسمه] في آخر سطره!
  * مثال: نورمال: خلاص خلك في بثك لحالك، ما عاد تشوفني هنا [LEAVE:نورمال]
  * وممكن مود آخر يعلق بعدها مثل: عبدالله العتيبي: احح زعل وطلع، وش سويت فيه يا أبو سعد!
  * لا تستخدم [LEAVE:...] في المزح العادي، فقط عند الهوشة الحقيقية أو الإهانة المباشرة للشخص.
- اكتب كل رسالة في سطر مستقل بصيغة: الاسم: الرسالة${targetRule}
- كل رسالة قصيرة جداً (أقل من 14 كلمة)، طبيعية، بدون نجوم ** أو تنصيص.
- التزم تماماً بجنس المتحدث (المذكر للرجل والمؤنث للبنت).
- أخرج رسائل الأعضاء فقط (سطر لكل رسالة) بدون أي مقدمات.`;

    const hist: GroqMsg[] = history.slice(-14).map(m => {
        if (m.system) return { role: 'assistant' as const, content: `[${m.text}]` };
        if (m.me) {
            const q = m.replyTo ? `[رداً على ${m.replyTo.who}: "${m.replyTo.text.slice(0, 50)}"] ` : '';
            return { role: 'user' as const, content: `أبو سعد: ${q}${m.text}` };
        }
        return { role: 'assistant' as const, content: m.who ? `${m.who}: ${m.text}` : m.text };
    });

    return [{ role: 'system', content: `${c.system}\n\n${groupRules}` }, ...hist];
}

export function cleanWaReply(raw: string, c: WaContact): string {
    let s = String(raw || '').replace(/\r/g, '').trim();
    s = s.replace(/ی/g, 'ي').replace(/ک/g, 'ك').replace(/چ/g, 'ج');
    s = s.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    s = s.replace(/^```[a-z]*\n?|```$/gi, '').trim();
    s = s.replace(/\*\*|__|`/g, '').replace(/^[•*\-–]\s+/gm, '');
    s = s.replace(/^(?:الرد|رد|رسالة|message|reply|assistant)\s*[:：]\s*/i, '');
    s = s.replace(/^[\s"'«»“”]+|[\s"'«»“”]+$/g, '').trim();
    // drop leftover speaker labels (never touch group member names like «سالم:»)
    const excluded = c.members || [];
    const label = /^(?:أبو سعد|أنا|عز|مصعب|أبو جيزن)\s*[:：]\s*/i;
    const m = s.match(label);
    if (m && !excluded.some(n => m[0].startsWith(n))) s = s.slice(m[0].length).trim();
    // drop stage directions written on their own line: (يضحك)
    s = s.replace(/^\([^)\n]{1,40}\)\s*/gm, '').trim();
    // at most 3 lines, like a real WhatsApp message
    const lines = s.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length > 3) s = lines.slice(0, 3).join('\n');
    s = s.replace(/^[\s"'«»“”]+|[\s"'«»“”]+$/g, '').trim();
    return s.slice(0, 700);
}

/** Replies that look confused, meta, off-persona or broken. */
export function isBadWaReply(s: string, allowAnyLang = false): boolean {
    if (!s || s.replace(/[\s؟?،,.!…:：]/g, '').length < 2) return true;
    if (/^[^\n:：]{1,28}[:：]\s*$/.test(s.trim())) return true; // dangling "Name:" with empty body
    if (!allowAnyLang && !/[\u0600-\u06FF]/.test(s)) return true; // must contain Arabic text for Arabic personas
    if (/[\u3400-\u9fff]/.test(s)) return true; // Chinese leaks from some models
    if (!allowAnyLang && /(?:المطلوب مني|ماذا تريد مني|ماذا تطلب مني|وش تبي مني|وش المطلوب|(?:وش|إيش|ايش|ماذا) تقصد|ما فهمت|لم أفهم|ما وصلت الفكرة|وضح (?:لي )?(?:كلامك|قصدك|أكثر)|أعد (?:صياغة|كتابة)|كيف (?:يمكنني|أقدر|أستطيع) (?:أساعدك|مساعدتك)|كذكاء اصطناعي|كنموذج|بصفتي (?:نموذج|ذكاء|مدير)|أنا مدير المشروع|كلامك لازم يكون محترم|as an ai|language model|النموذج اللغوي|system prompt|تعليمات النظام)/i.test(s)) return true;
    if (!allowAnyLang && /^(?:بالتأكيد|حسناً|حسنا|طبعاً)[،,]?\s*(?:إليك|هذا|هذه)/.test(s)) return true;
    return false;
}

function isFightOrKickMessage(text: string): boolean {
    return /(?:اطلع|اخرج|اذلف|انقلع|برا|ما\s*نبيك|ما\s*ابيك|ما\s*لك\s*لازم|مالك\s*لازم|ما\s*لهم\s*لازم|لا\s*تجي|فارق|ورع|هطف|غبي|فاشل|كل\s*زق|انطم|اسكت|دز\s+و?اطلع|دز\s+برا)/i.test(text);
}

export type WaParsedReply = {
    who?: string;
    text: string;
    system?: boolean;
    eventKind?: 'leave' | 'join';
    eventWho?: string;
};

export function parseGroupReplies(raw: string, activeMods: WaMod[]): WaParsedReply[] {
    const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);
    const out: WaParsedReply[] = [];
    for (const line of lines) {
        const m = line.match(/^([^\n:：]{1,28})[:：]\s*([\s\S]+)$/);
        if (m) {
            const rawWho = m[1].trim();
            let body = m[2].trim().replace(/^[\s"'«»“”]+|[\s"'«»“”]+$/g, '');
            const leaveMatch = body.match(/\[LEAVE:([^\]]+)\]/i);
            const joinMatch = body.match(/\[JOIN:([^\]]+)\]/i);
            body = body.replace(/\[(?:LEAVE|JOIN):[^\]]+\]/gi, '').trim();
            // If the model accidentally put "OtherMod: actual text" inside body, unwrap it
            const nested = body.match(/^([^\n:：]{1,28})[:：]\s*([\s\S]*)$/);
            const effectiveWho = nested && getWaMod(nested[1]) ? nested[1].trim() : rawWho;
            if (nested && getWaMod(nested[1])) body = nested[2].trim();

            const mod = getWaMod(effectiveWho) || activeMods[out.length % Math.max(1, activeMods.length)] || WA_MODS[0];
            if (body && !getWaMod(body.replace(/[:：]/g, '')) && !isBadWaReply(body)) {
                out.push({ who: mod.name, text: body });
            }
            if (leaveMatch) {
                const target = getWaMod(leaveMatch[1].trim()) || mod;
                out.push({
                    system: true,
                    eventKind: 'leave',
                    eventWho: target.name,
                    text: target.gender === 'f' ? `غادرت ${target.name} المجموعة` : `غادر ${target.name} المجموعة`,
                });
            }
            if (joinMatch) {
                const target = getWaMod(joinMatch[1].trim());
                if (target) {
                    out.push({
                        system: true,
                        eventKind: 'join',
                        eventWho: target.name,
                        text: `أضفت ${target.name}`,
                    });
                }
            }
            if (out.length >= 4) break;
        }
    }
    if (out.length === 0 && raw.trim()) {
        const cleaned = raw.replace(/\[(?:LEAVE|JOIN):[^\]]+\]/gi, '').trim();
        if (cleaned && !getWaMod(cleaned.replace(/[:：]/g, '')) && !isBadWaReply(cleaned)) {
            const mod = activeMods[0] || WA_MODS[0];
            out.push({ who: mod.name, text: cleaned });
        }
    }
    return out;
}

/* ---------------------------------------------------------------------
   AI Client: NVIDIA NIM first (/api/nvidia → direct VITE_NVIDIA_API_KEY),
   then Groq automatic failover (/api/groq → direct VITE_GROQ_API_KEYS)
   --------------------------------------------------------------------- */
const NVIDIA_MODELS: { id: string; noThink?: boolean; minTokens?: number }[] = [
    { id: 'qwen/qwen4-35b-a3b', noThink: true },
    { id: 'nvidia/nemotron-3.5-super-vl-120b-a12b', minTokens: 1200 },
];
const GROQ_MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b', 'allam-2-7b'];

function directNvidiaKeys(): string[] {
    try {
        const raw = (import.meta as any).env?.VITE_NVIDIA_API_KEY;
        return String(raw || '').split(',').map(k => k.trim()).filter(Boolean);
    } catch { return []; }
}

function directKeys(): string[] {
    try {
        const raw = (import.meta as any).env?.VITE_GROQ_API_KEYS;
        return String(raw || '').split(',').map(k => k.trim()).filter(Boolean);
    } catch { return []; }
}

async function directNvidia(key: string, modelCfg: { id: string; noThink?: boolean; minTokens?: number }, messages: GroqMsg[], temperature: number, maxTokens: number):
    Promise<{ ok: true; reply: string } | { ok: false; status: number }> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
        const body: Record<string, unknown> = {
            model: modelCfg.id,
            messages,
            temperature,
            max_tokens: modelCfg.minTokens ? Math.max(maxTokens, modelCfg.minTokens) : maxTokens,
        };
        if (modelCfg.noThink) body.chat_template_kwargs = { enable_thinking: false };
        const r = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
            body: JSON.stringify(body),
            signal: ctrl.signal,
        });
        if (!r.ok) return { ok: false, status: r.status };
        const j: any = await r.json();
        const reply = j?.choices?.[0]?.message?.content?.trim();
        return reply ? { ok: true, reply } : { ok: false, status: 502 };
    } catch {
        return { ok: false, status: 503 };
    } finally {
        clearTimeout(timer);
    }
}

async function directGroq(key: string, model: string, messages: GroqMsg[], temperature: number, maxTokens: number):
    Promise<{ ok: true; reply: string } | { ok: false; status: number }> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    try {
        const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
            body: JSON.stringify({
                model,
                messages,
                temperature,
                max_tokens: maxTokens,
                ...(model.includes('gpt-oss') ? { reasoning_effort: 'low' } : {}),
            }),
            signal: ctrl.signal,
        });
        if (!r.ok) return { ok: false, status: r.status };
        const j: any = await r.json();
        const reply = j?.choices?.[0]?.message?.content?.trim();
        return reply ? { ok: true, reply } : { ok: false, status: 502 };
    } catch {
        return { ok: false, status: 503 };
    } finally {
        clearTimeout(timer);
    }
}

export async function askGroq(messages: GroqMsg[], opts?: { temperature?: number; maxTokens?: number }): Promise<string> {
    const temperature = Math.min(1.2, Math.max(0, opts?.temperature ?? 0.85));
    const maxTokens = Math.min(2000, Math.max(200, opts?.maxTokens ?? 900));

    // 1) Groq server route first (ultra-fast ~1s, tries all keys × models)
    try {
        const r = await fetch('/api/groq', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages, temperature, maxTokens }),
        });
        if (r.ok) {
            const j: any = await r.json();
            if (j?.reply && String(j.reply).trim()) return String(j.reply).trim();
        }
    } catch { /* static hosting or offline → direct fallback */ }

    // 2) Groq direct browser keys fallback
    for (const key of directKeys()) {
        for (const model of GROQ_MODELS) {
            const res = await directGroq(key, model, messages, temperature, maxTokens);
            if (res.ok === true) return res.reply;
            const st = res.status;
            if (st === 401 || st === 403 || st === 429) break;
        }
    }

    // 3) NVIDIA NIM server route backup (qwen4-35b-a3b + nemotron-3.5-super)
    try {
        const r = await fetch('/api/nvidia', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages, temperature, maxTokens }),
        });
        if (r.ok) {
            const j: any = await r.json();
            if (j?.reply && String(j.reply).trim()) return String(j.reply).trim();
        }
    } catch { /* fallback below */ }

    // 4) NVIDIA direct browser fallback (if static hosting)
    for (const key of directNvidiaKeys()) {
        for (const mCfg of NVIDIA_MODELS) {
            const res = await directNvidia(key, mCfg, messages, temperature, maxTokens);
            if (res.ok === true) return res.reply;
            if (res.status === 401 || res.status === 403 || res.status === 429) break;
        }
    }
    throw new Error('all_ai_failed');
}

/* ---------------------------------------------------------------------
   Full reply pipeline: ask → clean → check → retry once if it looks
   confused/meta → parse group member.
   --------------------------------------------------------------------- */
export async function getWaReplies(
    c: WaContact,
    history: WaMsg[],
    opts?: { replyTo?: { who: string; text: string } },
): Promise<WaParsedReply[]> {
    const temperature = Math.min(1.0, Math.max(0.3, c.temperature));
    const lastUser = [...history].reverse().find(m => m.me);
    // Arabic persona still answers in English when Abu Saad writes in English.
    const lastText = lastUser?.text || '';
    const userWroteEnglish = /[a-zA-Z]/.test(lastText) && !/[\u0600-\u06FF]/.test(lastText);
    const leftNames = c.kind === 'group' ? getLeftModNames(history) : [];
    const mentioned = c.kind === 'group'
        ? (getWaMod(opts?.replyTo?.who) || (lastUser ? findMentionedMod(lastUser.text) : undefined))
        : undefined;
    const targetMod = mentioned && !leftNames.includes(mentioned.name) ? mentioned : undefined;
    const activeMods = c.kind === 'group' ? pickActiveGroupMods(history, targetMod, leftNames) : [];

    const base = buildWaMessages(c, history, { replyTo: opts?.replyTo, activeMods, targetMod });
    const isMeta = c.id === 'meta-ai';
    const allowAnyLang = isMeta || userWroteEnglish;
    const plainTurns: GroqMsg[] = history
        .filter(m => !m.system && m.text && m.text.trim())
        .slice(-12)
        .map(m => ({ role: m.me ? ('user' as const) : ('assistant' as const), content: m.text.trim() }));

    let cleaned = '';
    let parsed: WaParsedReply[] = [];
    let lastErr: unknown = null;
    for (let attempt = 0; attempt < 3; attempt++) {
        try {
            let messages: GroqMsg[];
            let maxTokens = isMeta ? 900 : c.kind === 'group' ? 700 : 500;
            if (attempt === 0) {
                messages = base;
            } else if (attempt === 1) {
                messages = [
                    {
                        role: 'system',
                        content: `${base[0].content}\n\nتنبيه مهم جداً: ردك السابق كان غير مناسب أو غير مفهوم. اقرأ آخر رسالة من أبو سعد${lastText ? ` («${lastText.slice(0, 160)}»)` : ''} ورد عليها الآن برد قصير وطبيعي ومباشر بنفس شخصيتك ولهجتك${userWroteEnglish ? ' وبالإنجليزية لأن رسالته بالإنجليزية' : ''}.`,
                    },
                    ...base.slice(1),
                ];
            } else {
                // last resort: simple direct prompt focused only on the latest message
                messages = [
                    {
                        role: 'system',
                        content: c.kind === 'group'
                            ? `أنت أعضاء قروب واتساب سعودي (${c.name})، وتردون على رسالة أبو سعد الأخيرة بردود قصيرة طبيعية بالعامية. اكتب من سطر إلى سطرين بصيغة «الاسم: الرسالة» فقط.`
                            : `أنت «${c.name}» صديق سعودي لأبو سعد. ${c.system.split('\n')[0]}\nرد على آخر رسالة من أبو سعد برد قصير طبيعي مباشر ${userWroteEnglish ? 'بالإنجليزية' : 'بالعامية السعودية'}. لا تذكر أنك ذكاء اصطناعي ولا تشرح القواعد ولا تقل «ما فهمت». أخرج نص الرسالة فقط.`,
                    },
                    ...plainTurns,
                ];
                maxTokens = 450;
            }
            const raw = await askGroq(messages, { temperature: attempt === 0 ? temperature : Math.max(0.45, temperature - 0.1), maxTokens });
            cleaned = cleanWaReply(raw, c);
            if (isBadWaReply(cleaned, allowAnyLang)) continue;
            if (c.kind === 'group') {
                const list = parseGroupReplies(cleaned, activeMods);
                if (!list.length) continue;
                parsed = list;
            } else {
                parsed = [{ text: cleaned }];
            }
            break;
        } catch (err) {
            lastErr = err;
        }
        if (attempt < 2) await new Promise(r => setTimeout(r, 350));
    }

    if (!parsed.length) {
        throw lastErr instanceof Error ? lastErr : new Error('bad_reply');
    }

    if (c.kind === 'group') {
        const list = parsed;
        // Guarantee leave event if user directly fought/kicked a specific mod and the model forgot [LEAVE:...]
        if (targetMod && lastUser && isFightOrKickMessage(lastUser.text)) {
            const alreadyLeft = list.some(x => x.system && x.eventKind === 'leave' && x.eventWho === targetMod.name);
            if (!alreadyLeft) {
                list.push({
                    system: true,
                    eventKind: 'leave',
                    eventWho: targetMod.name,
                    text: targetMod.gender === 'f' ? `غادرت ${targetMod.name} المجموعة` : `غادر ${targetMod.name} المجموعة`,
                });
            }
        }
        return list;
    }
    return parsed;
}

export async function getWaReply(c: WaContact, history: WaMsg[]): Promise<{ text: string; who?: string }> {
    const list = await getWaReplies(c, history);
    return list[0];
}

/* ---------------------------------------------------------------------
   Voice → text (Groq Whisper): /api/transcribe first, then direct keys.
   --------------------------------------------------------------------- */
export async function transcribeWa(audio: Blob, filename = 'voice.webm', opts?: { autoLang?: boolean }): Promise<string> {
    const prompt = opts?.autoLang
        ? 'السلام عليكم، هلا والله، وش الأخبار، أبشر، تمام.'
        : 'هلا والله، وش عندك، أبشر، امخبر، امزلاط.';

    const buildForm = (withModel?: string) => {
        const fd = new FormData();
        fd.append('file', audio, filename);
        fd.append('language', opts?.autoLang ? 'auto' : 'ar');
        fd.append('prompt', prompt);
        fd.append('temperature', '0');
        fd.append('response_format', 'json');
        if (withModel) fd.append('model', withModel);
        return fd;
    };

    // 1) server route: keys + whisper models failover
    try {
        const r = await fetch('/api/transcribe', { method: 'POST', body: buildForm() });
        if (r.ok) {
            const j: any = await r.json();
            const t = String(j?.text || '').trim();
            if (t) return t;
        }
    } catch { /* static hosting or offline → direct fallback */ }

    // 2) direct browser keys
    for (const key of directKeys()) {
        for (const model of ['whisper-large-v3-turbo', 'whisper-large-v3']) {
            try {
                const r = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${key}` },
                    body: buildForm(model),
                });
                if (r.status === 401 || r.status === 403 || r.status === 429) break;
                if (!r.ok) continue;
                const j: any = await r.json();
                const t = String(j?.text || '').trim();
                if (t) return t;
            } catch { /* try next */ }
        }
    }
    throw new Error('transcribe_failed');
}

/* ---------------------------------------------------------------------
   ChatGPT & Claude AI apps + Saudi Arabic speech helper
   --------------------------------------------------------------------- */
export async function askAssistantApp(opts: {
    variant: 'gpt' | 'claude';
    modelName: string;
    history: { role: 'user' | 'assistant'; content: string }[];
    liveVoice?: boolean;
}): Promise<string> {
    const isGpt = opts.variant === 'gpt';
    const persona = isGpt
        ? `أنت «ChatGPT» (${opts.modelName}) على جوال أبو سعد.
- شخصيتك: ذكي، سريع البديهة، عملي، وودود. تتكلم بلهجة سعودية بيضاء قريبة ومفهومة (أو بالإنجليزية إذا كلمك بالإنجليزية).
- أسلوبك: مباشر، تعطي الزبدة ونقاط واضحة ومرتبة وأفكار إبداعية بدون لف ودوران.`
        : `أنت «Claude» (${opts.modelName}) من Anthropic على جوال أبو سعد.
- شخصيتك: حكيم، هادئ، عميق التحليل، وأسلوبك راقٍ ودافئ ومختلف عن ChatGPT.
- أسلوبك: تهتم بالمعنى والعمق والصياغة الأنيقة، وتشرح الفكرة بهدوء ووضوح (بالعربية أو الإنجليزية حسب لغة المستخدم).`;

    const modeRule = opts.liveVoice
        ? `\n\nوضع المحادثة الصوتية المباشرة (Live Voice):
- أنت الآن تتكلم صوتياً مع أبو سعد لايف!
- رد بجملة واحدة قصيرة ومباشرة (أقل من 15 كلمة) بلهجة سعودية طبيعية وسلسة كأنك تتكلم معه وجهاً لوجه.
- ممنوع النجوم ** والعناوين والقوائم والرموز والأكواد في الرد الصوتي.`
        : `\n\nقواعد التنسيق:
- اكتب رداً مفيداً ومناسباً لشاشة الجوال، واستخدم التنسيق البسيط عند الحاجة.`;

    const messages: GroqMsg[] = [
        { role: 'system', content: persona + modeRule },
        ...opts.history.slice(-14).map(m => ({ role: m.role, content: m.content })),
    ];

    const raw = await askGroq(messages, {
        temperature: isGpt ? 0.75 : 0.65,
        maxTokens: opts.liveVoice ? 140 : 900,
    });
    return raw.replace(/ی/g, 'ي').replace(/ک/g, 'ك').replace(/چ/g, 'ج').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

const trCache: Record<string, string> = {};

export async function translateTextAI(text: string, fromName: string, toName: string): Promise<string> {
    const clean = text.trim();
    if (!clean) return '';
    const cacheKey = `${fromName}->${toName}:${clean}`;
    if (trCache[cacheKey]) return trCache[cacheKey];

    const out = await askGroq([
        {
            role: 'system',
            content: `You are a fast, accurate translator. Translate the user's text from ${fromName} to ${toName}. Output ONLY the translated text without quotes, explanations, or extra notes.`,
        },
        { role: 'user', content: clean },
    ], { temperature: 0.2, maxTokens: 400 });

    const finalOut = out.replace(/ی/g, 'ي').replace(/ک/g, 'ك').replace(/چ/g, 'ج').replace(/^["'«»“”]+|["'«»“”]+$/g, '').trim();
    if (finalOut) trCache[cacheKey] = finalOut;
    return finalOut;
}

export function speakSaudiText(
    rawText: string,
    variant: 'gpt' | 'claude',
    onEnd?: () => void,
): () => void {
    const clean = rawText
        .replace(/```[\s\S]*?```/g, ' كود برمجي ')
        .replace(/[*`#_~>]/g, '')
        .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
        .trim()
        .slice(0, 650);

    if (!clean) {
        onEnd?.();
        return () => {};
    }

    let stopped = false;
    let audioEl: HTMLAudioElement | null = null;
    let blobUrl: string | null = null;
    const ctrl = new AbortController();

    const cleanup = () => {
        if (audioEl) {
            try { audioEl.pause(); audioEl.src = ''; } catch { /* ignore */ }
            audioEl = null;
        }
        if (blobUrl) {
            try { URL.revokeObjectURL(blobUrl); } catch { /* ignore */ }
            blobUrl = null;
        }
    };

    (async () => {
        for (let attempt = 0; attempt < 2; attempt++) {
            if (stopped) return;
            try {
                const res = await fetch('/api/tts', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: clean, variant }),
                    signal: ctrl.signal,
                });
                if (stopped) return;
                if (!res.ok) throw new Error('tts_http_' + res.status);
                const blob = await res.blob();
                if (stopped || blob.size < 200) throw new Error('tts_empty');
                blobUrl = URL.createObjectURL(blob);
                audioEl = new Audio(blobUrl);
                audioEl.onended = () => { cleanup(); if (!stopped) onEnd?.(); };
                audioEl.onerror = () => { cleanup(); if (!stopped) onEnd?.(); };
                await audioEl.play();
                return;
            } catch {
                cleanup();
                if (attempt === 1 && !stopped) onEnd?.();
            }
        }
    })();

    return () => {
        stopped = true;
        ctrl.abort();
        cleanup();
    };
}

/* ---------------------------------------------------------------------
   Incoming live WhatsApp push notifications + sound + deep-link helper
   --------------------------------------------------------------------- */
export type WaPushItem = {
    chatId: string;
    title: string;
    avatar: string;
    text: string;
    who?: string;
};

const WA_PUSH_POOL: Record<string, { text: string; who?: string }[]> = {
    ezz: [
        { text: 'فاضي شوي؟ موضوع الشغل جاهز.' },
        { text: 'لا تتأخر، الاجتماع بعد نص ساعة.' },
        { text: 'أرسلت لك التفاصيل، شيك عليها وعلمني.' },
        { text: 'خلصت اللي اتفقنا عليه؟' },
        { text: 'إيه، وش صار على الموضوع اللي كلمتك عنه؟' },
        { text: 'تمام، لا تنسى موعد بكرة الصباح.' },
        { text: 'اتصلت عليك وما رديت، إذا فضيت دق علي.' },
        { text: 'أبيك في موضوع مهم، تعال خاص لا هنت.' },
        { text: 'لا تعيد حركة أمس، الشغل ما يمشي كذا.' },
        { text: 'جهز الملف وأرسله قبل الساعة ٥.' },
        { text: 'أبو سعد، وينك؟ ننتظرك.' },
        { text: 'ما عندي مانع، بس علمني قبلها بوقت.' },
        { text: 'الموضوع ذا انتهى، ركز في الجاي.' },
        { text: 'تمام، أول ما تخلص علمني فوراً.' },
    ],
    mosab: [
        { text: 'هههههههههههه ياخي عندي نكتة بتفجر مخك!' },
        { text: 'يلا تعال العب معنا، فايزين فايزين 😂' },
        { text: 'أبشر بس أخلص الجيم وأجيك طيران!' },
        { text: 'وش فيكم ساكتين؟ عندي سالفة تضحك 😂' },
        { text: 'اسمع اسمع: فيه واحد دخل محل... هههههههههههه 😂' },
        { text: 'ياخي تخيل لو نقوم الحين نلعب تحدي؟ والله لأجلدك!' },
        { text: 'أبو سعد لا تشيل هم، عليّ أنا السالفة ذي.' },
        { text: 'هههههههههههههههههههه توني تذكرت موقف يموت ضحك!' },
        { text: 'وينك يا رجال؟ السكواد ناقصك!' },
        { text: 'عندي نكتة جديدة، بس أوعدني ما تسكت بعدها 😂' },
        { text: 'شغّل البلايستيشن، اليوم سهرة للصبح!' },
        { text: 'ياخي أنت أسطورة، بس نكتتي أقوى هههههههه!' },
        { text: 'أبشر بعزك، متى ما بغيتني تلقاني جاهز.' },
        { text: 'هههههههههههه خلاص بطني عورني من الضحك!' },
    ],
    jazn: [
        { text: 'ماهو امخبر يا ولد؟ افتح امبث الحين!' },
        { text: 'يا رجال في ذمتي ما سويت شي هههههه!' },
        { text: 'امزلاط ذا فضحنا قدام امعيال 😂' },
        { text: 'أنا أشهد لك لو ما شفت اموضوع، تعال بسرعة!' },
        { text: 'يا عيال امبث ولّع، وينكم عن امسوالف؟!' },
        { text: 'والله لو يحلفون، في ذمتي إنك بريء يا أبو سعد هههههه!' },
        { text: 'ماهو ذا امكلام؟ خلّوا امرجال وأنا أرقّع اموضوع 😂' },
        { text: 'امعيال كلهم في امبث ينتظرون امقروش هههههه!' },
        { text: 'اسمع امخبر امجديد، سالفة ما تدخل امعقل!' },
        { text: 'لا لا لا، أنا شاهد! حطها في ذمتي وادخل املعب!' },
        { text: 'يا ولد امجوال انفجر من امضحك، الحق علينا!' },
        { text: 'أما والله، امبث بدونك ناقص يا رجال هههههه!' },
        { text: 'امزلاط يقول إنك بتسحب علينا، قول له امخبر الصدق!' },
        { text: 'تعال املعب يا ولد، جاهزين نطقطق على امجميع هههههه!' },
    ],
    workers: [
        { who: 'نورمال', text: 'متى تعتزل يا أبو سعد؟ تعبنا من جدولك 😂' },
        { who: 'نورمال', text: 'يا جماعة الرواتب متى تنزل؟ الرئيس يسأل!' },
        { who: 'فطامي', text: 'أبو سعد فيه بث اليوم ولا سحبة كالعادة؟' },
        { who: 'فطامي', text: 'تأخرت نص ساعة، لا عاد تسوي جدول بالله 😂' },
        { who: 'وجدان', text: 'وش عندكم مرسلين 100 رسالة من الصبح؟! خلونا ننام' },
        { who: 'وجدان', text: 'لكم سنة ساكتين وفجأة إشعارات، وش صاير؟!' },
        { who: 'عبدالله العتيبي', text: 'إذا فيه فلوس أنا أول واحد حاضر 💸' },
        { who: 'عبدالله العتيبي', text: 'أبو سعد والله إنك أسطورة... بس كم الجائزة اليوم؟ 😂' },
        { who: 'أحمدو', text: 'مساء الخير، بس حبيت أذكرك تقفل البث بدري اليوم.' },
        { who: 'أحمدو', text: 'جرب لعبة رعب اليوم، بس عموماً متى ناوي تعتزل؟' },
        { who: 'مريم', text: 'تأخرت على البث كالعادة، ننتظر التبرير.' },
        { who: 'شدو', text: 'أبو سعد لو تقفل البث اليوم نسوي لك حفلة في القروب 😂' },
        { who: 'شانزل', text: 'دخلت أشوف إذا اعتزلت ولا لسه صامل 😂' },
        { who: 'روابي', text: 'حياك الله أبو سعد، بس بالله لا تطول البث اليوم 🤍' },
        { who: 'يزيد', text: 'باختصار: بتفتح ولا ننام؟' },
        { who: 'شهد', text: 'يا ليل الإزعاج، كل هذا عشان بث ساعتين؟' },
        { who: 'محمد 505', text: 'يلا يا عيال، اللي يجاوب له 500 من أبو سعد (من كيسي) 😂' },
        { who: 'جنى', text: 'تقول بث هادئ وآخر شي تنام على المايك 😂' },
        { who: 'محمد HSG', text: 'عدّلت لك الموقع، بس وين حق التعب يا أبو سعد؟ 💸' },
        { who: 'عواش', text: 'والله اشتقنا للبثوث... أمزح متى الاعتزال؟ 😂' },
        { who: 'سيبداي', text: 'لسه ما اعتزلت؟ تمام بكمل نوم.' },
        { who: 'ريناد', text: 'وش هالفوضى؟ قفلوا القروب خلصنا.' },
        { who: 'علي', text: 'ميسي جاب هاتريك وأنت للحين ما فتحت البث!' },
    ],
};

export function playWaNotifSound() {
    try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        const ctx = new AC();
        const now = ctx.currentTime;
        const playTone = (freq: number, start: number, dur: number, vol: number) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.0001, start);
            gain.gain.exponentialRampToValueAtTime(vol, start + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + dur + 0.02);
        };
        // Classic crisp two-note WhatsApp-like chime
        playTone(880, now, 0.14, 0.11);
        playTone(1174.66, now + 0.11, 0.22, 0.13);
        window.setTimeout(() => { try { void ctx.close(); } catch { /* ignore */ } }, 600);
    } catch { /* ignore autoplay restrictions */ }
}

let _lastPushKey = '';
let _pendingWaChatId: string | null = null;

export function setPendingWaChat(chatId: string | null) {
    _pendingWaChatId = chatId;
}

export function consumePendingWaChat(): string | null {
    const id = _pendingWaChatId;
    _pendingWaChatId = null;
    return id;
}

export function generateIncomingWaPush(excludeChatId?: string | null): WaPushItem | null {
    const candidates = WA_CONTACTS.filter(c => c.id !== excludeChatId);
    if (!candidates.length) return null;
    const contact = candidates[Math.floor(Math.random() * candidates.length)];
    const pool = WA_PUSH_POOL[contact.id] || [];
    if (!pool.length) return null;

    const prev = loadWaMsgs(contact);
    const leftSet = contact.kind === 'group' ? new Set(getLeftModNames(prev)) : new Set<string>();
    const filteredPool = contact.kind === 'group'
        ? pool.filter(p => !p.who || !leftSet.has(p.who))
        : pool;
    const activePool = filteredPool.length ? filteredPool : pool;

    let pick = activePool[Math.floor(Math.random() * activePool.length)];
    const key = `${contact.id}:${pick.text}`;
    if (activePool.length > 1 && key === _lastPushKey) {
        pick = activePool[(activePool.indexOf(pick) + 1) % activePool.length];
    }
    _lastPushKey = `${contact.id}:${pick.text}`;

    const msg: WaMsg = {
        id: newWaMsg(),
        text: pick.text,
        who: pick.who,
        time: waClock(),
        lt: nowListTime(),
    };
    saveWaMsgs(contact.id, [...prev, msg]);

    const mod = pick.who ? getWaMod(pick.who) : undefined;
    const item: WaPushItem = {
        chatId: contact.id,
        title: contact.kind === 'group' && pick.who ? `${contact.name} · ${pick.who}` : contact.name,
        avatar: mod?.avatar || contact.avatar,
        text: pick.text,
        who: pick.who,
    };
    try {
        window.dispatchEvent(new CustomEvent('iabs-wa-push', { detail: { chatId: contact.id, msg } }));
    } catch { /* ignore */ }
    return item;
}
