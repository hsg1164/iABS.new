/* =====================================================================
   Level One & POWR — القائمة الرسمية (49 شخصاً) بالترقيم والأسماء واليوزرات كما هي
   + بيانات X العامة الحقيقية (المتابعون، النبذة، تاريخ الانضمام، الأفاتار) — Dec 2026
   ===================================================================== */
import { fmtN } from './p2-real';

export type Person = { rank: number; name: string; handle: string; clan: string; role: string; bio: string; followers?: number; following?: number; posts?: number; verified?: boolean; joined?: string; avatar?: string; xBio?: string };

const P = (rank: number, name: string, handle: string, clan: string, role: string, extra: Partial<Person> = {}): Person => ({
    rank, name, handle, clan, role, bio: `${clan} · ${role}`, ...extra,
});

export const PEOPLE: Person[] = [
    P(1, 'LVL1 xPrO', '@xxpro77', 'Level One', 'شريك Kick ومنشئ محتوى/بثوث', {"avatar":"abu-saad/avatars/x-xxpro77.jpg","followers":21555,"following":273,"posts":2740,"joined":"2012-07-09T17:07:57.000Z","xBio":"تجدني مابين بث او تويتر hala_madrid @KickStreaming Partner @9016"}),
    P(2, 'LVL1 AboMishal.', '@t2iid', 'Level One', 'شريك Kick ضمن الفريق', {"avatar":"abu-saad/avatars/x-t2iid.jpg","followers":27175,"following":431,"posts":2208,"joined":"2017-07-30T18:19:31.000Z","xBio":"ME 👷🏼‍♂️| @Kick : Partner | @level_One | For Business : 4n2waf@gmail.com"}),
    P(3, 'LVL1 ابو ملك', '@iMLKq1', 'Level One', 'صانع محتوى (عبدالملك القحطاني)', {"avatar":"abu-saad/avatars/x-iMLKq1.jpg","followers":12804,"following":512,"posts":7733,"joined":"2014-08-03T00:58:44.000Z","xBio":"Content Creator For @level_One Abdulmalik Alqahtani . For business inquiries +966533550937"}),
    P(4, 'LVL1 KBK', '@Binn_karama', 'Level One', 'شريك Twitch وKick وصانع محتوى يوتيوب', {"avatar":"abu-saad/avatars/x-Binn_karama.jpg","followers":20785,"following":254,"posts":1001,"joined":"2020-11-10T19:21:07.000Z","xBio":"@TWITCH + @KICK Partner | Youtube : https://t.co/vAEhiC1aDV | kick : https://t.co/1XGUqZwjHp | https://t.co/HRZsoNcFXH"}),
    P(5, 'oTnxx', '@oTnxx_', 'Level One', 'ستريمر ويوتيوبر', {}),
    P(6, 'POWR AbuSwe7l', '@ASwe7l', 'POWR', 'ستريمر وصانع محتوى لـ POWR Esports', {"avatar":"abu-saad/avatars/x-ASwe7l.jpg","followers":287703,"following":495,"posts":6004,"joined":"2020-05-29T02:54:37.000Z","xBio":"Streamer - Content Creator for @POWReSports- Abuswe7l@powr.sa"}),
    P(7, 'LVL1 FAISAL', '@xiuui_', 'Level One', 'ستريمر وصانع محتوى', {"avatar":"abu-saad/avatars/x-xiuui_.jpg","followers":1342,"following":127,"posts":156,"joined":"2025-07-20T22:21:23.000Z","xBio":"Streamer and Content Creator for : @level_one"}),
    P(8, 'LVL1 Harib', '@7BH_0', 'Level One', 'ستريمر وشريك Kick', {"avatar":"abu-saad/avatars/x-7BH_0.jpg","followers":3352,"following":160,"posts":900,"joined":"2020-02-06T20:54:34.000Z","xBio":"partner : @kickstreaming streamer : @level_one"}),
    P(9, 'LVL1 Mishal', '@Cerveeee', 'Level One', 'ستريمر على Kick', {"avatar":"abu-saad/avatars/x-Cerveeee.jpg","followers":4473,"following":135,"posts":210,"joined":"2023-12-20T13:10:57.000Z","xBio":"Streamer For| @Level_one @KickStreaming Partner"}),
    P(10, 'Nerf', '@i7tw_', 'Level One', 'حساب مرتبط بالفريق', {"avatar":"abu-saad/avatars/x-i7tw_.jpg","followers":7413,"following":166,"posts":557,"joined":"2022-07-15T22:43:02.000Z","xBio":"@level_one"}),
    P(11, 'POWR SHoNgxBoNg', '@SHoNgxBoNgYT', 'POWR', 'يوتيوبر وستريمر بارز وحائز على جوائز ضمن POWR Esports', {"avatar":"abu-saad/avatars/x-SHoNgxBoNgYT.jpg","followers":1526796,"following":684,"posts":6483,"joined":"2016-11-05T14:53:04.000Z","xBio":"Youtuber +20M | Best Streamer Award 2021 & 2022 & 2023 🥇 | Best Content Creator Award 2022 🇸🇦 | Joy Awards 2024 & 2025🏆 | @POWReSports ❤️| ads : SXB@powr.sa"}),
    P(12, 'LVL1 Saad', '@_LS3D', 'Level One', 'شريك Kick وستريمر يومي', {}),
    P(13, 'LVL1 21F3', '@_21F3', 'Level One', 'صانع محتوى (خالد الزدجالي)', {}),
    P(14, 'QASSIM', '@vqassim', 'غير مذكور في البايو', 'حساب مختصر بدون انتماء واضح لكلان', {"avatar":"abu-saad/avatars/x-vqassim.jpg","followers":3797,"following":149,"posts":197,"joined":"2019-08-01T18:33:10.000Z","xBio":"BH"}),
    P(15, 'Abdulrhman', '@01AH_', 'غير مذكور في البايو', 'بن منصور، شريك Kick', {"avatar":"abu-saad/avatars/x-01AH_.jpg","followers":17911,"following":122,"posts":835,"joined":"2021-10-27T05:27:24.000Z","xBio":"Bin Mansour. @KickStreaming Partner : https://t.co/dkJiJgaj9J"}),
    P(16, 'LVL1 MoJx', '@iM0Jx', 'Level One', 'عضو/حساب ضمن الفريق', {"avatar":"abu-saad/avatars/x-iM0Jx.jpg","followers":3221,"following":76,"posts":170,"joined":"2022-03-14T07:44:47.000Z"}),
    P(17, 'AS.77', '@As__77__', 'غير مذكور في البايو', 'بدون نبذة أو كلان واضح', {"avatar":"abu-saad/avatars/x-As__77__.jpg","followers":607,"following":41,"posts":14,"joined":"2014-09-27T20:54:52.000Z"}),
    P(18, 'Flamz', '@11Flamzo', 'Level One', 'ذاكر منشن الفريق في البايو', {"avatar":"abu-saad/avatars/x-11Flamzo.jpg","followers":1673,"following":102,"posts":51,"joined":"2012-11-13T12:56:04.000Z","xBio":"@level_one يامقلب القلوب ثبت قلبي على دينك"}),
    P(19, 'LVL1 MADARA', '@vMADARA9', 'Level One', 'ستريمر وصانع محتوى وشريك Kick', {"avatar":"abu-saad/avatars/x-vMADARA9.jpg","followers":10706,"following":165,"posts":203,"joined":"2018-11-01T12:29:14.000Z","xBio":"Stremer and Content Creator For @Level_one @Kick Partner"}),
    P(20, 'Jas_07', '@JAS_0700', 'غير مذكور في البايو', 'بدون نبذة أو كلان واضح', {"avatar":"abu-saad/avatars/x-JAS_0700.jpg","followers":2570,"following":66,"posts":212,"joined":"2023-01-04T02:12:23.000Z"}),
    P(21, 'LVL1 Loka', '@LOoka_09', 'Level One / TRG', 'مالك TRG FiveM ومرتبط بـ Level One', {"avatar":"abu-saad/avatars/x-LOoka_09.jpg","followers":8373,"following":81,"posts":324,"joined":"2023-07-16T15:39:45.000Z","xBio":"Owner @TRG_FiveM | @Level_one"}),
    P(22, 'oFLaG', '@oFLaGx', 'Level One', 'ستريمر وصانع محتوى على Kick', {"avatar":"abu-saad/avatars/x-oFLaGx.jpg","followers":30475,"following":251,"posts":964,"joined":"2024-04-14T20:40:04.000Z","xBio":"Streamer and Content Creator for :@level_one TheGoat of @kick https://t.co/eblgjg8bPf For Business inquiries: oflag@levelonesa.com"}),
    P(23, 'Fawaz', '@iiF4WAZ', 'Level One', 'ستريمر وصانع محتوى وشريك Kick', {"avatar":"abu-saad/avatars/x-iiF4WAZ.jpg","followers":15783,"following":97,"posts":338,"joined":"2023-07-14T15:02:52.000Z","xBio":"Streamer and Content Creator for :@level_one @Kick Partner | Fawaz"}),
    P(24, 'brof', '@N4wav_', 'Level One', 'ستريمر وصانع محتوى وشريك Kick', {"avatar":"abu-saad/avatars/x-N4wav_.jpg","followers":21479,"following":280,"posts":24584,"joined":"2013-06-21T19:29:54.000Z","xBio":"Streamer & Content Creator : @level_one Partner @Kick For business inquiries : brof@levelonesa.com 🩵"}),
    P(25, 'بث برق', '@brg2022x', 'غير مذكور في البايو', 'صانع محتوى/قناة يوتيوب', {"avatar":"abu-saad/avatars/x-brg2022x.jpg","followers":30417,"following":260,"posts":6644,"joined":"2022-02-25T19:17:41.000Z","xBio":"https://t.co/vCgTRbiCyh"}),
    P(26, 'LVL1 D7MX', '@vD7MX', 'Level One', 'عبدالرحمن، ضمن الفريق', {"avatar":"abu-saad/avatars/x-vD7MX.jpg","followers":36758,"following":416,"posts":2680,"joined":"2021-04-02T08:06:03.000Z","xBio":"Abdulrahman. @Level_One ."}),
    P(27, 'Ab2dy', '@xAb2dy', 'Level One', 'ستريمر وصانع محتوى وشريك Kick', {"avatar":"abu-saad/avatars/x-xAb2dy.jpg","followers":28878,"following":189,"posts":1103,"joined":"2023-07-03T21:59:16.000Z","xBio":"Streamer & Content Creator For @level_one Kick Partner | Ab2dy"}),
    P(28, 'محمد القحطاني | ABS', '@iABSq', 'Level One / MT', 'صانع محتوى في Level One ومدير صناع محتوى في MT FiveM', {"avatar":"abu-saad/avatars/x-iABSq.jpg","followers":79028,"following":638,"posts":12283,"joined":"2020-01-26T15:48:05.000Z","xBio":"Content Creator @Level_One Content Creator Manager @MT_Fivem Business inquire : ABS@Levelonesa.com"}),
    P(29, 'Welly', '@iWelly_20', 'MT / Kick', 'شريك Kick ومدير طاقم في MT FiveM', {"avatar":"abu-saad/avatars/x-iWelly_20.jpg","followers":42864,"following":286,"posts":1858,"joined":"2021-10-29T21:03:59.000Z","xBio":"@kickstreaming partner |@MT_Fivem Staff Manager ( Strategy Team )"}),
    P(30, 'Firas', '@vFiras3', 'Level One', 'أبوفهدة، ستريمر وصانع محتوى وشريك Kick', {"avatar":"abu-saad/avatars/x-vFiras3.jpg","followers":55368,"following":220,"posts":825,"joined":"2020-07-13T20:16:43.000Z","xBio":"ابوفهده Kick Partner | Firas @level_One Streamer And Content Creator"}),
    P(31, 'FIGHTER', '@1FIGHTER', 'Level One', 'عبدالله، ستريمر وشريك Kick', {}),
    P(32, 'LVL1 Musab', '@Muvxn_', 'Level One', 'مصعب، ستريمر وصانع محتوى وشريك Kick', {"avatar":"abu-saad/avatars/x-Muvxn_.jpg","followers":40332,"following":451,"posts":2437,"joined":"2014-04-20T13:19:19.000Z","xBio":"Musab | Streamer & Content Creator For @level_one | Partner @KickStreaming For business inquiries : muvxn889@gmail.com"}),
    P(33, 'Ali Al-Hashemi', '@xlxwi', 'Level One', 'ستريمر وصانع محتوى', {"avatar":"abu-saad/avatars/x-xlxwi.jpg","followers":77448,"following":282,"posts":1530,"joined":"2020-07-27T05:35:17.000Z","xBio":"Streamer and Content Creator @Level_One For Business inquiries: xlxwibsn@gmail.com"}),
    P(34, 'Ali', '@999arrr', 'غير مذكور في البايو', 'حساب بث على Kick', {"avatar":"abu-saad/avatars/x-999arrr.jpg","followers":5268,"following":112,"posts":364,"joined":"2022-07-02T12:26:39.000Z","xBio":"لا إلهَ إلاَّ اللَّه وحْدهُ لاَ شَرِيكَ لهُ، لَهُ المُلْكُ، ولَهُ الحمْدُ، وَهُو عَلَى كُلِّ شَيءٍ قَدِيرٌ https://t.co/0kVqvbgNZt"}),
    P(35, 'LVL1 S6MITO', '@s6mito', 'Level One', 'سطام العتيبي، ستريمر وصانع محتوى وشريك Kick', {"avatar":"abu-saad/avatars/x-s6mito.jpg","followers":40471,"following":136,"posts":1678,"joined":"2022-10-24T16:54:05.000Z","xBio":"Streamer and Content Creator for : @level_one Sattam Al-Otaibi ... @Kickstreaming Partner"}),
    P(36, 'LVL1 RpWy', '@_RpWy', 'Level One', 'صانع محتوى وستريمر وشريك Kick', {}),
    P(37, 'LVL1 O.G', '@its_1OG', 'Level One', 'ستريمر وصانع محتوى وشريك Kick', {}),
    P(38, 'LVL1 FAHAD', '@iiFHD89', 'Level One', 'ستريمر ويوتيوبر وصانع محتوى', {}),
    P(39, 'عبدالعزيز الشويعر | Azzz', '@uar', 'Level One / POWR سابقاً', 'الرئيس التنفيذي لـ Level One وشريك Kick (رئيس سابق لـ 1RG Esports)', {"avatar":"abu-saad/avatars/x-uar.jpg","followers":66806,"following":625,"posts":18616,"joined":"2008-04-30T04:17:31.000Z","xBio":"Abdulaziz, Interested in E-Sports, @Level_One CEO, @MT_FiveM Strategy Team, @KickArabic Partner, @1RGeSports Former CEO @TecshSA @GGpodc Az@levelonesa.com"}),
    P(40, 'LVL1 متعب', '@xMT3Bz', 'Level One', 'ستريمر وشريك Kick', {"avatar":"abu-saad/avatars/x-xMT3Bz.jpg","followers":33605,"following":227,"posts":1619,"joined":"2021-11-28T10:34:20.000Z","xBio":"Streamer for :@level_one @kick : Partner"}),
    P(41, 'oKhaLeDx', '@khaledAlayedh', 'Level One', 'صانع محتوى على Kick ويوتيوب', {"avatar":"abu-saad/avatars/x-khaledAlayedh.jpg","followers":77091,"following":553,"posts":9370,"joined":"2012-05-12T04:37:54.000Z","xBio":"Content creator for @level_one kick: https://t.co/wz6MfrDLBp Youtube: https://t.co/R9Pae1yFOu"}),
    P(42, 'Szlw', '@Szlw3', 'Level One', 'ستريمر وشريك Kick', {"avatar":"abu-saad/avatars/x-Szlw3.jpg","followers":12242,"following":284,"posts":1301,"joined":"2019-05-03T12:01:20.000Z","xBio":"Streamer for : @level_one Partner @KickStreaming https://t.co/OeD04z21Fg"}),
    P(43, 'Abdullah', '@tmnaa16', 'Level One', 'ستريمر ضمن الفريق', {"avatar":"abu-saad/avatars/x-tmnaa16.jpg","followers":79206,"following":852,"posts":4512,"joined":"2021-10-21T14:23:48.000Z","xBio":"Streamer for @Level_one Business :tmnaaads@gmail.com"}),
    P(44, 'LVL1 XTROET', '@xtroet', 'Level One', 'صانع محتوى', {"avatar":"abu-saad/avatars/x-xtroet.jpg","followers":35781,"following":181,"posts":1365,"joined":"2020-01-04T17:51:45.000Z","xBio":"Content Creator @Level_One inquire : +966533550937"}),
    P(45, 'POWR JASER', '@POWR_JASER', 'POWR', 'مؤسس ومالك POWR Esports', {"avatar":"abu-saad/avatars/x-POWR_JASER.jpg","followers":217892,"following":933,"posts":9440,"joined":"2015-04-09T06:15:32.000Z","xBio":"Direction defines destiny, Founder & Owner @POWReSports ♥️ | 2010–∞ @MT_FIVEM 🧡 #WeArePOWR"}),
    P(46, 'LVL1 3eely', '@3eely_', 'Level One', 'عضو/حساب ضمن الفريق', {"avatar":"abu-saad/avatars/x-3eely_.jpg","followers":5218,"following":149,"posts":505,"joined":"2020-04-07T06:38:30.000Z","xBio":"@level_one"}),
    P(47, 'LVL1 xEiD', '@2ennd', 'Level One', 'صانع محتوى وبثوث طويلة على Kick', {"avatar":"abu-saad/avatars/x-2ennd.jpg","followers":76318,"following":553,"posts":6661,"joined":"2019-06-30T19:12:12.000Z","xBio":"🎥 صانع محتوى للفريق الافضل : @level_one وملك البثوث الطويلة على منصة @kick للتواصل والاعلانات : +966533550937"}),
    P(48, 'LVL1 Majah92', '@itsmajah92', 'Level One', 'صانع محتوى', {}),
    P(49, 'POWR EAGLE', '@iEagleee', 'POWR', 'مدير لـ SHoNgxBoNg وPOWR Esports وشريك Kick', {"avatar":"abu-saad/avatars/x-iEagleee.jpg","followers":174801,"following":465,"posts":7274,"joined":"2014-04-22T16:10:06.000Z","xBio":"Manager for @SHoNgxBoNgYT @POWReSports ❤️| Partner @KickStreaming | Business : Eagle@powr.sa"}),
];

/* الأفاتارات الحقيقية المتوفرة (من X) — مفتاحها اليوزر بحروف صغيرة */
const AV_MAP: Record<string, string> = {
    'shongxbongyt': 'abu-saad/avatars/x-SHoNgxBoNgYT.jpg',
    'aswe7l': 'abu-saad/avatars/x-ASwe7l.jpg',
    '_ls3d': 'abu-saad/avatars/x-_lS3D.jpg',
    't2iid': 'abu-saad/avatars/x-t2iid.jpg',
    'xxpro77': 'abu-saad/avatars/x-xxpro77.jpg',
    'binn_karama': 'abu-saad/avatars/x-Binn_karama.jpg',
    '01ah_': 'abu-saad/avatars/x-01AH_.jpg',
    'otnxx_': 'abu-saad/avatars/x-oTnxx_.jpg',
    'imlkq1': 'abu-saad/avatars/x-iMLKq1.jpg',
    'i7tw_': 'abu-saad/avatars/x-i7tw_.jpg',
    'cerveeee': 'abu-saad/avatars/x-Cerveeee.jpg',
    'vqassim': 'abu-saad/avatars/x-vqassim.jpg',
    '7bh_0': 'abu-saad/avatars/x-7BH_0.jpg',
    'im0jx': 'abu-saad/avatars/x-iM0Jx.jpg',
    '_21f3': 'abu-saad/avatars/x-_21F3.jpg',
    'xiuui_': 'abu-saad/avatars/x-xiuui_.jpg',
    'iabsq': 'abu-saad/avatars/x-iABSq.jpg',
    'as__77__': 'abu-saad/avatars/x-As__77__.jpg',
    '11flamzo': 'abu-saad/avatars/x-11Flamzo.jpg',
    'vmadara9': 'abu-saad/avatars/x-vMADARA9.jpg',
    'jas_0700': 'abu-saad/avatars/x-JAS_0700.jpg',
    'looka_09': 'abu-saad/avatars/x-LOoka_09.jpg',
    'oflagx': 'abu-saad/avatars/x-oFLaGx.jpg',
    'iif4waz': 'abu-saad/avatars/x-iiF4WAZ.jpg',
    'n4wav_': 'abu-saad/avatars/x-N4wav_.jpg',
    'brg2022x': 'abu-saad/avatars/x-brg2022x.jpg',
    'vd7mx': 'abu-saad/avatars/x-vD7MX.jpg',
    'xab2dy': 'abu-saad/avatars/x-xAb2dy.jpg',
    'iwelly_20': 'abu-saad/avatars/x-iWelly_20.jpg',
    'vfiras3': 'abu-saad/avatars/x-vFiras3.jpg',
    'muvxn_': 'abu-saad/avatars/x-Muvxn_.jpg',
    'xlxwi': 'abu-saad/avatars/x-xlxwi.jpg',
    '999arrr': 'abu-saad/avatars/x-999arrr.jpg',
    's6mito': 'abu-saad/avatars/x-s6mito.jpg',
    'uar': 'abu-saad/avatars/x-uar.jpg',
    'xmt3bz': 'abu-saad/avatars/x-xMT3Bz.jpg',
    'khaledalayedh': 'abu-saad/avatars/x-khaledAlayedh.jpg',
    'szlw3': 'abu-saad/avatars/x-Szlw3.jpg',
    'tmnaa16': 'abu-saad/avatars/x-tmnaa16.jpg',
    'xtroet': 'abu-saad/avatars/x-xtroet.jpg',
    'powr_jaser': 'abu-saad/avatars/x-POWR_JASER.jpg',
    '3eely_': 'abu-saad/avatars/x-3eely_.jpg',
    '2ennd': 'abu-saad/avatars/x-2ennd.jpg',
    'ieagleee': 'abu-saad/avatars/x-iEagleee.jpg',
    'iabs': 'abu-saad/avatars/x-iabs.jpg',
};
export const personAvatar = (handle: string) => AV_MAP[handle.replace(/^@/, '').toLowerCase()] || '';
export const personColors = (p: Person): [string, string] => p.clan.startsWith('POWR') ? ['#f97316', '#7c2d12'] : p.clan.startsWith('Level One') ? ['#8b5cf6', '#3b1d77'] : ['#0ea5e9', '#0c4a6e'];
export const personHandle = (p: Person) => p.handle.replace(/^@/, '');
export const findPerson = (handle: string) => PEOPLE.find(p => personHandle(p).toLowerCase() === handle.replace(/^@/, '').toLowerCase());
export const clanOf = (p: Person) => p.clan.startsWith('POWR') ? 'POWR' : p.clan.startsWith('Level One') ? 'Level One' : 'أخرى';
export const peopleHandle = (h: string) => '@' + h.replace(/^@/, '');
export const fmtP = fmtN;
