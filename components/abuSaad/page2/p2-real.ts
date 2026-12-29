/* =====================================================================
   Real public profile data for iABS (fetched via Monid API, Dec 2026)
   Sources: TikTok @iabsq, X @iABSq, YouTube @ABS11, Instagram @absq
   ===================================================================== */
export type XProfile = { handle: string; name: string; bio: string; followers: number; following: number; posts: number; verified: boolean; joined: string; avatar: string; url: string };
export type TTVideo = { id: string; url: string; text: string; likes: number; views: number; comments: number; shares: number; dur: number; posted: string; thumb: string };
export type YTVideo = { id: string; url: string; title: string; views: number; likes: number; dur: number; posted: string; thumb: string };
export type IGPost = { id: string; url: string; text: string; mediaType: string; likes: number; comments: number; views: number | null; posted: string; thumb: string };

export const fmtK = (n: number) => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K' : String(n);
export const fmtN = (n: number) => n.toLocaleString('en-US');
export const durFmt = (s: number) => { const m = Math.floor(s / 60), r = Math.floor(s % 60); return s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor((s % 3600) / 60)).padStart(2, '0') + ':' + String(r).padStart(2, '0') : m + ':' + String(r).padStart(2, '0'); };
export const timeAgo = (iso: string) => {
    if (!iso) return '';
    const d = (Date.now() - new Date(iso).getTime()) / 86400000;
    if (d < 1) return 'اليوم';
    if (d < 2) return 'أمس';
    if (d < 30) return `قبل ${Math.floor(d)} يوم`;
    if (d < 365) return `قبل ${Math.floor(d / 30)} شهر`;
    return `قبل ${Math.floor(d / 365)} سنة`;
};

export const X_ME: XProfile = {
    "handle": "iABSq",
    "name": "ABS | محمد القحطاني",
    "bio": "Content Creator @Level_One\nContent Creator Manager @MT_Fivem\nBusiness inquire : ABS@Levelonesa.com",
    "followers": 79027,
    "following": 638,
    "posts": 12283,
    "verified": true,
    "joined": "2020-01-26T15:48:05.000Z",
    "avatar": "abu-saad/avatars/x-iabs.jpg",
    "url": "https://x.com/iABSq"
};
export const LEVEL_ONE: XProfile[] = [
    {
        "handle": "SHoNgxBoNgYT",
        "name": "POWR SHoNgxBoNg",
        "bio": "Youtuber +20M | Best Streamer Award 2021 & 2022 & 2023 🥇 | Best Content Creator Award 2022 🇸🇦 | Joy Awards 2024 & 2025🏆 | @POWReSports ❤️| ads : SXB@powr.sa",
        "followers": 1526792,
        "following": 684,
        "posts": 6483,
        "verified": true,
        "joined": "2016-11-05T14:53:04.000Z",
        "avatar": "abu-saad/avatars/x-SHoNgxBoNgYT.jpg",
        "url": "https://x.com/SHoNgxBoNgYT"
    },
    {
        "handle": "ASwe7l",
        "name": "POWR AbuSwe7l",
        "bio": "Streamer - Content Creator for @POWReSports- Abuswe7l@powr.sa",
        "followers": 287697,
        "following": 495,
        "posts": 6004,
        "verified": true,
        "joined": "2020-05-29T02:54:37.000Z",
        "avatar": "abu-saad/avatars/x-ASwe7l.jpg",
        "url": "https://x.com/ASwe7l"
    },
    {
        "handle": "_lS3D",
        "name": "LVL1 Saad",
        "bio": "@KickStreaming Partner || Member of @Level_one || Al-Hilal 💙|| daily streamer",
        "followers": 34916,
        "following": 208,
        "posts": 26938,
        "verified": true,
        "joined": "2012-08-09T03:02:30.000Z",
        "avatar": "abu-saad/avatars/x-_lS3D.jpg",
        "url": "https://x.com/_lS3D"
    },
    {
        "handle": "t2iid",
        "name": "LVL1 AboMishal.",
        "bio": "ME 👷🏼‍♂️| @Kick : Partner | @level_One | For Business : 4n2waf@gmail.com",
        "followers": 27175,
        "following": 431,
        "posts": 2208,
        "verified": false,
        "joined": "2017-07-30T18:19:31.000Z",
        "avatar": "abu-saad/avatars/x-t2iid.jpg",
        "url": "https://x.com/t2iid"
    },
    {
        "handle": "xxpro77",
        "name": "LVL1 xPrO",
        "bio": "تجدني مابين بث او تويتر hala_madrid @KickStreaming Partner @9016",
        "followers": 21555,
        "following": 273,
        "posts": 2740,
        "verified": false,
        "joined": "2012-07-09T17:07:57.000Z",
        "avatar": "abu-saad/avatars/x-xxpro77.jpg",
        "url": "https://x.com/xxpro77"
    },
    {
        "handle": "Binn_karama",
        "name": "LVL1 KBK",
        "bio": "@TWITCH + @KICK Partner | Youtube : https://youtube.com/@KBKII | kick : https://kick.com/ikbk | https://snapchat.com/t/9INnlu35",
        "followers": 20785,
        "following": 254,
        "posts": 1001,
        "verified": true,
        "joined": "2020-11-10T19:21:07.000Z",
        "avatar": "abu-saad/avatars/x-Binn_karama.jpg",
        "url": "https://x.com/Binn_karama"
    },
    {
        "handle": "01AH_",
        "name": "Abdulrhman",
        "bio": "Bin Mansour. \n@KickStreaming Partner : https://kick.com/abdulrhman",
        "followers": 17908,
        "following": 122,
        "posts": 835,
        "verified": false,
        "joined": "2021-10-27T05:27:24.000Z",
        "avatar": "abu-saad/avatars/x-01AH_.jpg",
        "url": "https://x.com/01AH_"
    },
    {
        "handle": "oTnxx_",
        "name": "oTnxx",
        "bio": "Streamer and Youtuber for @Level_One 🧡 | Business: otnxxad@gmail.com",
        "followers": 13391,
        "following": 331,
        "posts": 9860,
        "verified": true,
        "joined": "2014-12-09T02:49:41.000Z",
        "avatar": "abu-saad/avatars/x-oTnxx_.jpg",
        "url": "https://x.com/oTnxx_"
    },
    {
        "handle": "iMLKq1",
        "name": "LVL1 ابو ملك",
        "bio": "Content Creator For @level_One \nAbdulmalik Alqahtani .\nFor business inquiries +966533550937",
        "followers": 12802,
        "following": 512,
        "posts": 7733,
        "verified": true,
        "joined": "2014-08-03T00:58:44.000Z",
        "avatar": "abu-saad/avatars/x-iMLKq1.jpg",
        "url": "https://x.com/iMLKq1"
    },
    {
        "handle": "i7tw_",
        "name": "Nerf",
        "bio": "@level_one",
        "followers": 7414,
        "following": 166,
        "posts": 557,
        "verified": true,
        "joined": "2022-07-15T22:43:02.000Z",
        "avatar": "abu-saad/avatars/x-i7tw_.jpg",
        "url": "https://x.com/i7tw_"
    },
    {
        "handle": "Cerveeee",
        "name": "LVL1 Mishal",
        "bio": "Streamer For| @Level_one\n\n@KickStreaming\n Partner",
        "followers": 4473,
        "following": 135,
        "posts": 210,
        "verified": false,
        "joined": "2023-12-20T13:10:57.000Z",
        "avatar": "abu-saad/avatars/x-Cerveeee.jpg",
        "url": "https://x.com/Cerveeee"
    },
    {
        "handle": "vqassim",
        "name": "QASSIM",
        "bio": "BH",
        "followers": 3797,
        "following": 149,
        "posts": 197,
        "verified": false,
        "joined": "2019-08-01T18:33:10.000Z",
        "avatar": "abu-saad/avatars/x-vqassim.jpg",
        "url": "https://x.com/vqassim"
    },
    {
        "handle": "7BH_0",
        "name": "LVL1 Harib",
        "bio": "partner : @kickstreaming\nstreamer : @level_one",
        "followers": 3352,
        "following": 160,
        "posts": 900,
        "verified": true,
        "joined": "2020-02-06T20:54:34.000Z",
        "avatar": "abu-saad/avatars/x-7BH_0.jpg",
        "url": "https://x.com/7BH_0"
    },
    {
        "handle": "iM0Jx",
        "name": "LVL1 MoJx",
        "bio": "",
        "followers": 3221,
        "following": 76,
        "posts": 170,
        "verified": false,
        "joined": "2022-03-14T07:44:47.000Z",
        "avatar": "abu-saad/avatars/x-iM0Jx.jpg",
        "url": "https://x.com/iM0Jx"
    },
    {
        "handle": "_21F3",
        "name": "LVL1 21F3 🧡☝🏼",
        "bio": "KHALID ALZADJALI, \n\nContent Creator at @Level_One \nPartner at @kickStreaming",
        "followers": 2350,
        "following": 83,
        "posts": 691,
        "verified": true,
        "joined": "2017-06-13T04:32:38.000Z",
        "avatar": "abu-saad/avatars/x-_21F3.jpg",
        "url": "https://x.com/_21F3"
    },
    {
        "handle": "xiuui_",
        "name": "LVL1 FAISAL",
        "bio": "Streamer and Content Creator for : @level_one",
        "followers": 1342,
        "following": 127,
        "posts": 156,
        "verified": false,
        "joined": "2025-07-20T22:21:23.000Z",
        "avatar": "abu-saad/avatars/x-xiuui_.jpg",
        "url": "https://x.com/xiuui_"
    }
];
export const TT_ME = {
    "handle": "iabsq",
    "name": "ABS | محمد القحطاني",
    "bio": "Content Creator \nموثوق ✅\nللدعاية والاعلان : \n+966 53 355 0937",
    "followers": 81300,
    "following": 232,
    "posts": 100,
    "likes": 980300,
    "verified": false,
    "avatar": "abu-saad/avatars/iabs.jpg",
    "url": "https://www.tiktok.com/@iabsq"
};
export const TT_VIDEOS: TTVideo[] = [
    {
        "id": "7717657521309142279",
        "url": "https://www.tiktok.com/@iabsq/photo/7717657521309142279",
        "text": "#fyp #محمد_القحطاني #",
        "likes": 11448,
        "views": 124409,
        "comments": 377,
        "shares": 544,
        "dur": 0,
        "posted": "2026-12-10T12:52:58.000Z",
        "thumb": "abu-saad/media/tt-7717657521309142279.webp"
    },
    {
        "id": "7714555178988375303",
        "url": "https://www.tiktok.com/@iabsq/video/7714555178988375303",
        "text": "جدة جددددتي #fyp",
        "likes": 7452,
        "views": 71763,
        "comments": 235,
        "shares": 439,
        "dur": 11,
        "posted": "2026-12-02T04:14:17.000Z",
        "thumb": ""
    },
    {
        "id": "7710978200062479634",
        "url": "https://www.tiktok.com/@iabsq/video/7710978200062479634",
        "text": "ابومحمد تاريخي 😂😂😂😂😂 #fyp",
        "likes": 10032,
        "views": 178738,
        "comments": 168,
        "shares": 362,
        "dur": 16,
        "posted": "2026-11-22T12:53:45.000Z",
        "thumb": ""
    },
    {
        "id": "7710448016620080392",
        "url": "https://www.tiktok.com/@iabsq/video/7710448016620080392",
        "text": "عووووووووو#sxb #محمد_القحطاني #fyp",
        "likes": 3906,
        "views": 34681,
        "comments": 91,
        "shares": 193,
        "dur": 10,
        "posted": "2026-11-21T02:36:23.000Z",
        "thumb": ""
    },
    {
        "id": "7709238336229051656",
        "url": "https://www.tiktok.com/@iabsq/video/7709238336229051656",
        "text": "تقييمكم للاوتفيت؟ 🥰 #fyb #محمد_القحطاني",
        "likes": 8684,
        "views": 92609,
        "comments": 291,
        "shares": 687,
        "dur": 10,
        "posted": "2026-11-17T20:22:13.000Z",
        "thumb": ""
    },
    {
        "id": "7708636007750503698",
        "url": "https://www.tiktok.com/@iabsq/video/7708636007750503698",
        "text": "الحمدلله هذا من فضل الله 💵⭐️😎 #fyp #محمد_القحطاني #اغنياء",
        "likes": 14547,
        "views": 203938,
        "comments": 258,
        "shares": 959,
        "dur": 15,
        "posted": "2026-11-16T05:24:53.000Z",
        "thumb": ""
    },
    {
        "id": "7708398546730503432",
        "url": "https://www.tiktok.com/@iabsq/photo/7708398546730503432",
        "text": "",
        "likes": 10335,
        "views": 87232,
        "comments": 126,
        "shares": 395,
        "dur": 0,
        "posted": "2026-11-15T14:03:23.000Z",
        "thumb": "abu-saad/media/tt-7708398546730503432.webp"
    },
    {
        "id": "7707680679114460434",
        "url": "https://www.tiktok.com/@iabsq/photo/7707680679114460434",
        "text": "#النما #fyb #محمد_القحطاني",
        "likes": 10846,
        "views": 135978,
        "comments": 248,
        "shares": 1084,
        "dur": 0,
        "posted": "2026-11-13T15:37:45.000Z",
        "thumb": "abu-saad/media/tt-7707680679114460434.webp"
    },
    {
        "id": "7706535773192981778",
        "url": "https://www.tiktok.com/@iabsq/photo/7706535773192981778",
        "text": "#fyp #النما #محمد_القحطاني",
        "likes": 6750,
        "views": 104121,
        "comments": 132,
        "shares": 328,
        "dur": 0,
        "posted": "2026-11-10T13:34:52.000Z",
        "thumb": "abu-saad/media/tt-7706535773192981778.webp"
    },
    {
        "id": "7706429586493492498",
        "url": "https://www.tiktok.com/@iabsq/video/7706429586493492498",
        "text": "",
        "likes": 6730,
        "views": 130250,
        "comments": 173,
        "shares": 303,
        "dur": 9,
        "posted": "2026-11-10T06:42:54.000Z",
        "thumb": ""
    }
];
export const YT_ME = {
    "handle": "ABS11",
    "name": "ABS",
    "bio": "Business inquire : ABS@Levelonesa.com",
    "followers": 131000,
    "posts": 27,
    "verified": true,
    "avatar": "abu-saad/avatars/yt-iabs.jpg",
    "url": "http://www.youtube.com/@ABS11"
};
export const YT_VIDEOS: YTVideo[] = [
    {
        "id": "gE1DV1Q1_Qo",
        "url": "https://www.youtube.com/watch?v=gE1DV1Q1_Qo",
        "title": "صرت رئيس لفل ون لمدة 24 ساعة!",
        "views": 604083,
        "likes": 23992,
        "dur": 1860,
        "posted": "2026-08-29T11:00:32.000Z",
        "thumb": "abu-saad/media/yt-1.jpg"
    },
    {
        "id": "7q_O3meJcQI",
        "url": "https://www.youtube.com/watch?v=7q_O3meJcQI",
        "title": "مين اقوى واحد من اعضاء لفل ون 💪🔥",
        "views": 197767,
        "likes": 16087,
        "dur": 1021,
        "posted": "2026-07-17T14:00:29.000Z",
        "thumb": "abu-saad/media/yt-2.jpg"
    },
    {
        "id": "zabaQ4QoglA",
        "url": "https://www.youtube.com/watch?v=zabaQ4QoglA",
        "title": "فتحت عيادة في فيلا لفل ون ( مشاكل ماتوقعتها!! ) 😂👨🏻‍⚕️",
        "views": 80206,
        "likes": 10351,
        "dur": 1129,
        "posted": "2026-06-29T10:00:13.000Z",
        "thumb": "abu-saad/media/yt-3.jpg"
    },
    {
        "id": "PTKkvgBwFGE",
        "url": "https://www.youtube.com/watch?v=PTKkvgBwFGE",
        "title": "مين صاحب اسوء غرفة في فلة لفل ون! 🏠",
        "views": 163279,
        "likes": 16450,
        "dur": 1341,
        "posted": "2026-06-21T10:20:04.000Z",
        "thumb": "abu-saad/media/yt-4.jpg"
    },
    {
        "id": "OC08wEfNRN4",
        "url": "https://www.youtube.com/watch?v=OC08wEfNRN4",
        "title": "غرفتي في فيلا لفل ون! ( جبت العيد ) 🚨😂",
        "views": 175010,
        "likes": 20010,
        "dur": 836,
        "posted": "2026-06-17T13:00:34.000Z",
        "thumb": "abu-saad/media/yt-5.jpg"
    },
    {
        "id": "XyBDlcqg_wo",
        "url": "https://www.youtube.com/watch?v=XyBDlcqg_wo",
        "title": "تحدي الميمز مع اسامة فايز ( تضحك تتسمم! ) ☠️",
        "views": 108644,
        "likes": 7394,
        "dur": 1006,
        "posted": "2025-07-12T11:00:51.000Z",
        "thumb": "abu-saad/media/yt-6.jpg"
    }
];
export const IG_ME = {
    "handle": "absq",
    "name": "ABS",
    "bio": "Content Creator for Level One\nBusiness inquire : ABS@Levelonesa.com",
    "followers": 29078,
    "following": 63,
    "posts": 5,
    "verified": true,
    "avatar": "abu-saad/avatars/ig-iabs.jpg",
    "url": "https://www.instagram.com/absq/",
    "link": "https://iabs-s.vercel.app"
};
export const IG_POSTS: IGPost[] = [
    {
        "id": "DgImgw6Ee-N",
        "url": "https://www.instagram.com/p/DgImgw6Ee-N/",
        "text": "اجازة بسيطة وراجعين لكم باذن الله! ❤️🙏🏻🌹",
        "mediaType": "carousel",
        "likes": 2216,
        "comments": 32,
        "views": null,
        "posted": "2026-11-24T18:29:45.000Z",
        "thumb": "abu-saad/media/ig-1.jpg"
    },
    {
        "id": "DfxD7ttEa5O",
        "url": "https://www.instagram.com/p/DfxD7ttEa5O/",
        "text": "☝🏻🧡",
        "mediaType": "carousel",
        "likes": 6764,
        "comments": 84,
        "views": null,
        "posted": "2026-11-15T15:05:04.000Z",
        "thumb": "abu-saad/media/ig-2.jpg"
    },
    {
        "id": "DfkBBYIiOoD",
        "url": "https://www.instagram.com/p/DfkBBYIiOoD/",
        "text": "لن ينجو اي مجرم! 👮🏻‍♂️",
        "mediaType": "carousel",
        "likes": 2994,
        "comments": 40,
        "views": null,
        "posted": "2026-11-10T13:29:30.000Z",
        "thumb": "abu-saad/media/ig-3.jpg"
    },
    {
        "id": "DfNk4cqFfwS",
        "url": "https://www.instagram.com/p/DfNk4cqFfwS/",
        "text": "My Son NMA 😎❤️",
        "mediaType": "carousel",
        "likes": 3197,
        "comments": 72,
        "views": null,
        "posted": "2026-11-01T20:20:19.000Z",
        "thumb": "abu-saad/media/ig-4.jpg"
    },
    {
        "id": "DfIL9tLEQrc",
        "url": "https://www.instagram.com/p/DfIL9tLEQrc/",
        "text": "QB 🌟",
        "mediaType": "carousel",
        "likes": 1896,
        "comments": 57,
        "views": null,
        "posted": "2026-10-30T18:06:23.000Z",
        "thumb": "abu-saad/media/ig-5.jpg"
    }
];


/* ===== REAL X FEED (fetched via Monid /free/x/search, Dec 2026) ===== */
export type XPostReal = { id: string; name: string; handle: string; text: string; posted: string; likes: number; comments: number; reposts: number; views: number; url: string; img: string };
export const X_FEED: XPostReal[] = [
 {
  "id": "2133578562309435540",
  "name": "نادي الهلال السعودي",
  "handle": "Alhilal_FC",
  "text": "📋 قائمة الهلال في لقاء اليوم 💙 https://t.co/Ziaq7RgPEe",
  "posted": "2026-12-17T15:02:23.000Z",
  "likes": 7965,
  "comments": 1432,
  "reposts": 1884,
  "views": 887751,
  "url": "https://x.com/Alhilal_FC/status/2133578562309435540",
  "img": "abu-saad/media/x-2133578562309435540.jpg"
 },
 {
  "id": "2131401755439370419",
  "name": "نادي الهلال السعودي",
  "handle": "Alhilal_FC",
  "text": "🕘 المبـاراة تبـدأ\n\nالهلال x الخلود https://t.co/c4AlZW0XmB",
  "posted": "2026-12-11T14:52:32.000Z",
  "likes": 1018,
  "comments": 77,
  "reposts": 265,
  "views": 165057,
  "url": "https://x.com/Alhilal_FC/status/2131401755439370419",
  "img": "abu-saad/media/x-2131401755439370419.jpg"
 },
 {
  "id": "2131431986073887108",
  "name": "نادي الهلال السعودي",
  "handle": "Alhilal_FC",
  "text": "نهاية المباراة 🔚 https://t.co/QjIDloGqK8",
  "posted": "2026-12-11T16:52:40.000Z",
  "likes": 2275,
  "comments": 3098,
  "reposts": 546,
  "views": 733566,
  "url": "https://x.com/Alhilal_FC/status/2131431986073887108",
  "img": "abu-saad/media/x-2131431986073887108.jpg"
 },
 {
  "id": "2131423713111531890",
  "name": "نادي الهلال السعودي",
  "handle": "Alhilal_FC",
  "text": "واتكييينز 💙💙⚽️ https://t.co/mHyTuf16Gr",
  "posted": "2026-12-11T16:19:47.000Z",
  "likes": 3311,
  "comments": 267,
  "reposts": 709,
  "views": 189624,
  "url": "https://x.com/Alhilal_FC/status/2131423713111531890",
  "img": "abu-saad/media/x-2131423713111531890.jpg"
 },
 {
  "id": "2130010133224644916",
  "name": "نادي الهلال السعودي",
  "handle": "Alhilal_FC",
  "text": "25’ ⏰\n\nالهلال 0 - 0 العين https://t.co/I4lEKBkuCg",
  "posted": "2026-12-07T18:42:44.000Z",
  "likes": 1178,
  "comments": 79,
  "reposts": 243,
  "views": 192320,
  "url": "https://x.com/Alhilal_FC/status/2130010133224644916",
  "img": "abu-saad/media/x-2130010133224644916.jpg"
 },
 {
  "id": "2133593544430653586",
  "name": "نادي الهلال السعودي",
  "handle": "Alhilal_FC",
  "text": "🕘 المبـاراة تبـدأ\n\nالهلال x أبها https://t.co/YeoXmnDFqV",
  "posted": "2026-12-17T16:01:55.000Z",
  "likes": 1079,
  "comments": 111,
  "reposts": 275,
  "views": 166609,
  "url": "https://x.com/Alhilal_FC/status/2133593544430653586",
  "img": "abu-saad/media/x-2133593544430653586.jpg"
 },
 {
  "id": "2133501508893204698",
  "name": "نادي الهلال السعودي",
  "handle": "Alhilal_FC",
  "text": "خميس وهـلال 💙\n\nنلتقي في \"المملكة أرينا\" ⏳🏟️ https://t.co/ZFNzvU1sG2",
  "posted": "2026-12-17T09:56:12.000Z",
  "likes": 7725,
  "comments": 643,
  "reposts": 1439,
  "views": 366228,
  "url": "https://x.com/Alhilal_FC/status/2133501508893204698",
  "img": "abu-saad/media/x-2133501508893204698.jpg"
 },
 {
  "id": "2131381234949406777",
  "name": "نادي الهلال السعودي",
  "handle": "Alhilal_FC",
  "text": "نخوض لقاء اليوم بالأزرق 💙⚽️",
  "posted": "2026-12-11T13:31:00.000Z",
  "likes": 1650,
  "comments": 82,
  "reposts": 429,
  "views": 153091,
  "url": "https://x.com/Alhilal_FC/status/2131381234949406777",
  "img": ""
 },
 {
  "id": "2129984308421300578",
  "name": "نادي الهلال السعودي",
  "handle": "Alhilal_FC",
  "text": "📋 قائمة الهلال في لقاء الليلة 💙 https://t.co/YWrplrG9Z6",
  "posted": "2026-12-07T17:00:06.000Z",
  "likes": 5517,
  "comments": 1636,
  "reposts": 1858,
  "views": 563972,
  "url": "https://x.com/Alhilal_FC/status/2129984308421300578",
  "img": "abu-saad/media/x-2129984308421300578.jpg"
 },
 {
  "id": "2135061746113245472",
  "name": "نادي الهلال السعودي",
  "handle": "Alhilal_FC",
  "text": "رحبوا معنا برجل المباراة 💙🔝 https://t.co/l2aabUk89n",
  "posted": "2026-12-21T17:16:02.000Z",
  "likes": 13141,
  "comments": 495,
  "reposts": 2430,
  "views": 312059,
  "url": "https://x.com/Alhilal_FC/status/2135061746113245472",
  "img": "abu-saad/media/x-2135061746113245472.jpg"
 },
 {
  "id": "2135735385711874163",
  "name": "موسم الرياض | Riyadh Season",
  "handle": "RiyadhSeason",
  "text": "جلسات شتوية، فعاليات وتجارب متنوعة تنتظركم في منتزه الديرة 😍❤️\n\nEnjoy cozy outdoor seating, exciting activities, and beautiful winter vibes at Dirah Park 😍❤️\n\nالدخول مجاني | Free Entry 🎟️\nhttps://t.co/0mpz8hCTB6\n\n@aldirahmarket\n\n#موسم_الرياض\n#RiyadhSeason https://t.co/sui02UwNSX",
  "posted": "2026-12-23T13:52:50.000Z",
  "likes": 13,
  "comments": 1,
  "reposts": 7,
  "views": 21874,
  "url": "https://x.com/RiyadhSeason/status/2135735385711874163",
  "img": "abu-saad/media/x-2135735385711874163.jpg"
 },
 {
  "id": "2135445966253896068",
  "name": "موسم الرياض | Riyadh Season",
  "handle": "RiyadhSeason",
  "text": "عالم مصمّم لصغاركم، يلعبون فيه ويكتشفون ويعيشون مغامراتهم في جوي بليكس 😍❤️\n\nA world made for little ones to play, explore, and enjoy new adventures at Joyplex 😍❤️\n\nاحجز الآن | Book Now 🎟️\nhttps://t.co/Z6OrTbuPSw\n\n#موسم_الرياض\n#RiyadhSeason https://t.co/xHB0XF4bfV",
  "posted": "2026-12-22T18:42:47.000Z",
  "likes": 9,
  "comments": 2,
  "reposts": 3,
  "views": 23936,
  "url": "https://x.com/RiyadhSeason/status/2135445966253896068",
  "img": "abu-saad/media/x-2135445966253896068.jpg"
 },
 {
  "id": "2132532747445080411",
  "name": "موسم الرياض | Riyadh Season",
  "handle": "RiyadhSeason",
  "text": "من قلب #موسم_الرياض، قصص تتنوع بين الثقافة والتراث والفن، وتجارب تصنع أثراً يتجاوز حدود الترفيه 🇸🇦❤️ https://t.co/44HixB2Gya",
  "posted": "2026-12-14T17:46:42.000Z",
  "likes": 19,
  "comments": 3,
  "reposts": 13,
  "views": 26563,
  "url": "https://x.com/RiyadhSeason/status/2132532747445080411",
  "img": "abu-saad/media/x-2132532747445080411.jpg"
 },
 {
  "id": "2134678831449444507",
  "name": "موسم الرياض | Riyadh Season",
  "handle": "RiyadhSeason",
  "text": "خذ لك لفة حول العالم وسط أجواء شتوية واكتشف عوالم وثقافات وتجارب تخلي تجربتك ممتعة في بوليفارد وورلد ❄️🌍❤️\n\nExplore the world in a magical winter atmosphere, with unique cultures, exciting experiences, and endless fun at Boulevard World ❄️❤️\n\nاحجز الآن | Book now \nhttps://t.co/iPTsbd4PWE\n\n#موسم_الرياض \n#RiyadhSeason",
  "posted": "2026-12-20T15:54:28.000Z",
  "likes": 17,
  "comments": 2,
  "reposts": 5,
  "views": 26538,
  "url": "https://x.com/RiyadhSeason/status/2134678831449444507",
  "img": "abu-saad/media/x-2134678831449444507.jpg"
 },
 {
  "id": "2135754959576604994",
  "name": "موسم الرياض | Riyadh Season",
  "handle": "RiyadhSeason",
  "text": "في شتاء الديرة كل واحد على جوّه، فيه اللي يحب الطرب، واللي يحب الفن، واللي جوّه أكل وجلسات شتوية 😍❤️\n\nشاركونا وش جوّكم ؟\n\nالدخول مجاني 🎟️\nhttps://t.co/A1OSpimZEp\n\n@aldirahmarket\n\n#موسم_الرياض\n#RiyadhSeason https://t.co/rBBO5qYB5T",
  "posted": "2026-12-23T15:10:37.000Z",
  "likes": 12,
  "comments": 3,
  "reposts": 9,
  "views": 22722,
  "url": "https://x.com/RiyadhSeason/status/2135754959576604994",
  "img": "abu-saad/media/x-2135754959576604994.jpg"
 },
 {
  "id": "2133546488521232681",
  "name": "عبدالمجيد الزهراني",
  "handle": "majeedzhrane",
  "text": "موسم الرياض .. حين يصبح الترفيه أكبر من الترفيه !\n________________\n\n                    عبدالمجيد الزهراني\n\nليست المشكلة في أن نذهب إلى مكان لنستمتع، بل في أن نعود منه كما ذهبنا تماماً!\n\nفالمتعة، مهما بلغت، تظل لحظة عابرة إذا لم تترك وراءها شيئاً. أما حين تتحول إلى ذكرى، أو معرفة، أو علاقة، أو فرصة عمل، أو صورة جديدة عن مدينة وبلد؛ فإننا لا نكون أمام ترفيه بالمعنى المعتاد، بل أمام صناعة تتجاوز حدود اللحظة إلى ما بعدها.\n\nومن هنا يمكن قراءة موسم الرياض 2025. ليس باعتباره موسماً نجح في جمع الناس حول فعالياته فحسب، ولا باعتباره مشهداً واسعاً من العروض والتجارب التي تتنافس على انتباه الجمهور، بل باعتباره اختباراً لفكرة أكبر: هل يستطيع الترفيه أن يضيف إلى الحياة، لا أن يملأ فراغها فقط.\n @Turki_alalshikh @GEA_SA \n\nالمقال كاملاً على الرابط :\nhttps://t.co/LURiICiIdW",
  "posted": "2026-12-17T12:54:56.000Z",
  "likes": 16,
  "comments": 1,
  "reposts": 7,
  "views": 5842,
  "url": "https://x.com/majeedzhrane/status/2133546488521232681",
  "img": ""
 },
 {
  "id": "2134725601604800991",
  "name": "موسم الرياض | Riyadh Season",
  "handle": "RiyadhSeason",
  "text": "أثر #موسم_الرياض يتجاوز الترفيه ويترك بصمة ثقافية وسياحية تعكس صورة المملكة للعالم 🇸🇦❤️ https://t.co/TonjDyRbRS",
  "posted": "2026-12-20T19:00:19.000Z",
  "likes": 26,
  "comments": 3,
  "reposts": 11,
  "views": 27998,
  "url": "https://x.com/RiyadhSeason/status/2134725601604800991",
  "img": "abu-saad/media/x-2134725601604800991.jpg"
 },
 {
  "id": "2135425323290521938",
  "name": "موسم الرياض | Riyadh Season",
  "handle": "RiyadhSeason",
  "text": "في شتاء الديرة، تمشيتكم بين الأسواق والساحات مليانة تفاصيل حلوة وتجارب مختلفة ❤️\n\nExplore the markets and lively squares of Dirah Winter, with unique experiences around every corner ❤️\n\n@AlDirahmarket \nالدخول مجاني | Free Entry 🎟️\nhttps://t.co/ABXj3w4QCl\n\n#موسم_الرياض\n#RiyadhSeason",
  "posted": "2026-12-22T17:20:46.000Z",
  "likes": 12,
  "comments": 2,
  "reposts": 7,
  "views": 20115,
  "url": "https://x.com/RiyadhSeason/status/2135425323290521938",
  "img": "abu-saad/media/x-2135425323290521938.jpg"
 },
 {
  "id": "2135730869868376246",
  "name": "موسم الرياض | Riyadh Season",
  "handle": "RiyadhSeason",
  "text": "نودّع عالم ريتشل بعد 35 يوم من العروض واللحظات الجميلة، وننتظركم في وندر جاردن مع استمرار التجارب والعروض الممتعة 😍❤️\n\nAfter 35 days of wonderful shows and happy memories, we say goodbye to Rachel’s World, but there’s still plenty to discover and enjoy at Wonder Garden 😍❤️\n\nاحجز الآن | Book Now 🎟️\nhttps://t.co/YI49rjuLgm\n\n#موسم_الرياض\n#RiyadhSeason",
  "posted": "2026-12-23T13:34:53.000Z",
  "likes": 14,
  "comments": 1,
  "reposts": 6,
  "views": 22215,
  "url": "https://x.com/RiyadhSeason/status/2135730869868376246",
  "img": "abu-saad/media/x-2135730869868376246.jpg"
 },
 {
  "id": "2135359708567343352",
  "name": "موسم الرياض | Riyadh Season",
  "handle": "RiyadhSeason",
  "text": "للي يحبّون الصقور وودّهم يعرفون أكثر عن الصقارة، بكرة آخر يوم تعيشون فيه هالتجربة في شتاء الديرة 😍❤️\n\n23 ديسمبر 🗓️\nالدخول مجاني 🎟️\n\nاحجزوا الآن\nhttps://t.co/0mpz8hCTB6\n\n@aldirahmarket\n\n#موسم_الرياض\n#RiyadhSeason https://t.co/IUR5b5iYAr",
  "posted": "2026-12-22T13:00:02.000Z",
  "likes": 21,
  "comments": 2,
  "reposts": 7,
  "views": 24337,
  "url": "https://x.com/RiyadhSeason/status/2135359708567343352",
  "img": "abu-saad/media/x-2135359708567343352.jpg"
 }
];
