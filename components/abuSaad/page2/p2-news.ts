/* =====================================================================
   Real Saudi news feed (fetched live via Ajel RSS & Google News RSS, Dec 2026)
   Every item links to its original article. Categories:
   saudi | riyadh | asir | sport | world
   ===================================================================== */
export type NewsItem = { id: string; name: string; handle: string; text: string; posted: string; url: string; img: string; cat: 'saudi' | 'riyadh' | 'asir' | 'sport' | 'world' };
export const NEWS_FEED: NewsItem[] = [
 {
  "id": "aj0",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "ناقد رياضي: رونالدو صنع الفارق مع شباب النصر.. ومدرب الفريق قيمة كبيرة\n\nأرجع الناقد الرياضي فواز الشريف تتويج النصر بكأس السوبر إلى تفوق الفريق في التعامل مع ظروف المباراة، مشيدا بالقيمة التدريبية لمديره الفني أن…",
  "posted": "2026-12-24T14:50:46.000Z",
  "url": "https://ajel.sa/sports/t5r1ore1f",
  "img": "abu-saad/media/news-01.jpg",
  "cat": "sport"
 },
 {
  "id": "aj1",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "الاتحاد الآسيوي واللجنة المحلية المنظمة يحتفيان بتبقّي عام على كأس آسيا السعودية 2027\n\nاحتفى الاتحاد الآسيوي لكرة القدم واللجنة المحلية المنظمة لكأس آسيا السعودية 2027، أمس، بتبقّي عام على انطلاق البطولة، تحت شعار «عام على الان…",
  "posted": "2026-12-24T14:28:16.000Z",
  "url": "https://ajel.sa/sports/5up8kkxx5",
  "img": "abu-saad/media/news-02.jpg",
  "cat": "sport"
 },
 {
  "id": "aj2",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "عبدالله الحنيان: الجوانب النفسية والانضباط التكتيكي واستقرار العناصر صنعت الفارق مع النصر\n\nأرجع الصحفي الرياضي عبدالله الحنيان الفارق الذي صنعه النصر إلى الجوانب النفسية والانضباط التكتيكي، إلى جانب استقرار العناصر، مؤكدًا أن الفري…",
  "posted": "2026-12-24T13:52:28.000Z",
  "url": "https://ajel.sa/sports/rez7l8y9i",
  "img": "abu-saad/media/news-03.jpg",
  "cat": "sport"
 },
 {
  "id": "aj3",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "الدفاع المدني يدعو للابتعاد عن الأودية ومتابعة الأطفال خلال الرحلات البرية\n\nدعت المديرية العامة للدفاع المدني إلى اتباع إرشادات السلامة أثناء الرحلات البرية، واختيار الأماكن الآمنة، والابتعاد عن الأودية والشعاب والمن…",
  "posted": "2026-12-24T14:52:00.000Z",
  "url": "https://ajel.sa/local/ecn7q1aou",
  "img": "abu-saad/media/news-04.jpg",
  "cat": "saudi"
 },
 {
  "id": "aj4",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "وزارة الحج والعمرة تفتح تسجيل حجاج الداخل عبر «نسك» وحجز الباقات الأربعاء\n\nأطلقت وزارة الحج والعمرة تسجيل بيانات المواطنين والمقيمين نظاميًّا الراغبين في حج 1448هـ حصريًّا عبر تطبيق «نسك»، على أن يبدأ حجز الباقات ال…",
  "posted": "2026-12-24T14:33:57.000Z",
  "url": "https://ajel.sa/local/56yd9anqn",
  "img": "abu-saad/media/news-05.jpg",
  "cat": "saudi"
 },
 {
  "id": "aj5",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "ولي العهد يبحث مع رئيس الوزراء الإثيوبي العلاقات الثنائية وتطورات المنطقة\n\nتلقى سمو ولي العهد رئيس مجلس الوزراء اتصالًا هاتفيًا من رئيس الوزراء الإثيوبي آبي أحمد، جرى خلاله بحث العلاقات الثنائية وتطورات الأوضاع في ا…",
  "posted": "2026-12-24T14:32:21.000Z",
  "url": "https://ajel.sa/local/llib7yvu1",
  "img": "abu-saad/media/news-06.jpg",
  "cat": "saudi"
 },
 {
  "id": "aj6",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "الداخلية: تنفيذ حكم القتل قصاصًا في سوداني قتل سيدة طعنا بمكة المكرمة\n\nأعلنت وزارة الداخلية تنفيذ حكم القتل قصاصًا بحسام خالد عبدالمنعم، سوداني الجنسية، بمنطقة مكة المكرمة، بعد ثبوت إدانته بقتل إيناس سعيد عبدالل…",
  "posted": "2026-12-24T13:19:24.000Z",
  "url": "https://ajel.sa/local/fyflxse76",
  "img": "abu-saad/media/news-07.jpg",
  "cat": "saudi"
 },
 {
  "id": "aj7",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "«الأمن البيئي» تضبط مواطنًا بحوزته حطب محلي في منطقة المدينة المنورة\n\nضبطت القوات الخاصة للأمن البيئي مواطنًا مخالفًا لنظام البيئة، بحوزته متران مكعبان من الحطب المحلي في منطقة المدينة المنورة، وتم تطبيق الإجرا…",
  "posted": "2026-12-24T12:55:56.000Z",
  "url": "https://ajel.sa/local/1wods7zqq",
  "img": "abu-saad/media/news-08.jpg",
  "cat": "saudi"
 },
 {
  "id": "aj8",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "البرنامج السعودي لتنمية وإعمار اليمن يدشّن دعم مياه الشرب لأكثر من 53 ألفًا بتعز\n\nدشّن البرنامج السعودي لتنمية وإعمار اليمن دعمًا تنمويًا عاجلًا يتيح لأكثر من 53 ألفًا من أهالي تعز الحصول على مياه الشرب يوميًا، على مدى 90 …",
  "posted": "2026-12-24T12:52:07.000Z",
  "url": "https://ajel.sa/local/zh8poa9hu",
  "img": "abu-saad/media/news-09.jpg",
  "cat": "saudi"
 },
 {
  "id": "aj9",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "\"الصندوق العقاري\" يُودع مليارًا و103 ملايين ريال لمستفيدي برنامج الدعم السكني لشهر ديسمبر\n\nأعلن صندوق التنمية العقارية اليوم، إيداع مليارٍ و103 ملايين ريال في حسابات مستفيدي برنامج الدعم السكني من وزارة البلديات والإسكان والصندوق ا…",
  "posted": "2026-12-24T12:33:27.000Z",
  "url": "https://ajel.sa/local/14htqmvfv",
  "img": "abu-saad/media/news-10.jpg",
  "cat": "saudi"
 },
 {
  "id": "aj10",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "ولي العهد يؤدي صلاة الميت على الأميرة مشاعل بنت عبدالعزيز بن عبدالرحمن آل سعود\n\nأدّى صاحب السمو الملكي الأمير محمد بن سلمان بن عبدالعزيز آل سعود ولي العهد رئيس مجلس الوزراء، عقب صلاة الظهر اليوم، في جامع الإمام تركي بن ع…",
  "posted": "2026-12-24T11:54:52.000Z",
  "url": "https://ajel.sa/local/0hlk8aagm",
  "img": "abu-saad/media/news-11.jpg",
  "cat": "riyadh"
 },
 {
  "id": "aj11",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "مركز مشاريع البنية التحتية بمنطقة الرياض يصدر أكثر من 19 ألف ترخيص خلال نوفمبر\n\nرصد تقرير مركز مشاريع البنية التحتية بمنطقة الرياض لشهر نوفمبر 2026 صدور أكثر من 19 ألف ترخيص لأعمال البنية التحتية، واستقبال أكثر من 8,000 …",
  "posted": "2026-12-24T11:42:00.000Z",
  "url": "https://ajel.sa/local/a0l0la6sf",
  "img": "abu-saad/media/news-12.jpg",
  "cat": "riyadh"
 },
 {
  "id": "aj12",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "حرس الحدود بالمنطقة الشرقية ينقذ مواطنة من الغرق أثناء ممارسة السباحة\n\nأنقذت فرق البحث والإنقاذ بحرس الحدود في الخُبر بالمنطقة الشرقية مواطنة من الغرق أثناء ممارسة السباحة، وقُدمت المساعدة اللازمة لها ونقلها إلى…",
  "posted": "2026-12-24T11:34:00.000Z",
  "url": "https://ajel.sa/local/zckpbtpx1",
  "img": "abu-saad/media/news-13.jpg",
  "cat": "saudi"
 },
 {
  "id": "aj13",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "جمعية العمل التطوعي بالعلا تختتم هاكاثون «عطاء التطوعي 2026»\n\nاختتمت جمعية العمل التطوعي بمحافظة العلا النسخة الثالثة من هاكاثون «عطاء التطوعي 2026»، الذي أُقيم تحت شعار «تطوّع بذكاء»، وشهد حفل الختام ت…",
  "posted": "2026-12-24T11:30:21.000Z",
  "url": "https://ajel.sa/local/4dj7lgabv",
  "img": "abu-saad/media/news-14.jpg",
  "cat": "saudi"
 },
 {
  "id": "aj14",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "بدر رجب العملاق يزيّن سماء الشرقية بالتزامن مع أطول ليلة قمرية\n\nزيّن بدر شهر رجب العملاق فجر اليوم سماء المنطقة الشرقية، بالتزامن مع أطول ليلة قمرية مع قرب ختام عام 2026م، ورصدت عدسة «واس» ظهوره بحجم أكبر…",
  "posted": "2026-12-24T11:23:00.000Z",
  "url": "https://ajel.sa/local/k65nam79j",
  "img": "abu-saad/media/news-15.jpg",
  "cat": "saudi"
 },
 {
  "id": "aj15",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "هل شراء أرض لأول مرة معفي من الضريبة العقارية؟ الزكاة والجمارك توضح\n\nورد استفسار إلى هيئة الزكاة والضريبة والجمارك من أحد المتابعين، نصه: \"هل شراء أرض لأول مرة معفي من الضريبة خصوصا أن الغرض من الأرض بناء المس…",
  "posted": "2026-12-24T14:35:23.000Z",
  "url": "https://ajel.sa/thehour/hlwtumxqv",
  "img": "abu-saad/media/news-16.jpg",
  "cat": "saudi"
 },
 {
  "id": "aj16",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "هل يمكن للمقيمين التسجيل في حساب المواطن؟ البرنامج يجيب\n\nورد استفسار إلى الحساب الرسمي لخدمة المستفيدين في برنامج حساب المواطن، من أحد المتابعين، نصه: \"حاولت التسجيل رفض لأنه يقول لا يمكن التسجيل ل…",
  "posted": "2026-12-24T13:52:27.000Z",
  "url": "https://ajel.sa/thehour/8inwrnnez",
  "img": "abu-saad/media/news-17.jpg",
  "cat": "saudi"
 },
 {
  "id": "aj17",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "النيابة العامة توضح أهمية تطوير المرفق العدلي للأفراد وقطاع الأعمال والمجتمع\n\nأوضحت النيابة العامة أن إستراتيجية تطوير المرفق العدلي تسهم في جودة الحياة وبيئة الأعمال ضمن مستهدفات رؤية السعودية 2030، عبر تعزيز الوعي ال…",
  "posted": "2026-12-24T12:56:51.000Z",
  "url": "https://ajel.sa/thehour/3mek2ndya",
  "img": "abu-saad/media/news-18.jpg",
  "cat": "sport"
 },
 {
  "id": "aj18",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "«مساند» توضح خطوات تفويض شخص آخر لدفع رواتب العمالة المنزلية\n\nأتاحت منصة مساند لصاحب العمل تفويض شخص آخر لدفع رواتب العمالة المساندة (المنزلية). تفويض دفع راتب العمالة المنزلية وأوضحت مساند، عبر منصة إك…",
  "posted": "2026-12-24T11:26:12.000Z",
  "url": "https://ajel.sa/thehour/p0ces6b87",
  "img": "",
  "cat": "saudi"
 },
 {
  "id": "aj19",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "أسعار العملات العربية مقابل الريال السعودي اليوم الخميس 15-7-1448\n\nسجلت أسعار العملات العربية مقابل الريال السعودي استقرارًا اليوم الخميس 15-7-1448 في البنك المركزي. وبلغ سعر الريال مقابل الجنيه المصري 0.069…",
  "posted": "2026-12-24T11:20:00.000Z",
  "url": "https://ajel.sa/thehour/bj822yp83",
  "img": "abu-saad/media/news-19.jpg",
  "cat": "asir"
 },
 {
  "id": "aj20",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "هيئة الغذاء والدواء تتيح الاستعلام عن بدائل الأدوية وأسعارها عبر «توكلنا»\n\nأوضحت هيئة الغذاء والدواء أن خدماتها عبر التطبيق الوطني الشامل «توكلنا» تتيح الاستعلام عن بدائل الأدوية وأسعارها والتحقق من معلوماتها بسهولة…",
  "posted": "2026-12-24T10:59:00.000Z",
  "url": "https://ajel.sa/thehour/64ysax359",
  "img": "",
  "cat": "saudi"
 },
 {
  "id": "aj21",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "«تداول السعودية» تضع سقفًا لأوامر التداول الخوارزمي.. 20 أمرًا لكل صفقة منفذة ومقابل مالي على التجاوز\n\nبدأت شركة تداول السعودية تطبيق قواعد وإجراءات التداول والعضوية المعدلة، التي تضع لأول مرة حدًا أعلى لمعدل أوامر التداول الخوارزمي إلى الأوام…",
  "posted": "2026-12-24T14:23:32.000Z",
  "url": "https://ajel.sa/economy/hx5fphiyy",
  "img": "",
  "cat": "saudi"
 },
 {
  "id": "aj22",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "بقيود «أكثر صرامة».. «أوبن إيه آي» تستأنف استخدام نموذج تجريبي للذكاء الاصطناعي\n\nأعلنت شركة «أوبن إيه آي» الأمريكية، اليوم الخميس، استئناف الاستخدام الداخلي لنموذج تجريبي للذكاء الاصطناعي، بعد فرض قيود أكثر صرامة، وذلك عق…",
  "posted": "2026-12-24T13:27:12.000Z",
  "url": "https://ajel.sa/misc/byayqjq69",
  "img": "",
  "cat": "world"
 },
 {
  "id": "aj23",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "جبال الصهاليل تجمع الطبيعة والمدرجات الزراعية وشواهد البناء التقليدي في جازان\n\nتجمع جبال الصهاليل بمحافظة هروب في منطقة جازان غطاءً نباتيًا متنوعًا ومدرجات زراعية ومباني قديمة، وتوفر مقومات للسياحة الجبلية تتطلب حماية ع…",
  "posted": "2026-12-24T09:39:00.000Z",
  "url": "https://ajel.sa/tourism/0yjoqnkvv",
  "img": "",
  "cat": "saudi"
 },
 {
  "id": "aj24",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "ماكرون يطالب بزشكيان بوقف الأعمال العدائية ضد فرنسا.. ويؤكد ضرورة حرية الملاحة في هرمز\n\nطالب الرئيس الفرنسي إيمانويل ماكرون نظيره الإيراني مسعود بزشكيان بوقف الأعمال العدائية ضد فرنسا، خلال اتصال هاتفي الخميس، مجددا التأكيد على …",
  "posted": "2026-12-24T14:35:20.000Z",
  "url": "https://ajel.sa/international/nkz8au94h",
  "img": "",
  "cat": "world"
 },
 {
  "id": "aj25",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "حزب الله يعلّق احتجاجاته يومي عيد الميلاد.. ونواف سلام يؤكد ملاحقة مرتكبي التخريب\n\nأعلن حزب الله اللبناني تعليق جميع تحركاته الشعبية والاحتجاجية يومي الخميس والجمعة 24 و25 ديسمبر 2026، بمناسبة عيد الميلاد المجيد، على أن يست…",
  "posted": "2026-12-24T13:43:40.000Z",
  "url": "https://ajel.sa/international/f4sgm0izy",
  "img": "",
  "cat": "world"
 },
 {
  "id": "aj26",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "القوات المسلحة اليمنية تعلن تنفيذ 1112 عملية ضد الحوثيين وتكشف حصيلة المواجهات في الجبهات\n\nأعلنت القوات المسلحة اليمنية تنفيذ 1112 عملية استهداف ضد مواقع وتجمعات الحوثيين في مختلف جبهات القتال، أسفرت عن تحييد 546 من قياداتهم وعناصر…",
  "posted": "2026-12-24T13:19:41.000Z",
  "url": "https://ajel.sa/international/bd8rqswr6",
  "img": "",
  "cat": "world"
 },
 {
  "id": "aj27",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "كاتب سياسي: على المجتمع الدولي ومجلس الأمن تحمل مسؤولياتهما في محاسبة ميليشيا الحوثي وتجفيف منابع تمويلها\n\nطالب الكاتب السياسي د. فيصل السميري المجتمع الدولي ومجلس الأمن بتحمل مسؤولياتهما في محاسبة ميليشيا الحوثي، وتجفيف منابع تمويلها، ووقف تهريب …",
  "posted": "2026-12-24T13:17:52.000Z",
  "url": "https://ajel.sa/international/4a4cb87fr",
  "img": "",
  "cat": "world"
 },
 {
  "id": "gn28",
  "name": "العربية",
  "handle": "AlArabiya",
  "text": "عسير تستقطب فنادق عالمية إلى «الوادي» وخطوة نحو عودة «قصر أبها»",
  "posted": "2026-12-18T12:18:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMi9ANBVV95cUxPazNWdTdTZmpjamZPOEVMaDE0cnR6WVBWT3FlUXRFZldqT0oyNTBkRVVjUW80anV4cmdHclcxOHExYTE4TmN5VGdsLTd1MnFhVkdMbmpMaE5tYTRqMkJ4YzZRWHZKajktQ3BSUlF6bFlrQVo2dkJRd2JTbGxrY1hOeFIyRXpUNDhRSkxIN1VVTEJEWWtBVjJLLTQwQUtNd08wSmZkZ2hzc1B4QS1XZXkyM0RvRVZkSnlCVlpvUllCOXNRbngySnhPVC1ySEwwQTVJVHlEUmdaSWhGbnZkdHZsZzlhRVlJOF9xMlZNY2lpUjR5YWlqQ2dtYTJTdUo1Zlpnd2drbkQtYXdBbzI0aVl1UFE1c0Mwb0RvLVI1Yi01S1lFYVNFMkpUcVhaQTJCNnhUaE9xNi1iRFRmdDBhZ0dMWUhDX0k4WWZlZ1ZZZDhmSlptUFUwQlptXzQ0RWdxLTBndkFUOUVJMl9IdFZSXzFOYW1pcHlkeFQ1N184ZGdXcVJlanhaRGhDcnRILTB5YkFDcVJ4RXFMOG5CUkozUk5EMnJLWVA0WHprRDBsSWFDTkdTMVJ3cjVsM3NXdDRFRTBEdmI3WWdhUS1hVW1yVjJudkZMWmlJTWZGMWhmSEtmdHdxamJ5dDl4aktrcTZ0OEpSRldRdg?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn29",
  "name": "الشرق الأوسط",
  "handle": "aawsat_news",
  "text": "خلوة بني ياس في زمن عسير",
  "posted": "2026-12-20T04:17:15.000Z",
  "url": "https://news.google.com/rss/articles/CBMiiAJBVV95cUxNeTBGWHR0Q3REUEN6TjRRdkJ3OEFDOTR6TWRVZFF5QUc2bGJtNUUtZDdiVW5IcWhHeWRqbVgwRmN0Y3JqNEl2WkY0bjRxcDZkOWdwb29UODVrZVBZdzhrVzVHUmlSRkwzd1VZNGtqQlZhN3JjQll6M3hYNlFpdU5pTzVQOTQtWVQyNVBCN1BVbS1MSU9Mb1JhcjFWdTF2UWZEV3M2N2htTnVMc0pyUHpZOHRzMVhpUzBSdXk4bWhsUGhJaXNtbHd6T1Y3cExVbUZUNmdXZGd3N2E5bHZwazk3cVpmOW42WlVMYmU2WHh1UVZKb0FGUnU3YzB6czJwVHlBUDV5cjFGeVI?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn30",
  "name": "واس",
  "handle": "SPAregions",
  "text": "سياحة وترفيه / برعاية أمير عسير.. \"اردارا\" توقّع اتفاقيتي تشغيل فندقي ومذكرة تفاهم لاستقطاب ثلاث علامات عالمية إلى أبها",
  "posted": "2026-12-18T10:02:46.000Z",
  "url": "https://news.google.com/rss/articles/CBMiRkFVX3lxTE85eW9pZnY0WVpCSzlvb3FTbF90ZG8zRHcycDZBYTFaa2g3R3NENjhJVDBid0pTU3V3aldHOFZCTEhhcWxraXc?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn31",
  "name": "عكاظ",
  "handle": "okaz_online",
  "text": "رعى حفل توقيع تنفيذ المشروع.. أمير عسير: مطار أبها الجديد يحقق إستراتيجية التطوير «قمم وشيم»",
  "posted": "2026-12-24T14:27:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMiUkFVX3lxTFBTVUV0TklsZzNpSGg0TkhxMXhWME1NNWNrank3NXF6Q2t1UEJfZFdudDNQcm5rc21LYldsYmFWQ2hYR2dFNUhBRkhSWHo5VlJyUVE?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn32",
  "name": "الوطن",
  "handle": "alwatan",
  "text": "أمير عسير يرعى توقيع اتفاقية تنفيذ مطار أبها الدولي الجديد بطاقة 13 مليون مسافر",
  "posted": "2026-12-24T14:01:54.000Z",
  "url": "https://news.google.com/rss/articles/CBMi_AJBVV95cUxQSEgxWl9oOUZUT1dnTVZfMmczeEpXS2g0R05LaTNqZzJlc0lfcFJlckoxV0xydVhZNlNqR2QzbXRvQmpMenpVRHdzb3RGYzlZdDNXMmdSODVyUFVoeE02MlBRR2NzUXYtdDRFb3NiV2JpRmU3UnpmQzc4LUF0QlJkNkxvY2xBUW4wZ2FMWkRHWkR0dVJVdlc0alBpOHVva3BucS1tMHBOVXdEUkw3aUtCRXE5TEtqQWJpamctTTFVdFdtdUY2SVhLZUZVMUxESFJBRVFNVEpkb3R3eEVER1lEUjVfbUc2NXZJYldQVTBpSzNCS25qdmN2Q2s4ckFQOVRDMzNubk5lRFBVdEhDWEEzREVjMW1ieFZLdUR1ZHFpRWVFeldyZzZwa0RvOVpPY3hCQVhTZ1lSQktSZDRwZWpaa054NW4wUHd0THFoTG8ybUtzVXVoclVISUhfQ2U2ZDNhd1lNS2F2YzUzdXBjUG5ZcmJ6dVdXbG1zSXdtWg?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn33",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "ضبط مقيم هندي لتفريغه مواد خرسانية في منطقة عسير",
  "posted": "2026-12-24T04:01:46.000Z",
  "url": "https://news.google.com/rss/articles/CBMiRkFVX3lxTE5VSnNYTURqTTBXZGlVZm51Q0FreGFYZ1BDQXktalM2dHRGN1Q5c09yNjBQMFhrNmZTZXphWGttd2RBa0drdmc?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn34",
  "name": "الشرق الأوسط",
  "handle": "aawsat_news",
  "text": "رسمياً... الكرواتي تيو بيريجا مدرباً لنادي أبها",
  "posted": "2026-12-24T10:09:04.000Z",
  "url": "https://news.google.com/rss/articles/CBMijARBVV95cUxNWjRkeDY3MlZpTHVKZlUyaF9raGl0MlpmY3JYa0x6WUhaSF9FVXpEdVVaWWlzQWd2UXZiVGFiMjhQMkRoTnFVWkhPa0d1WjJoUkxmT0psWllZdF9BRzdhX0FGMjA5bXpScHVELUQ2UjJvUFNLc2JwMzF3cDZtQ0J2QnpwbFlCbHNiUFdHWmZiam92RXg0OUZZTkQzN3pDNy1YV3NDcW13SzdDd2pRRW5kb3gtbDlxX0dxTWNiWlhwRGlhQk5vUXNnT3E0NHJiM2ltTzVUOUhDT0dGOFNJOWZ4NXNlZjVjTjYxMDBCSFllNjZBOU9EMmZwT3pxUWR3NDBiSDFzalJtOGgxVjJSRUFiRzRhZWk1MFRmZEx4ZnlJS2NlZWNYX3JJbjQyZUF2cUFBcTZuRklubFFXbkhGLWFCdVVjUlRrUFFtbzh6dzFBMWppOHFMd3l5eTlWYXZRLW9lM3pId1Ntc3dMNUlxM255WnlLUm1BWHdnY0FONUV2WFlIU0dMV3NYNnZvRkF0bE9NWFQwa09sbEpRSXdpY3ZOdm5xSzhRZmdSam1kSndkVWYtYUhRUWIxYk9PODhFa2t2T0FQRFJrNTJsVW00NDJicEl1MGRodXBnSHhJOUhHUXc1Ml93UXFOTWxNRnJxbjUzbUt0c1F6S1hwdVRPblhxbHVhVUFVSnNHMVlwag?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn35",
  "name": "كووورة",
  "handle": "Kooora",
  "text": "فيديو: يحدث لأول مرة.. اشتباك بالأيدي بين ثنائي الهلال بعد الفوز على أبها",
  "posted": "2026-12-17T18:41:16.000Z",
  "url": "https://news.google.com/rss/articles/CBMiswVBVV95cUxNaFdnQUd0MW9oY0NNSURwbi1QWnRoRkFZR28yb3c1cHBTN2hITGd6U0NqYWYzTkxoaFctbVJZdy1GYXR3ZGZEaUMtb2xDSFoyeGVxWDJYcTJtZmQ0T0tOaEdOU2J2YzVjaWxlNUhFRTFsNWtCYXlXdklNLVUzV2JPMmVQNGZGQ2tRNm9qbWxuSHFobXNzTlBSWXpPekxEREd2QVdEd3RqeldDckphaWhvN1IyNVUxLUlNbS1mdllubS1FdDdqZ1k4dV9SWTJYRVVPUDJha1Y2S3lmXy1XWE81dkNRWktvT2Itamt0WlppQTF2dWhYZEM0UlgxN3prZWhEVEFzYnR5YkRGLXlVRUZJWHl5SExOeTA2bHJVWjNTQjloTkE3d2lHTEJKQkM3MjRDVGlVODhyNVA2LWNPcC0tUWU3ajRxU2dSUm9MYng5YnVSaDdmRDFjUTJpQ2RvWWkzNFdkOFNlZkJmMGNyUXpKMHlteHE2eTdkM3lna3Bzd2hYUjJud19ENXFKVGh2VVRVSnhxY2djWDRYeVo5ZWxYMTJfOUJlVnVFZi1pRi1pS24ycjk3S0JiM2IxWXl4ejE4VlBMZFpuaktWR1pLdnUyd2xXMVktUUJsUVloZGhxN0NRRUdSWTF6Y1J4eUlfb1F5Vzl6aG5GQnZMZUpENzZKZHdtQVN3Zkk3Q0o1U3BSNldWd0NFMFQ4TnhnSUk0ZDVxdEhZai1idTBJX0MyVE82ZHQ1azhmWW9aNTFpNHBPZlhjRUR4cVkyNk5UMkd0VzJISGxDYmNmeXdSZHJtMHY5ZllVOHZmbXRuUjFKYjlST1NhZzNmSUhkS3NPZDB5RjFNMjBQekN1ajg1bDhHdndCZUVrQVI1X2JfS3RKQ2NiM21UejAyaFdONkhDakRRbTBmakdV?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn36",
  "name": "واس",
  "handle": "SPAregions",
  "text": "رياضي / الدوري السعودي للمحترفين: الهلال يتغلب على أبها بهدف دون رد",
  "posted": "2026-12-17T18:37:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMiRkFVX3lxTE1DWU5GOFRfT0dicm5mUlRfSmJUdVVKRUp3cHY5UldDa2NqRWxtR3NlcUxTWTFWbHJSNHhqS0tfSWxHYXBtUUE?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn37",
  "name": "winwin",
  "handle": "winwin",
  "text": "بث مباشر مباراة الهلال وأبها في الدوري السعودي 2026-27",
  "posted": "2026-12-17T15:03:24.000Z",
  "url": "https://news.google.com/rss/articles/CBMi2ANBVV95cUxQYWhlMGJxNmpfODhLRkFYVWxnMVloMFBFV3ViM2VTQnpxb3Z5XzBpelY1TDQxV1RNSUxZOExYU0xlVGIzeWotckhuM0w2TzZ6cVFJbnVrdUtmeGU5MkZwMUpLS0FheEFoNzVYNFJCVzJmYU82amJwaDE4YlN5UnR3NlBLR0cxcGEyM01VOFhJbURpenBieF9KMnJIQVNaMjNucnlVWlRzLW9WMENSQ3AtRXlnWFJzall4SWxDUW5UOE9QV2FhS2ZBRWVXam10OE91MDk2RFZXZXpfZGw4MlpYR1ZFN0RoZW9paWVicXF6OUlScENCSDVpbU50T0NmRkJnMG9oUEZTM2M1VGZLakE0TE1QSUZFSVlDUENkUm1hd2tzVEtCVk9HM0pkeWViUUlYRHNNVVdNOTJpYk5JYl9LcEQtNndDOTBlODQ3VnpFNTRUX3BEX1BldHlEZzE1cTNaM0kzdDJrcWpsLUJ2ZXlDNklqV21OalZJa2FZMXNzOXo3Nm9MbTNuVF9NcjdqMDFiUE1SdkVLTEZodEp0RGlTRTdFWE1HRWZVRHlNd3BmcWNxc0RwTTVBY0dTSkVZQmR1bGhfR1VVbVFkOWs0d2ZTZzBoNnNlQmgz?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn38",
  "name": "الاقتصادية",
  "handle": "alekhnews",
  "text": "\"أردارا\" توقع اتفاقيتي تشغيل فندقي مع \"هيلتون\" و\"ماينور\" في أبها",
  "posted": "2026-12-18T07:43:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMiswRBVV95cUxQUmRkaWpXNDZoQkMtNjdMM2RPVk90VWt3ZDBaSE9JZHZ5eG5EekxVcHdOZnBCcUhfeGZfem9xeG9LUzRHeXZOS0d3bVRDR0tTNktaR214clhHeS0zQklIb3Ewd3Q1VXBXVFNMbW5rQXdFaW84NVdDSVplelZGWjZIdlJsaUt5ajUwZlMzWUREa05MT0pxc0hvVll2NHg1SUZMbVlka1BoQXF4aHBCV2dRS3JFTG1uNzd0ajhTaXdaMnpNTG01eUxRa25xcm1FdDA2YlJ0cWZQX0lIWFVvcUJpTXNjMjhXQTFwUnJPSWg2RDBjVXlaRl9UcGVWak8tcTVZS0dHcDlSelNtZms4MkNfM0dqM2p1LUlPanhuUXRrbjlCUzBleGtwTUdJRF96a0RiZ3pQbXVZV0dhcFAzSDFIODR3aXQ4aWg1ZDV4TUZnc0xMd3VoZjJURTNXWFp2Z3diWW9lMlVoM0pTTGNweUEzc1lYakJOUjJpTVRsUUtGTzVEQUZBeXl6eHNuMEVZbVNGOHl2aVBHX2MyUWdpZTN2NWI5LUNXQVlyQTU3M3hjaFFTNHdyd08yaVEtVWdHc0pWZGwxT2tRRnZGdW85RFh3X0UyemNhUkFnOGphQ0xIWUZyeXZrTTFqWTJtN0JDekF3SXlSWFYzSHN1MVA1V1JCcjhDamlsQjcxRXVuYy1XemlhZElwakVENUE1LTBUdXJHSXA4LUhQWF9ZOFNqMmQxbTRUOA?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn39",
  "name": "العربية",
  "handle": "AlArabiya",
  "text": "فيديو.. شجار بين لاعبي الهلال واتكينز وسمرفيل بعد مباراة أبها",
  "posted": "2026-12-17T18:02:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMi8gNBVV95cUxNbDNiajUxcmtiamN5TFlVMTZJNnBmdkF6T21PRWNHV2NvZVJKbXhnMm1uR3M5dHA5T1lOaldPcmRCTHJNMWhtZ0tmUlRmTTFiOV9DMXRhNkxrQXNwSEpsdmlnSXVmNTUydDJuQVd3UzZMekdRNzY4RFVPTDRCbW5yMkxWR28yZnlqTHFXY0lKZ0FXaUl4a2hneC02WGhVbV9GVWZ1R2hnWkpZOFFjeTlyczRpTm1NamFvOWxuTDdtU3pYMFFjNWhMSnVKZFZvWU16OFhvbFZza2Q4T04yYk1TS21CUEhCVmlZUTBiNzJ3MFdhVWU2alJRR1liblVXZURpcEdZLTZEbWoxZ3VtV19pbzZURC1JY2Y2czBXSWZTMS1HOEVISWlvaVBFN3draGVnaHYxWmJVeTFrMzI3OGtoZlVyd2taQnQ3bG15bGVuZnJHNGxxTHptYmhJMnJPaDZaY1dtcEh6ekVmdGdZa1RiS0g1V2trVUhIVUZOMS1jMWhCVGFBUG9mVm5fNlpqRk9mSllyeHlWV0NPVlI4dVFva0U0WU1YOG5SSkZHZG9SNVo5NWZYa1R4TUhCamJXbS1oWEwwSThuQ3B0VWVtUkJpX01SR21hVWhmNEcxYWpiQ2VTNkNmLTNQeUlKTTlfUGVtemc?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn40",
  "name": "عكاظ",
  "handle": "okaz_online",
  "text": "بلدية سراة عبيدة تفتح وتمسح 20 طريقاً",
  "posted": "2026-12-20T16:10:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMiUkFVX3lxTFBULU9lMGFUTTEzX2o5ZE9PQ3ZrUk5TMW9ZYkdSakRrTGM5M1FmNzd2OFBaRS02ZXBISmIxUFhPVGozZ24xZzdlQmZXSlVZNDFidmc?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn41",
  "name": "الحدث",
  "handle": "alhadath",
  "text": "بلدية سراة عبيدة تزيّن شوارع المحافظة ومداخلها بزراعة أكثر من 1700 شجرة",
  "posted": "2026-12-24T10:22:45.000Z",
  "url": "https://news.google.com/rss/articles/CBMipgRBVV95cUxPSkVDZ3dwR1JXOGUtejJKZkpyRUtCZVFGVGp2US1XZEtFSXN2Mkd1Z1VrMDdMa09MdG9oLUpQb1Jub05HaWs2UHo0dmFNYlhnOS1zYmR2RWZrMXd2R0d1WG5WR3JTN1VSMGhEVXh4cHpfRUNScFpFMWZhaGtBSjh3OE9uNjJIMFB6N1hzbWxkUld5Zjk1c1N3U3FwbEZUeG1mR0dxVE4wdkQ1SUdZNGthczBtRzVDVXBMc3M2U2JXNF9mM1hVUE5qOE1pSkstWEJIb1UxWjZ6ZFhtTGpFcHUza1VNTnRRTVBnd1VjV3ZjdFB5TzR0OWo1V2lEZWs2NWpkZFVORU5FUVBZVC1samhrLXBKMFBkYnJTS1BNVFJyMmFEVjVUSFdSZHFYbTBOQ1AxYUlGWmxzSVJZRzBRRS1ZRGQ0Ti1rUkhMM3NiWFhfOU4xQlh2TnRCU0gzMXBWbWVFMWUxLUJmUXExYTQ0cFl6dXQ1dThGUDU1VEczbVBnVFN6eUlISk5ZcDJ5ZkM3ekY0RXJOajRSQndqV3RSNEQ1dGdPd2JsNlN5cUFMNE1pWDlBYnI5OGpvaGhjdFE2UGlfc28yQ2dEaVBOTi1PZy1IR2k5WmJoT2gxajRVU3pYdTNDc1U5dVhldUhoYUUtV3JuLTljbFE1ZER3cmRPcVh3QkhKdU5xSjcxTWVHNXZoa1dSY21ERGRUb1lPQ0NLM0E2UGU2M2hB?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn42",
  "name": "الحقيقة",
  "handle": "alhaqiqa",
  "text": "بلدية سراة عبيدة تفتح وتمسح أكثر من 20 طريقًا",
  "posted": "2026-12-20T15:58:46.000Z",
  "url": "https://news.google.com/rss/articles/CBMiRkFVX3lxTE4xbzlpT1JfaFN4WDNKOHNjMGljUnVfeUdxVTcyQ3dFNE82UnVUU2tPMW5zMVkwUnBHX1ZOYTJVNjhKSy1DekE?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn43",
  "name": "الشمال",
  "handle": "alshamal",
  "text": "ملاحقة مهرب بعسير تنتهي بحـادث لدورية \"المجاهدين\".. وإصابة جنديين",
  "posted": "2026-12-19T16:25:56.000Z",
  "url": "https://news.google.com/rss/articles/CBMiR0FVX3lxTE5hZlgtOHNycWVPQ1BWTTZFLTBBWndzRDdSaktYSkp1WV9KM29QSzdTOUNlRENlbDg2U1pnb1ROQlRiTzRSWThZ?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn44",
  "name": "الشرق الأوسط",
  "handle": "aawsat_news",
  "text": "التحالف: تدمير مسيّرتين باتجاه منطقة الرياض وباليستيين نحو خميس مشيط",
  "posted": "2026-12-21T19:05:49.000Z",
  "url": "https://news.google.com/rss/articles/CBMisAVBVV95cUxOS3VjOGhmM2xrRmVidjc1Z3YxQjIyd0ZuV0V5dko3b1NfdHZpdnItcnQ3ZFE0b0xFX2FoQ2NkT1hFVUFIbGZDWnZGVTVkUnhHVE4xM29JWmViTzcxckNmUi1RZ3RsMTVNb0l5SThGem5VcnZEUmFuZk1HWEh4QlZLQTFYWFI1SzdvUFozd25GQnBIcUZFQ1ZPU05YUGEwak1aVHBCYWRBQzdsZ3VaYkJUTHNnNm52eGE3cGhvbzR2WGhBZkM3Y3Zkb0ozNmJkMkFYVllfMk5DUVNzdm8yMXF1VXJvU3hRTWw2eVFobTcycUhtM0ZHWnR4a0czTXhmX3duUGxKZ1N3dXl5TVBxZy1NMWhKdGFLRkN2NzhiUkRxaFlFSHBYSWY4WHllQzlFNXBZc2lMcUR5QmZLWXhKQVY1SDhRN2d4WmRpajBpQWNOVlZFUmNNMjdCNWYzdUxfWkt1cXpOWnF3MGVlck5NZWs3M3l5cFJWZEVQaTVROFUtQmY4ZS1ULTV0SkNkWFVJVXpOczlVcTNNTnROWkxTT1c5SGN2YW1KZjhpNklDeXdNbWVOcERCek5PZHljamhEU2ZHWEtWSmotc2V5VjZkbE4tblplVEtNWWEzZkdQSmVsWXBHZDdOMWg2VjRaMWdLNkpQbmxfbWhOTjdpc3NRNVVqS3RCaHNLRjNJZko2c09ldmNjcmVhUGI3YTJfYlE2NS1NNGI4VGhTMU1ZZllkeWdXRUFjYjR2cWtWWlZEdkd1Mk5pWXhIVTZQZG13b1VON2l2cmVrNmhNRFF1cmdUclFDbm51S0lXQUZxNF94eUllUGtwQ1lGSDN5aURfWE1BbHNkUjI4NllUWkJ2QmRrenlNZFZfSkdPNU5ibFkyaWlSZUNLak1TYy12N2w0ZllSVGo1?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn45",
  "name": "جريدة الجزيرة",
  "handle": "news",
  "text": "إعلان بلدية محافظة خميس مشيط",
  "posted": "2026-12-19T23:13:58.000Z",
  "url": "https://news.google.com/rss/articles/CBMiXkFVX3lxTFBxRW5BZnpqdkZTbm9pUm9KQk41ZS15Sl9RdmdxUURuaWRXZ3NEUWFzeWFXTWh2NmR5RkhzMGNLZ1VrTGctRDhBWUFaNDdPMUFjMDhPN3J0WFp5MDVYMHc?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn46",
  "name": "جريدة الرياض",
  "handle": "alriyadh",
  "text": "50 طالبة يطوّرن مهاراتهن الأدبية في ورشة بخميس مشيط",
  "posted": "2026-12-21T13:23:54.000Z",
  "url": "https://news.google.com/rss/articles/CBMiR0FVX3lxTE1YQVJER291Umc1UEp0TXJMTUZTUlZDSXhiUnlETkRyUjNPRm5CMDR5YlNNMF9mUnJsZkRhMkd6a3luMlVRTXZn?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn47",
  "name": "الشمال",
  "handle": "alshamal",
  "text": "بالصور.. افتتاح ” مقهى دوزان كافية ” في خميس مشيط",
  "posted": "2026-12-19T16:25:56.000Z",
  "url": "https://news.google.com/rss/articles/CBMiSEFVX3lxTFB3YmpWdzVvY3pZVmRDc0dPSGtLSkZfeUQ2ZFMxN0VuRDJnM2hGOHM4blRKWE56bFFDV0FDS3hnSVM5VW1FWFptOA?oc=5",
  "img": "",
  "cat": "asir"
 },
 {
  "id": "gn48",
  "name": "أخبار 24",
  "handle": "Akhbar24",
  "text": "تشكيل الهلال المتوقع لمواجهة الرياض في دوري روشن",
  "posted": "2026-12-21T09:59:08.000Z",
  "url": "https://news.google.com/rss/articles/CBMisgRBVV95cUxOS0Uya3d1V1RvbWUwUDd5T0lzbDNJbjJkM1k0cS04VmtnZzZOZHR2bk9ZZ2o2UXYwN1htWUJVRFJoNGNackRacmx2R3VybzVpbXNlbWR5bVRQbTE3NWhUNkN0TGRyWWdGeGthdzNMMkFVdHZjQVFnVldlSnYzaDRzVjYwTnczbHFGTmFBQkNDRW1ZSldGMDY0anhVTk12a21WM19nTnVzaDU4bks0emVJbEJFNXhuOGlOQnUtYnREbGlwVWFVUjUxVl9SUDBjVE50bnlvQkhzQ1RVYWszRE1iMm81RzdkWDZFQXF6M1Ryb2NPdm5hRlpSYkNORWtDbVdlTmJBZnN1Wm4wamFCZFE3ZmNfbG9mNzc1UVNJbENFN1VMdVdSN2RqNmFUY0RWdHJXNGtqMjJ5TFEtVlo5Z3VXTUlScFY5emEtVVdoWjNzWDM0QWpPYlE0UElYM2NsLTdZdjVKMy1BbWZ2dGpTc0ZGRkVuSUFtck54dk56ZjFPelhGY3cyeE5xM3dtSTZaOHpMaVplaS1MamVMM19VOTNCdVFVR1NxRkFTWWtfMHVqSWNBWEwyVEVZWkEtdGQweWwzZFY1MlcwdTRJWVljMkRieTc0anotSzFBZHJWZFBRWl93NGlQZ2RJZlF0Y2VvN2tYcHNBV2tQMkoxUk1kRkFiWDRfdm9rZ0tGY3k1bjcyOHR2NEZDTHNOLVl6eWlwbm5fdXljM3U3YldlbEJXRzJCY1Jn?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn49",
  "name": "دوري روشن",
  "handle": "SPL",
  "text": "الهلال يبتعد بالصدارة برباعية في شباك الرياض",
  "posted": "2026-12-21T16:51:36.000Z",
  "url": "https://news.google.com/rss/articles/CBMi_gJBVV95cUxNV0ZDUVVFYUNTRW5sZ3JsYXlCek42Vk9FRXpOanBLbXNPc1NtMmNOX0NxQjM3Nk1NVHVNTE5xLUZ0MXVJYXJScFVmQ25FUDhRcjhpSXFUdVQ2bzByenpTanRwM0ExWGFpZnJleUlYaTdOdFRLYnZGLTRJZ3A5OHEzWTR4MklQYV91UUJrTVZTYVF5cTRwN29YMlh0MTZFZWlCZXJYZi1xdTZNZEtnRkoxYjVqb0NfZVhCdWYxTEFrMDY1NDU4dk5oVzZJRnFrcGgxbWdaZHhrR3FieDNIc3RMNGNaeF9rN1d5NnY3eVZfdXBmTzQtZVhsRW5neHdOemZBbzBGODVWckNQZnQtamRZdGlNYmZfeS1HeWNuV3Q5LWN3U0paN3NOT3M3MU5SSU9XS25pelc1SjRVRUJiY1YzajhSa0pEZE1jaHMtSV9KNjdId2lpSl9HMC1CRDl5N2lkTm5vT0x6WUtOeGhuclMxUDBwLXpsb3FVZG04aUdR?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn50",
  "name": "الشرق بلومبرغ",
  "handle": "AsharqBloomberg",
  "text": "شركة بناء مغربية تقتنص حصة من مشروع يناهز مليار دولار في الرياض",
  "posted": "2026-12-21T08:52:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMi5gNBVV95cUxObUxvcmszRWoycEYxdDFyVjJ4QlJUMDF4M2hIeXc1WmltTWhuYUFPbTNseVhKUzBzUWwxcnRnSnhuZWtXdVd4Rjc4VGZVWE1iYm5kTlRFN3dBTUdTSk9MWTkxLVB2cmZBVHVQd1ozcDJtUWdlUEJtanUzeld5Y0VIUHMwZ2dkRVZWTmdVbXRFd295YVZPSTdvQWdqZFJzUHBqcTZZZEJMWVE5X3JvMFhZbi14cncyRks0NlhkdklrSmVpdUFlNFFTaXZ6Q19RSEVTRF9JVVpKa093cDNrVF94R1RodW9jOEJlMUhLYkozRXNQNE9vTzJBelFhZHhOMUJ4YUg4VXpzVnI4UUNPSFlrWHljOUNxaGRtMHlRSW50SHV6MnM2aU8wRWJNUURfVV9rU05fazRfRmFVMkxLelZiSWlzUnh2YVRHckpiSXh5RTQ3b0pjUVVFTmZQTEhOazliaEpfT1ZGbkpqMi1WNGNfNHMtRzd2cExfcHY3dl9oTjdrY3N1Nk9yLUdrWUM3eXZ3cnB3RnRjbXY2cjN3OExUUmhqTUhhejZKMURPSnVnYjU0bW5lbmFHbDM4Zmh2N3hTUjA2VnRQU3NWYUlVOXNKUDR5TVRINkpTeHlKRVRMY2VMb0VaWFE?oc=5",
  "img": "",
  "cat": "riyadh"
 },
 {
  "id": "gn51",
  "name": "العربية",
  "handle": "AlArabiya",
  "text": "\"الرياض ريت\" يبيع عقاراً مكتبياً في أميركا بـ 18.5 مليون دولار",
  "posted": "2026-12-24T09:05:02.000Z",
  "url": "https://news.google.com/rss/articles/CBMi1ANBVV95cUxPTTNyYUM1YktKU2VPR3ZWM25mdnZiSmFBeVVGSjI2enZjYWlaRFV4R3RObmlXME5EREdFMXVBUmVPTkNLM25wQ2k4WFBmM3NKc1I2Z1FVUTZDTi13UUZ6djJ0ZWctMVRyMzJzM3VBSzdKcEIzMkN2NnJKOUhJanhUWEVtQ2VyWUxSa2lCLUo0TG5WRV8wVjd6YUNfSUpFYllnQkxneTdmeC04TlZIb0xOaHlzV1phQkNQMWhpcE83WGduTHFJbnlWa3BzZVlzZUFZbm9zWVQ1TElQamNyOU5jZERidmRCN2ZNbjQyM01YN29xSEJORFB6MGJJVGM2NmVHaTY2WEhDR19DMUdFRXF4T2J1UkhaNXVTX2lON2RqRDhCS0NKRm9mdFB6ZDl3MUVqX0p3RFJ2T0FqeUg1Nl9YMGVjc0RxbHpUVHpZRGczU1J5NDZVUzBsYUwyampHeUthNFE1b0xhQmN2SlV0UFdhLVhZcHJNNzNSazUtR0lGdTdxSF9TZVItcU9wQkd3anVoOG9jQTRPczZWWFVsS193SHdtWGt2U2IxWW1UQTBpcnRSbWVqdVJVTEl2STh5allUZXMwcS1xTzJJZUtUMVFqd05VQkk?oc=5",
  "img": "",
  "cat": "riyadh"
 },
 {
  "id": "gn52",
  "name": "أخبار",
  "handle": "news",
  "text": "حديث المدير الفني \"سيموني إنزاغي\" بعد الفوز على \"الرياض\"",
  "posted": "2026-12-20T08:00:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMiiwFBVV95cUxOczJwZkg2NllvdklyY2lHVWpwcXB1TVVMTlZGSXpCaDlVeUN6SGVqdUdDSXVzOUt2YWJTUWlKeGpaaHk2VU1kVzR1b3QwbFBmMDdlY1REbUlZa3hfelI5alhkTXpNMWtRem10Sk13d3g1T2lUdnFKSkFaMVRMdndVSmNDQ1B1UkhKR3lV?oc=5",
  "img": "",
  "cat": "riyadh"
 },
 {
  "id": "gn53",
  "name": "واس",
  "handle": "SPAregions",
  "text": "عام / طيران الرياض يحصد أربع جوائز عالمية في تصاميم مقصورة الطائرات لعام 2026",
  "posted": "2026-12-22T00:26:12.000Z",
  "url": "https://news.google.com/rss/articles/CBMiRkFVX3lxTFBETkh2NmNNV1QwR3RkUzBaVHU5Y29zTFBXZzVDWGY1MDRleWxzeWV5RVRiR3VZZ1A3WHdFNFZLUExhdzRQaUE?oc=5",
  "img": "",
  "cat": "riyadh"
 },
 {
  "id": "gn54",
  "name": "winwin",
  "handle": "winwin",
  "text": "بث مباشر مباراة الهلال والرياض في الدوري السعودي 2026-27",
  "posted": "2026-12-21T14:18:54.000Z",
  "url": "https://news.google.com/rss/articles/CBMivwNBVV95cUxQV1FzTHRUR1Z4SmxJM3h0QkpEOEZiZXJIc0lNLXhqazlyTjBMd1VxUFRrR2pZTGZocVpzdjd5Zkh6MEtDZ3l5MmRZOFVGSUVHa2xobVk2eWdHTGZ2Z0UtVEtsRHh4OWdDQWYzTmVtTkxQMWFCd1JSMEZ6eVFwcU5NQXVfU3NjZVhRUHJIc19JSXh3SDJpWWJhRjRBM3VxaVV1bGpkdVNRZVJGdUFEbTdNal90cWQzVmN4cFEteHRFaGhiNy10OGZrSnpydy1mZ2dlWjZvbkRkd0pCYXdXVkRJVVZmcE15dFJGckx5eVl1djhUcW44bUhkNUN4UFd6ajFJTER1RlRqUnpqVmpCRENZOHdsYjlxenVwd0NhSFZTTXpQcnVNNm1PM3VHcjRMYVh5MzVYbWdWemxESlVoaXRnTDA1SWtBUk5aVGxiRDk0LXZabndlbXNTaEtOZmpjNmZEOGFUdFdXZ3ZLUlB2RVBKYmx5ejBCdlY5bENRa1EzcG80Q0UyVTB5dFo5Z0NZd3VHUlQyamhCaGxQRVhUU25hdWVpQno5ZXk1MUNmcmR6QjQyZVRzTnFNSHktWlBueWM?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn55",
  "name": "الرياضية",
  "handle": "Arriyadiyah",
  "text": "«سوق المزارعين» تجذب زوار موسم الرياض",
  "posted": "2026-12-20T19:36:49.000Z",
  "url": "https://news.google.com/rss/articles/CBMizAJBVV95cUxONEFCNTRCSjNZcnhOZE1lV0lsRmlzb3QxeTh1MGJuUEJPUHZiZzFpUWdYT0F0SU0zUV8xVVBwT0tISUU3b0Jqa1E5WVlqVEo5SmlfSTE1dEllRnZYdGdhVnRWcEU4TWk5SlNlNUp6VEJ1NE9pTzNsNHNfMkxqVmgyWWEwUERmSUtTdWRPODUxU1ZRd2NscElJRDFjNVA0eGIwamJRQWk0N19veW5qMXM1WjRpOWlUZlJHWG42SDE2ZXBjWmJUcDF4SU81WnJWaWZ6c0pnaHowdGp6X3hpb0FYY3k4WlByTmh1bGppcGY5LXhLa3dfT2ZQZ3NPZXZMWl9XNWlDWDlXOHI4WFV6WS14QXJwdHFqYkNOcFpRTHBIYkdqZl9kVHpianpGUE11c0QweGpKTVpTM0N0dF9rZWV2OVV1MTZGMWtwXzRJSA?oc=5",
  "img": "",
  "cat": "riyadh"
 },
 {
  "id": "gn56",
  "name": "عكاظ",
  "handle": "okaz_online",
  "text": "بالزي الصعيدي.. كريم عبد العزيز «عمدة» موسم الرياض 24 ديسمبر",
  "posted": "2026-12-18T18:53:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMiVkFVX3lxTE1PdXJXSlNINlZlX25GQ25VWFA2SXNveDJGbWVIZnZYZndIYlBUNWlLTk5CaUlJWi1VcVFMQzlmaGxwdUVRNE9VaFF5VmZsTXVVcnRzSEp3?oc=5",
  "img": "",
  "cat": "riyadh"
 },
 {
  "id": "gn57",
  "name": "جريدة الجزيرة",
  "handle": "news",
  "text": "«موسم الرياض».. حين يصبح الترفيه حكاية المجتمع",
  "posted": "2026-12-17T22:59:32.000Z",
  "url": "https://news.google.com/rss/articles/CBMiXEFVX3lxTE9nYUlTcTdLRFljSDdJVHQxdVNIT3NfYldwN3BsczZLZUlpdkR6aUh5dk1jWnlTY2s3Sm5ZSTFlQ2xzcnFTMUFQejh3RVRZNm1EaUluNGFXdWYwNkMt?oc=5",
  "img": "",
  "cat": "riyadh"
 },
 {
  "id": "gn58",
  "name": "alyaum",
  "handle": "alyaum",
  "text": "بالأرقام.. دراسة تكشف دور موسم الرياض في تعزيز الترابط الأسري والمجتمعي",
  "posted": "2026-12-20T18:00:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMiswVBVV95cUxNTWdMaDNQdHZJSHBkcHJkRFZmNVluXzFwYWpLM1l0eDhWMXo0Vmk1cHc1eEVNaFVYNEFpaDVScGdHNnc3ckJod3kwbFVCTVdTaFVGR0U5QXFSWmJqRUxCbkZGemNaVW1pSndkUndLeFBZTktTV2ZRVUI3OUFfOUxJbEdOZVRGWHVZQTZUNGdRN0gwenptY2g3T0Q2cW1zQW1qbkRvX0NjRnFocW9kUS1yQ2h6SWloeFBLM01WM2t1YVhISkdWU1hNcnc4UTFFX1hxUkJIaFp3RDhBejg1ekpuZWdHenQtU3lGTlF6WnRrcjQtdW1TWTFLNnJkSEFJU20xN0phX0lvZ0dlMjBUVEZFQzB2TGhYTWFfcVdfYWNNc3hSWWFGYmkyQm8zRGc1NDZtS2p3aDh4OWFPZVppMm9YdURQTGxqejZBVkFXcjlnV1MxblQxYlZRTkxBVDlLekVfQ0xhOG43Y3N6U2FmNFdTT3JqQ0NWYlFaaGV2Y05saGRNcTRDQ2V2eWt0Vm1XdkpYLXU2czFxT0lyZi1RYlZ5SmlJODFWMUhOVVY4YVo2em0tU1Jka2pVckRWeWIyS2o2OV9vaWcxdm9QbXVKWHZ5aUpfMkFJTWRENW93YWREbkJxQXNIRUNPcEFXU0N0T2Nmd0ZoSHVMUEp4WDBqblptU3p1bk5obnRTcTVJc2Q3ODZXWXFna0tIYzlFeHFDYzMzOE12Z3RlV0dHLXVhb0NXT0dJR0tVNEdMSUZhLWJwR1VkLVh5ejlYOTdzSm1FLUJFdGRMUTJjcWY5YU9VSEdjY0duaDJsMTFpR3RiR3c4OF9qcFR6V1ExaGNSN2dkd09ocXM3anFUZE4xVWI3YUVPVzc4ZkNUV3hLdjNlWVMyNFRpNEpVcHpOcHFVNmp3c0lQYmdV?oc=5",
  "img": "",
  "cat": "riyadh"
 },
 {
  "id": "gn59",
  "name": "CNN بالعربية",
  "handle": "CNNArabic",
  "text": "كريم عبدالعزيز يعود إلى موسم الرياض بمسرحية \"العمدة\"",
  "posted": "2026-12-19T11:28:03.000Z",
  "url": "https://news.google.com/rss/articles/CBMiuwFBVV95cUxNUVVuQmROWG1odGJOLVBLRjlUSkxMUkwyYTlwd2NVRmVScEN1Znk0WkhmNTdkUmMxS1Qyd05yYTQwUUVrLTg1Ymk2RjB6WXJPVkQ3VGJ2T1BSLU9pcGRIMlhEWnZQY2dqUDlUdHBkV05UUUw0TUNKVkd1TVFORVZ2aklJMW9EeVpRMnlHREhUOVpSTl9yaTdlVXduem5vaHlPQXYwdHN3OXZUa1FlMHBQNHEyTzJNS2FGSzg4?oc=5",
  "img": "",
  "cat": "riyadh"
 },
 {
  "id": "gn60",
  "name": "أخبار",
  "handle": "news",
  "text": "الهلال يطلق أول تطبيق رقمي متكامل في تاريخه",
  "posted": "2026-12-23T08:57:25.000Z",
  "url": "https://news.google.com/rss/articles/CBMifEFVX3lxTE9zbW1iMVBGalRRQ3VKS0o4RG04OG5wdmY4WVh5LTZyZ0RSVTlZSHQxa2pmUmMwOXdkVkd1VDE2TndnLWFwMFZuUDlMNzBKLVR2a1NRckVIRjd1d3l0d1ZYOXM4d2lXazJyeGJ3WGNtbW1tT2RoSEM5VFVRRHc?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn61",
  "name": "النهار",
  "handle": "annahar",
  "text": "ملخص وأهداف مباراة الهلال ضد الرياض في الدوري السعودي",
  "posted": "2026-12-21T13:57:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMisgNBVV95cUxPTzFqNlh3RWFkcHFqSXRkVUpWWUdVRjVrNldsTXBmczRXU1RGRW5oWmVocHdjN2cwUWZYclVlRkxVQVZDa3d5RGhGVmhsQ3NHNjE0Ynl5eDIxbDBCR2g2MExoeWdWdE52Y01DeEJMOEowbXl5U004aHVtMTVOdDByZ2NnNlN0c0RHVnNOdDlZeVQ2MC1fM1c1UERpcG5uVGwzOS1ZcjdCT3hCYjgzMURacGNnOWxGcjZLRWltWWV0MURTeXVSTnlMUW15X3NMRDRNQ3JuU2d4YkZTR0M4emNmUTljMHRyRFBrSHpNM1I3WU8zME1GbHZsSFlJdmZTVUVBVWtZQWhNNVV4UlplTEVLbG5zZUNOVzBORzZEVVFPVWExVmFYcld4R0pDZXJFLVNhZlMzOUpXaHBEWWJNT0preWdzNU8wajJmQzdJc25WNWZjaEZEMm9fbkhVc3J4Rld2UWtWdTB2SUFLSjBrNGZJcXplR3lYOTBMWFB4QUtVeTIzWUJ0LUhzU1NHS0RKLUlJaWg3LTFoMm5RcUNDVnFRTElPTTdjbXpuZV93ZjRmS0hEdw?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn62",
  "name": "الرياضية",
  "handle": "Arriyadiyah",
  "text": "رسميّا.. «ديل ماركت» ترعى الهلال حتى 2031",
  "posted": "2026-12-22T16:14:09.000Z",
  "url": "https://news.google.com/rss/articles/CBMivgJBVV95cUxQSl9YVzVYaDFiOXFPcGxabHU0dWN5emVyazVORUJQTW1rWUdwclR3RUd2OUZqbUF5c2I0WVBhNmdqbTYya0JUMmxDRURkd2xKR2RYcmgxbHd1UWdSdVVzZDRlenhibDNhdExndFBvZmgtZDhkeWtIM0VBSlZwR3gyR0tCRFIyR1VuM1BtZk5RT1FYUnpGSFVFZkx4YVFHclNJdDJ2TUV1dW5hamdYMzFwSVVGM2JzREFWM2JKSl9uWFNFeXl2ekZoSGJqUi1wRDAxaUxYUXNWaVgyQU8wRWJXRXFlV2JBck5CN3VoUHdiOGRGUFVRVllNNWJFQzdoeDVWbFp3djdzTEhvM0lqLXJ6emRiUl9DWTIwYjFGbU5EVzNnVjRUSEJxMXZKc1dpWU40aU1vTGgtcEROR0NYQVE?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn63",
  "name": "أخبار",
  "handle": "news",
  "text": "تطبيق الهلال الرسمي",
  "posted": "2026-12-23T22:10:17.000Z",
  "url": "https://news.google.com/rss/articles/CBMiVEFVX3lxTE9WanRPWVN5R2t3bG9pV3Vhc1J5dnAyWU1jNEFmY0dtWUJxQlliazJNYTNCYnh2TkpXa2htY2tmYmhQYklmMXJfRzRBLVpMcW56cEJibg?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn64",
  "name": "العربية",
  "handle": "AlArabiya",
  "text": "الهلال يكتسح الرياض وينفرد بصدارة الدوري السعودي",
  "posted": "2026-12-21T16:38:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMirgNBVV95cUxQQWxsVTd5UlVxVmM5SWVkLVlqV1gwUDhfWm5CNkxBcXo5SzVYN0pRa1Vpc3JrQWJsS0lXTHVIekFtOTR1R3ZqdG93cmR6X0gxVHYxMjdmWlpRU0NSWmtqLU5DcElsNzFCeU5LS214bkFtLUdLMjFWT3ktR1FPQ3pfZUVoTzZ2SVRaMEdLT3p2Zm1ZWWJMME81ZlRRck1aQkhxVVdITldaVmlVSVd4WmRlVkxRaFkxUHBpOHVTREpfcF9teGF2T1VQYkpwWEpqZFE3ME5VXzhCdHZOdFVJUzkwQXlRXzhYWEllY0FjSXA4aS1yWGQ1LXhsa1Nkdk9QT2h0Z3ZieTh4MldCME1EeWZxTFpHdUMxRHJuWXJLOGFHYmY2Yk16eEhmMzFONkxsRkl5MUxEdDJGTHl1V1YxeFhJQzdTWFROdVBHZ3pIaW1RZ2IxZ2liVkhHQkxVM3ZJUlpMdjFWM2RGcXBfc3R1dHNUV281aDJOVnZ4bWxzaHI5R2d2Q1dQTFN5MTlHY1c4WUxGdzcxb1dRRThUdDQ0Tlo2X0hkT2Z6ZDExZjBKZ05B?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn65",
  "name": "CNN بالعربية",
  "handle": "CNNArabic",
  "text": "اشتباك لفظي وفرحة عارمة لرونالدو.. أبرز اللقطات من تتويج النصر بكأس السوبر على حساب الأهلي",
  "posted": "2026-12-23T18:17:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMijwFBVV95cUxPa1pqb0tVbHZHN1RVdmtQYzFiQ1R3V2dvbDNrZFhEOEtSOUhvamR3aEFQZ0ZZZkZvVEtTNDZUN0x0VDV6SXFBbWJqSnV0M2RzMFBqb0NHdFNUT1gxWkJDNFl0eTRSSmVzOGtwMkdfWG84d3ROTnYxa0J0X19USzZzbWVNVUwyMHVqZXRNbTdOdw?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn66",
  "name": "صحيفة عاجل",
  "handle": "ajel",
  "text": "النصر يهزم الأهلى ويتوج بلقب السوبر السعودى للمرة الثالثة في تاريخه",
  "posted": "2026-12-23T18:05:08.000Z",
  "url": "https://news.google.com/rss/articles/CBMiR0FVX3lxTE1EM1RpamZPTlR3a29LWkdMTEdQVk4zaUxlWGZuakd4bGx1czZnQ1FyUTJEMFVsaVVKUFI2S0tQV1daZUgycmNj?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn67",
  "name": "الشرق الأوسط",
  "handle": "aawsat_news",
  "text": "كأس السوبر السعودي: النصر يهزم الأهلي… ويتوج باللقب",
  "posted": "2026-12-24T02:36:02.000Z",
  "url": "https://news.google.com/rss/articles/CBMiugRBVV95cUxQaU1fNjhRS1pNdmFoNjJFQkMtQnhJaU5xQnRaNjd0VDgwaXFOc3NpSllJWkVibjhkMVVWRG96cGNBTGdSbUJhdGV2MXhJQmx4dk1jQU9sdVQ1Y3FYYmtSU0FfUmFvaThpbk9LOEpoZEZ3S1Flcm5fS0VKZkhJMTl5SlBHRWs3b0FrOHVzODBHX21VUHVlSExKVE5mYm1aeUI3LUpUbFRHeVdKdTRybG9XM19La1drc2JQSWVPQnJPMVJYNHNVemExSFJvUGpBZHRma0V1ZFZBVklmendDbDBoS3V5UlN1dDBkNGZjM0ttZ2hOXzNoMTA1Z0NGTHpheTBLMFFtcFgyT3laTFNKck9fM25HYlJwQWVtYVhxN2xwWlJsQmFoRkc2aGYyeU4tcVkxeHBaUy1CNmRNUGRYemtSMkpxaVRZRUhsQ2VEZzNsYmx3RWdNRVd4ZGNLSkdBZ2pHOXh3RFl6ZTBHUGxZeDNCTHBfQmFaemE1dHgyRnd0dHVFQWRNTWdSUHBZanpzWElycFR4Slc4RzZnakt1bnVaUE92Y2Fkb25lTmdjblBuVUVvSXAtTkxDelM2andkTmR3ZkFoTC10Q1B2VXI0cXdZOWpzRXRqelFSMGdqN2xiTW5IYmw4YkNtOW4yUktFNDFJTXFBTVNjS1JyVkRIVDBYVUc2WHJIUDl3TjA4Z1ZwbnM4ZU5LMV9lcjFScm1vekZuSEU1M0c3WDVPZ2U4SWpWRExjWlRPeEs4YXc?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn68",
  "name": "winwin",
  "handle": "winwin",
  "text": "ملخص وأهداف مباراة النصر والأهلي في نهائي كأس السوبر السعودي",
  "posted": "2026-12-23T17:58:03.000Z",
  "url": "https://news.google.com/rss/articles/CBMimARBVV95cUxNaWxXT2ZfNk0tSHMzaGUtOFZBOV9EZlI2Y1pka3k5UjVLSUg1OHY0d19KN3o2ZS1meFhmNlFWWXhqNmRVeTRUeHhWUmxrcmhZNldzeERnOXpSUHhMX0ozSThkRDRNLVRPSFVYZDlxU3EtXzdkOTlLaTc4cE1tS2ZqY09BcEtqNXloYlBESGszemlHc0pMbWg5SFg4bmRfeGFaVUp0UXkzQWhabmtpWG9iZkNyYTZkM1hBWE9xY0FzeUszLV95c0w2ZUxtVVNRRmloQ3c3WFp6ODRneUxSRWo1NktrRWhmUmhZQV9hTW1ST2hLY3gyc183RWRYYTZUdXdFSklxYjVPeUxmVG16WWg3MXNxVnpjdmZCVWdqVkszaTFGb1RNb3l4VlZnV05ndjBnVVhibm5mVGZOcG4zMEtzTjRVLTdNYlNlN3ZvLWV2Mm44WVd2LXZlNm1ReHJ1bG1EY1ZUTzhwTlhlWGJkWFRXeGViZzFQNVZKRGdEbXp6VFd3Q2lGU1YzeEpvYkx6U0hyUWRMakJSMDN5QmdMQlJUMEx5Y3VsMXdZbU8xUHQxU0Q5SklyT0VjZS1Gd2xQdkswUXlNaE9FVnVIQmNQZHdfcWxnWll3VHpaRGduRFdzUnJhYjhHNi1oM0EzRUdsTnhmbGQxX1pBVGprV081RmVnOHBWaHU5eldnMFdBeVFWbVRkbThzaUdTcA?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn69",
  "name": "كووورة",
  "handle": "Kooora",
  "text": "صفقة الدرعية.. عوار يعقد خطة الاتحاد الشتوية",
  "posted": "2026-12-23T11:11:43.000Z",
  "url": "https://news.google.com/rss/articles/CBMi2wNBVV95cUxPcTdXWXhrV1g2MGZKS0RmMnI5WDJWUU5fS01USzNMMWVCY1dmS3JwQzlLcEc0d1VubzlXZ2dnU1VPNFhubkNpYW5RcFBKUEFuaFUwUnIwdllTTVduU29nM2pDZXpMZ01OSkxPeEIwcEJMYUQ4cEc1MG1kTzdyLTh2Y0lISnlhTWNzY2c4QlVoRm1aU0hubkN2VEsyQzRTVk5zVmFST092N3YyNURyVXMwRlBYVnlaak9kaUpaRGduanpCa0l3ZjFId3prbEZlY2JXTGF2S2Q4RVBnNFJXbzRjQ0s3dTFhQTExVDU2RW5hNTViN1FRWHdSVnFVY0NZb1FfMjNzRzA3bEg1dnFMdV9IbktlMVhDMVlnY2otMzR4R3hXSGVqZXl1S2hzeE5LNFZaaWRHYVY0MlpnbDZMYVpKbjJ0X3hJX0lONGJVZVMzRkY3Y0E5UlIzMVFwem56a25YVHRtX2x1R3RZQjY3emViMTBvUWhDdm51OC1IemZHRktKRnlVLVpuLS1YMjVtVEJheHY0bFJhNTBxYUdDdTF4YVZYN3dwYWZTenp4bUlUd3RFOW5pcWtqbUhuaGI5VDk3dmh6bGVfOFFxeXE5WEZfMDlqMmZ1N0tiNXhJ?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn70",
  "name": "صحيفة الخليج",
  "handle": "news",
  "text": "مشاهدة مباراة الاتحاد والشباب.. الموعد والقنوات الناقلة والتشكيل المتوقع",
  "posted": "2026-12-21T17:03:31.000Z",
  "url": "https://news.google.com/rss/articles/CBMiwwVBVV95cUxOVmtNX3ExVkpnOGp4a1hrMFhaYzdDXzdna0h4cHd2SmV5djN0cm5zdGVLd2g1emdXVGFWeTUxQzJJRzNIa29oZ0llZ2UxOThYRG04N3VTb18wTzFHMm1CR0Y4eVBzQ1VNakt2N0JvTkFLc0ZZTjlVSkduZ012TzEzQTZ3VTlOeFdNVlV2ZjlGcFZYVUlRdTlqNHBwZnhWWnlENHViWFNQa1ZqWWZPYVJpTjFXQUVfbDd2WHRFWWRnUlQ1RlJZalptLWZMZmJZc3VkVTRIcVU3OG5vUG1xTXl1R0pzRlJMdnZpam1FdW5YMmFvTGVZaTJEQzRPSGVNZEZ4ajJpMm56OVZtLWh0dWs1bGFoVUpsZERqeTBFQUIwZGNSblRPYUJCN1VDLWNhMm84VzJiMnExOFZBcGlJS2dMLXNxdzVSdG5pcW4wdXd1bFo1WXBEa1ItcERrMFUyNWkwdGZnajAxaWRNX01QMWlwT1NpYkxYRWVTWkZBenBRQmpHRnBqdnNQRVFYSmlTX1c3dk1rcFVLc21aRFR0aDhyTUlZOHd6eHVXNk5iQldxZ2c3S3l3SlVxYmhlbEQ3cGtCNmxzVVMxdDJ6bVNWaG16RE9VdTRreXJXbEI3dW45QndMTlltZGJzN21FMlFtdi0tbFNCZUFCSFQxMWdzcnk3a3BfM2xmR1ZGd3hVVUlIYS1VUEtDX2tkX3VqMTk5dXFzYV81MlVsblRJQkg0aElXZzdTa0pxdlpUaHRwbWNHNWgwSXo5d2Q2RkViRlkwaTN6Q3BHcndvLW1iUFEzNUR2R1N3Zkotal91cjZZY3F3Z2lrODNPWTM0YlNoRVktcmE1aXBFT1dERUVkY3lwZk9fckNhR3VTM2xhbml5ZXM5emRLakVEYXhKQjc4cExwU3NtVVg0dWZma0otcmxRRUt0SWtHaw?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn71",
  "name": "النهار",
  "handle": "annahar",
  "text": "ملخص وأهداف مباراة الاتحاد ضد الشباب في دوري روشن السعودي",
  "posted": "2026-12-21T18:59:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMi1wNBVV95cUxQbUJYMlBGMEtMZkFlMi0td1ctbnNoX2tianJPR2p1MFI1NGhPSVBjQ2RZUXBaRkQzaEIxUW9tLVV6RnVxbno0SkZ3TmxfZm4tbm9fTnN3UmdqeHBCNGVkaTFidjFNUmpJc08xLUs3UENmOUQwNjYxbTJFV1A2MkZrZF9RMDY5bjVrSi1Yak9wZ1BtcW9zSG50YnV0cEZ6TXdtLVRfalJXLV9pODZMcUJqSEpBX3FIUlRXNG16Q2I5anJicUtObDhMZXB2bFVTSFpZTVRIeHZUak5ZN1p5Qld0NThYalEwQkpEcE1KWnVhb2RIbHNEb245Wm9BTDJQY1FUcWs4OFl3N3lxM0hkUk8ycDlFZkpxS2VWQnJXWGJ2cjFxekVYYjVpXzR3dXhGTWpVZWRsR0lnVk1qZVJqb291TnJvS3dUZmdZc2VMak9aOTVTYTcxNklmVjBkTlRVT3paVHdWQ0R3MkNRcHJiQWU3bEpPZEx3MzRTalpUYXViN3FnaGU5dGZOY3A2WkpQcHVHV01MWlNxSVN3TjlnWElUN3pNdE5xQkN4cGJWSXRZckl2dTVZZHBST21zOXgtM25FLVZjZjdhQ19lcnlCZ3RJeW5vTWRpbk0?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn72",
  "name": "الجزيرة نت",
  "handle": "news",
  "text": "112 مواجهة وتنافسا متكافئا.. تاريخ نهائيات الأهلي والنصر قبل السوبر السعودي",
  "posted": "2026-12-22T16:30:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMiywJBVV95cUxPSEY5V2tINW1vam9SWV8xTWVVNzhXdHVDYUVTZ0JvRnc5MFNaT2YxMjBzUjdYeFBaaVVZZ3lnbVg2OFZpLWNSajFyVXhpaDFJSzVOT2dMZjVQYlgxbjRvRXItdTRrSWJ3UVg3czN2TGJUdzhmNTcwUGt2cVhaUVhYay1JLTJwY3NPaC1UN19ONUxzUFVNZlh3RklpTl94d1dYZTh6UUs1OG8zR0JfeU5nV1ZoUkJjbjM3S25HM2JBRW9vM0ZIOTY4aktMZTZiSzZjRnRyekFJZFZ0MktpZVJKaEVpRklnY1FlSDVzUjlNaFhNTHFDSFJDYnl2NUY1OExPMDVIMzVtUVFtNFAyWUtkS2h1SE5wYlVzVXRHNzZfdUY0OGN5LXpKYndoak8wc3BRMXI3STJGMEx2RFdtd0pKdXpXa2ZBYzZNdkxB?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn73",
  "name": "الرياضية",
  "handle": "Arriyadiyah",
  "text": "الاتحاد السعودي: بسبب الأهلي والقادسية.. اتفقنا مع بينيرو منذ نوفمبر",
  "posted": "2026-12-23T05:43:16.000Z",
  "url": "https://news.google.com/rss/articles/CBMilARBVV95cUxPX050WFdfbDZ4ZkUwTEROdVU3T2hVMWlRRDh4TjBxaDY1d3p6YjlnT3ZvaHpRN2NWRU9qbGFsaDVPWDZzdTVIOW42TTluOHNVZHhsTkMyZUpoWmNjUkwwdTFrd3VLMFN2OHNJd1ppNVNzaWZfaXM3LVc3WWVXdWRQRjVYdzI1d0xETXdVcy1jaEdhVnRzZGRoLVFmRmo4Tkszd2hPM2VLT29TajJ1OVNWbGkwZHVLUVBBbFNGNjk4NUFwRXRKdExlelhyRkYzTHRPY1h6SVJCTm9TMGh6SUZnblZKdzBFRl9oNUVTSXBmQllxWnc3Ujg2aTNzbTk3X2xpcW8yZGJZQUpRREFYUEJXS2tLZzBSNC1IdURHN1BhNTZZR2lCcjk1aHRiSHlxMmtJcjl2UGIzSGx0X0cyNWgzNVFZeWxndmlhMUtKSTNuU2JEQ0pEN25YV1BzamFKV1hOWEQ3RGU3Yl9OUGt6WkoxY3JvSlI0Y2NSeWl5cU0xWnBVOHNxR0FsWUZOMHJEQ2Jpd1hxNlpNbnIwOUQ5MVhqbzA2YlJNQTExOFIzTHJvUEQtWDBBeGtwaXNHSXRob21ZZXVWamxyQTRaQklxV0VTczYxN1V0N3VKRXktdFcxQVJ4M1ktSENGVWR5NFpJTHN0SVJULXo4ZHljOER6eTNqRUVZYWI0cllrelJ4NVNvMXNBR08z?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn74",
  "name": "عكاظ",
  "handle": "okaz_online",
  "text": "وفاة رئيس الأهلي الأسبق عبدالعزيز عبدالعال",
  "posted": "2026-12-23T12:45:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMiVkFVX3lxTFB1MUhHN2xsSWNRcmpFWGQxUENlcEx2d0NlQ0g0VW9LeTUyamVSTG5SN1htejkxbmhSa3pST1FnVnhPWktMWnRCYkg5ZU5JZVZ0NkJIaXJR?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn75",
  "name": "دوري روشن",
  "handle": "SPL",
  "text": "توضيح بشأن إخراج مباراة الاتحاد والشباب",
  "posted": "2026-12-23T17:09:48.000Z",
  "url": "https://news.google.com/rss/articles/CBMie0FVX3lxTE4yRmJncUtEaFJrMWxxSTctSE5TNU9paHpreEdKUDUwanE0eEpPRVRIanRMbng5VXE3SnZxSU1TTkhqNnNqMk5Ib2NsemxPRHNDZTh2WXNtOWU5SFlzMXNQS3hQU0R6Um5OT0VZYy1nclRPWWstOGxFX3BZWQ?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn76",
  "name": "أخبار",
  "handle": "news",
  "text": "الهلال يتغلّب على \"الرياض\" في دوري روشن.. والجهاز الفني يمنح اللاعبين راحة عن التدريبات",
  "posted": "2026-12-20T08:00:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMitAFBVV95cUxNdWZYRm1Td3V3RGYyRmlUWUEwYlY2YkJlU3c0eXJoVVVSRWZXa0dURk9JZkVEWXNLOEN4U1A1ZzZDSFlCb2Q1aFFacWVkeHloaV9NQTlRbGFTOGZTZnVHMUdUbmhxQTRvOEl6VzhCVUl0NTZsdnlrWlZfZGdzMkp6Z1pCYy1BWUl6T19CRDJhRnR3eHd5NEpFSy1YbXk3Y2FiRFFNZF9WVEZpMER3YkpOMEZxRUw?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn77",
  "name": "الاقتصادية",
  "handle": "alekhnews",
  "text": "دوري روشن يستقطب نجوم عالميين بـ 2.17 مليار ريال خلال 2026",
  "posted": "2026-12-22T12:18:40.000Z",
  "url": "https://news.google.com/rss/articles/CBMi1ANBVV95cUxPS2hyOFhDTUk3anBkcUlFT040eHkxSm10X2ZLNWpqSDdMbnJueXkzbzlDS3Z1WkpBckhmRnhnQWpNSHlNMHlLNTRzZ0ZaQnQ5THdxLUpHME9JWkJld19qcWNXTXRPc3V0WVlwbndPNldiUmRRdEpYOUliTVBVRURYaUVqWmI3UDU2ZzI5V3NsQkhqVHFhbVRlYy1vYVNEaEdwQ05sVmlvXzZqRTY0YVFNaE54aTRiX2EzekJYbG1Edk9WVVk0WWhIUXpHNk1aNUNNWTRtR2htSmQ4VmVvTWhBZVJCeFpzM0x3S0NHa1pVWGlUeWpDMDl2Q29iN2VFeUZqVVhyUkl6Y1pKeUlzXzc5ZE5Ec282dWljYUVodDJoWVpqWEUyQzFhY2M5V3FNcW5RSVZCZkFyY3V3a3ZiUW5JM3JVSGlMNFZueGVKazRzdmR4ajBYelJTQy1iVE9aWnpWQjR1VGlWZGYySmpUQlMwYjF2RHY0b2Z6M2MtQjZRVHpXajdIOEdKM1VJb2t2ZDgyVW83VzQtMHhyQ1Q1VDJKVEpCU2wyMVNScjlaWTExMzl4V3hXX29zNUttRmJXeW14NlFqaFYwOTh5aGVmMU8yZzUyWlU?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn78",
  "name": "عربي21",
  "handle": "21",
  "text": "الهلال يكتسح الرياض برباعية وينفرد بصدارة دوري روشن السعودي",
  "posted": "2026-12-21T15:30:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMi7ANBVV95cUxQYW9MT3NFNl9WMUktajBGeUJ3bktDbWU5ME9pdm1Cc1F2TG9aT2JaMmd5ajVqVU1SWmlKemxtOENwQjNJVmR1UXVJVEFXV2pVNzBJRVpDRktoNkp5VXBsMTc4Nkx2cHg1cEVCd0toZTd1N1V5cl9RbFlFenFKSVozM2dGRFNaZGdlaENlVzdXbE1sWmd6Q3luWUpjd3otb2syUjlPeWJhcnIwUDRZODRXSlhZb3FNZ2lxWGUzRG9mMUhBaHhzcUhxRXhrZkREajU3b20yRGpfMWdrOVNVSnlQT2hWajJGVVJtOVJzQ1otTWwxZUhUSUlSelVnSkJTUVEzZmF2V25ocE5xZXpRYkVqUWFEblJTWlBmLXVuZDZFSmRrcXJBdnZIbURaLUdNaXZfMFlDQ3FiM2lRem42dk1SRWZyZUpWc3dKaUNtNHk2MUdWSDRFMlpjZmdHOFFKX21LRTg0WVU1RnNkLTktTnRzRFNVbkJXVlFYZndoMkM5RDJXN0FRRWFWU1d2Uld4dGlnUGdkc0Npc3lTNWNjOU9FcDczd0t4NU5YU092TUJ2UlMweExXUUw2TXoxMlA3eUluOGZBSlIwTEpuV2paLVpRMFBQbVhKSVpEYjFwZFdhcGZ2em9rRFgwMnplR2g?oc=5",
  "img": "",
  "cat": "sport"
 },
 {
  "id": "gn79",
  "name": "الجزيرة نت",
  "handle": "news",
  "text": "تنديد خليجي وعربي بهجوم الحوثيين على محطة كهرباء بالسعودية",
  "posted": "2026-12-19T16:10:59.000Z",
  "url": "https://news.google.com/rss/articles/CBMi0wJBVV95cUxOVFBpSlM5NHJ2VHI4akY0dU1hb00ySWNHWndMd0RqVFkxTTc4eGVaME53d2JYZGdrdWlqWWN2emo3cjl1TUlySHlyUlNneU9EWWMxZTJ3eEt6aG43WV9XV1BIbXVudHBxZnhTcmFwTDV1NExzbmtobGw2QkhXelFBcGZMWkU1YVlFRmZRdzRxZTEwTFJkSmJyV0NTeGlEV3NfQS04LVVvTjZJTXNTQ2ZWNC1BdUN5WElkb0hud0ZISVlJNlZ6bVVMOVNBQmJXSVVGRDBoMmpNbjRKUzlObzJvRmk0WWdsMTZLakwzTmEwTE1aTXlqcHQtSnhRdFJBS3huUmlqdlczYWY3LXA0ZlZ2WUtpaTlQS3pPa1RtT1FtdmJpSnZvVXdYVFFZdUFuc25uZS1KTExva2M1SVFDWi1HRzZwVWZqR1NXb1BxM2JNMEt2OVU?oc=5",
  "img": "",
  "cat": "saudi"
 },
 {
  "id": "gn80",
  "name": "الشرق الأوسط",
  "handle": "aawsat_news",
  "text": "السعودية ومصر لتكثيف جهود إرساء السلام وصون الاستقرار الإقليمي",
  "posted": "2026-12-23T17:58:14.000Z",
  "url": "https://news.google.com/rss/articles/CBMijwVBVV95cUxPTGdHUkhJR3JtQzJKdk5vQjBGaG5YRWFaM1dweV85VkJEbmNHUmUtWEYtWmMtSG5HQVV4Y3VjbjFLbnhOQkY2UVhnd2preUxiRzM5cEdIS3Y0SUx2Tnd3N2R6YkkyZF9heFlBUjdQdW1DLWx2cEItRzZrcF9QbkRWQ1RjbXNCNi1IalpvdnVSR2NMaGFpbmRZakhxZS1wSWVuWnZhWVRCSFRDZVVNTS11R1BaTW9NWW5pSE5JRE1yYzJFSXFNemltQjZKS09JZFk5dVh4LXMyclNvQ1hNTVBOSEN0bllaUFVEQlhYZWg0eVU3QjV3bjlUTkJ0bEdndkhCXzJybTEyMjVOTlE1V1p2ODFGM0Y0cDByYVFMNXB0eXpxdVc5b3M2YVlaeXYwTURZR2pfYm9vaTcxMkhURERpQ1dMakRVVnhCaS16NkpIX3BIV0txTGRkVVZnam5EeDdVODFiRVpXUHZadDVscDFqSjVyazlNakZheGhGOFRhWjQ4TEhmQXFjMHZwUmtYc1lmY1NGNGlGU09YUWlhWnJCNFlKVlg1bWJJQUZnLWFGclVMN0duMU1hakl4Z0pUYWphTEtnSlZkZ0VPdWduVW92ZkNmRm1NaHVwVElzN3RjT1BJQ3NxN21QNzRZSlpLTFJfeE94cGwzZXpYRl8tY1pSd0d4VnFvUVRNYW5pRHh1OXpUM0ZlY1R4NWhKRHFJcjNxLXJJY3hiakl4Ym9YWV91NXZXZ0xYN01UYURfNHU5QmJYTkJhWVp1OGY5RTFXZ3RwRl9oNTNRRk5lLXlfcS1UQ3pWQzh4eXNQcmQ3VlVvZmVkWFJ1UHNyWlJTNGt3SGFfUWQwQ3Zkdm1HcXluX0k0?oc=5",
  "img": "",
  "cat": "saudi"
 },
 {
  "id": "gn81",
  "name": "CNN بالعربية",
  "handle": "CNNArabic",
  "text": "بعد الهجوم الحوثي.. السعودية تكشف عن حالة محطة الكهرباء في جازان",
  "posted": "2026-12-18T21:32:26.000Z",
  "url": "https://news.google.com/rss/articles/CBMixgFBVV95cUxQZnVHbUdiTF9VaW04Y0E2OThXNzhFTW1rZTlRWG1DWGxFWm9McWhlOGFnTndpdmJ0ek1vNmZCcWgtR1N5WkdMd3R0RXVRTklBc29rT1BJY1JHWnBWc3NnRmxkY0F3aDBnelNIYnhldlg0Ym5MUXZhaV9QYWxaWVhVRlFfUWlKbEFxalM2Wm0yWk5tREtqdDlBbjZrSHhfd2pxVGx0QkhINTR1RlB1Smg1OUh4Tmc1UUtGazlVcDdIb1FTYWRIMWc?oc=5",
  "img": "",
  "cat": "saudi"
 },
 {
  "id": "gn82",
  "name": "BBC",
  "handle": "BBC",
  "text": "التحالف يتوعد بـ\"الرد الحازم\" عقب استهداف محطة غاز في جدة",
  "posted": "2026-12-20T19:05:25.000Z",
  "url": "https://news.google.com/rss/articles/CBMiXkFVX3lxTE1zRktBaEY2Uy1wdVl3Vk9rLWhZaTNXTE9YaE0zQ0FmUDhVNC02OFdwb1ozdGs1aWdZdU1UcDhSdkZERkFtX3BldkdnZG11Z2pRZnI5bnByTC1lSHlJT0E?oc=5",
  "img": "",
  "cat": "saudi"
 },
 {
  "id": "gn83",
  "name": "عكاظ",
  "handle": "okaz_online",
  "text": "السعودية وتلبية احتياجات اليمن",
  "posted": "2026-12-20T21:10:00.000Z",
  "url": "https://news.google.com/rss/articles/CBMiUkFVX3lxTFBKM2twZF9fZmtpQm8xNWVKWVp4Vkp0SHI4WFN2OC01WnpEZlRKNXEzT1B3SWlsaWNWNllnUG5sZUluaW1WQTJLSVpRTFNmS0Uzamc?oc=5",
  "img": "",
  "cat": "saudi"
 },
 {
  "id": "gn84",
  "name": "Euronews.com",
  "handle": "Euronewscom",
  "text": "من النفط إلى الكهرباء والغاز.. الحوثيون يعلنون تنفيذ عمليات عسكرية \"نوعية\" ضد السعودية",
  "posted": "2026-12-18T14:33:23.000Z",
  "url": "https://news.google.com/rss/articles/CBMixAFBVV95cUxNalFPY1JwRElPRkdZWmRmdG1pY2hESURfT0pvdEVkM2w4YTYyWE8zb3hvTElBY2hUdzRxMVduSWNhNUFYMFpReUhlNllfSnVDWU1VckZDSnhyVzdVay02NUNHeThzemE0ZUdFeFdHN0U0M25BcVc5akw5Q3FwT1g1X2FsRmVHUGxVS3FjUDhwVG5XSzI5ZEE5TDhJU19qMHNKQjcxRlNxX1ZOc0NsemF2ZjNQeU5XT1pDQXdHaTlkVTZzaFRN?oc=5",
  "img": "",
  "cat": "saudi"
 },
 {
  "id": "gn85",
  "name": "الجزيرة نت",
  "handle": "news",
  "text": "التحالف يعترض صاروخا ومُسيرتين أطلقها الحوثيون باتجاه السعودية",
  "posted": "2026-12-23T09:09:35.000Z",
  "url": "https://news.google.com/rss/articles/CBMi0wJBVV95cUxQTXNQM3dCcU8wVFFaYkFVeExZYVVlUVVxR2FIS2k4V1VqUXFLdEdLZEhodi1fcVFvTk94OWlqVk1OY0EwYXlzdzlaYUZXbFJ4SGR3QWpwRy1kMVVfU3ZseGFldVJFSF96c01fcVFaa0JPMXFZeXdicjZRWkVlYWtrQ185NGg3cUY3X0hGUGhKQVFlTnJlaDVtOS03dmlUOElRakdEZlgxT0UzS2VmNDBJdk1Gb2dkbXUwN2tkR0NhS1ZMN2hlTEZBbWlJeEh0ZGdiVWF0QUhtUXlMSFJUUUtXdlFVMjBQU3ZrenZJVEp5a01QdXhWN1pBbEg4ZEZqd09pUjFIQVZETHp3Wl9yNWdvQTQ5ZENSN0FuRHdWMUNDZDlUWVFiTTdxbmVCQVNMMW40MVdwSDJDbHR2d2V1OHY4Y185VU93ZVY1SHB4T2dXMW5XdEE?oc=5",
  "img": "",
  "cat": "saudi"
 },
 {
  "id": "gn86",
  "name": "CNN بالعربية",
  "handle": "CNNArabic",
  "text": "الحوثيون يعلّقون بعد استهداف محطة الكهرباء في جازان السعودية",
  "posted": "2026-12-19T13:55:37.000Z",
  "url": "https://news.google.com/rss/articles/CBMisgFBVV95cUxPSUVBQWM4UU12bTNvRl9fSV9XU0FxWjFpV0tNaV9oNnVzWXdMTWdVSDZDMnVxelFhUWJUT05vTkJ2QnRJdmJwN0VFMDNUeFY3ZUVOb0R6TnBJRTNsMVBNUW1OVEN2ZVAtVWhHXy1KRmtEY2pZRzE4MlMyOVA4T0JuYTU2elhWbm9xNGdxb1FfenA4M1lwZVVqYjFNTDZHSHJOdlZDdm45QVFXTWpfdmR2MlJR?oc=5",
  "img": "",
  "cat": "saudi"
 }
];
