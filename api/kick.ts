// Vercel Edge Function - هذا بروكسي سريع جداً وخاص بموقعك
export const config = {
  runtime: 'edge',
};

export default async function handler(request: Request) {
  const { searchParams } = new URL(request.url);
  const endpoint = searchParams.get('endpoint');

  if (!endpoint) {
    return new Response(JSON.stringify({ error: 'Endpoint is required' }), { status: 400 });
  }

  // حماية من إساءة استخدام البروكسي: نقبل فقط روابط https على نطاق kick.com
  let target: URL;
  try {
    target = new URL(endpoint);
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid endpoint' }), { status: 400 });
  }
  if (target.protocol !== 'https:' || !/(^|\.)kick\.com$/i.test(target.hostname) || target.username || target.password) {
    return new Response(JSON.stringify({ error: 'Forbidden endpoint' }), { status: 403 });
  }

  try {
    // الخادم الخاص بك (Vercel) هو من سيقوم بالطلب الآن وليس المتصفح
    const apiResponse = await fetch(target.toString(), {
      headers: {
        'Accept': 'application/json',
        // UA مختصر فقط — الـ UA الكامل يفعّل حظر Kick الأمني (403)
        'User-Agent': 'Mozilla/5.0',
        'Referer': 'https://kick.com/',
        'x-app-platform': 'web',
      },
    });

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      return new Response(JSON.stringify({ error: `Kick API request failed: ${errorText}` }), { status: apiResponse.status });
    }

    const data = await apiResponse.json();

    // إرجاع البيانات الصافية للمتصفح مع تفعيل الكاش في سيرفرات Vercel
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { 
        'Content-Type': 'application/json',
        'Cache-Control': 's-maxage=60, stale-while-revalidate=300' // كاش لمدة دقيقة
      },
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: `Internal Server Error: ${error.message}` }), { status: 500 });
  }
}
