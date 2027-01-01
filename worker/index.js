/* Příjem poptávek z formulářů na konweb.cz a odeslání na e-mail přes Cloudflare Email Service.
   Vše ostatní jsou statické soubory. */
const LEAD_TO = 'kristian.muller99@gmail.com';
const LEAD_FROM = { email: 'poptavky@konweb.cz', name: 'KonWeb poptávky' };
const MAX_BODY = 20000;

const json = (status, data) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
});
const line = (v, max) => (typeof v === 'string' ? v : '').replace(/[\x00-\x1f\x7f]+/g, ' ').trim().slice(0, max);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function lead(request, env) {
  if (request.method !== 'POST') return json(405, { ok: false });
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json(403, { ok: false });

  let data;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return json(413, { ok: false });
    data = JSON.parse(raw);
  } catch { return json(400, { ok: false }); }
  if (!data || typeof data !== 'object') return json(400, { ok: false });

  /* Past na roboty: pole, které člověk nevidí. Poptávku jen označíme, ať se nikdy neztratí skutečná. */
  const spam = !!line(data.kontrola, 200);

  const web = line(data.web, 300), email = line(data.email, 200), phone = line(data.phone, 40);
  if (!web || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/.test(email) || phone.replace(/\D/g, '').length < 9) {
    return json(400, { ok: false });
  }

  const rows = [['Web', web], ['E-mail', email], ['Telefon', phone], ['Odkud', line(data.source, 100)], ['Doporučený směr', line(data.summary, 500)]];
  if (data.details && typeof data.details === 'object') {
    Object.entries(data.details).slice(0, 20).forEach(([k, v]) => rows.push([line(k, 200), line(String(v), 1000)]));
  }
  const filled = rows.filter(([k, v]) => k && v);

  try {
    await env.EMAIL.send({
      to: LEAD_TO,
      from: LEAD_FROM,
      replyTo: email,
      subject: (spam ? '[možný spam] ' : '') + 'KonWeb: nová žádost o audit (' + web.slice(0, 100) + ')',
      text: filled.map(([k, v]) => k + ': ' + v).join('\n'),
      html: '<h2 style="font-family:sans-serif">Nová žádost o audit</h2><table style="font-family:sans-serif;font-size:15px;border-collapse:collapse">'
        + filled.map(([k, v]) => '<tr><td style="padding:8px 16px 8px 0;color:#666;vertical-align:top;border-bottom:1px solid #eee">' + esc(k) + '</td><td style="padding:8px 0;border-bottom:1px solid #eee"><strong>' + esc(v) + '</strong></td></tr>').join('')
        + '</table><p style="font-family:sans-serif;color:#666">Na tento e-mail stačí odpovědět, odpověď půjde rovnou zájemci.</p>'
    });
  } catch (err) {
    console.error('Poptávku se nepodařilo odeslat', err && err.code, err && err.message);
    return json(502, { ok: false });
  }
  return json(200, { ok: true });
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname === '/api/poptavka') return lead(request, env);
    return env.ASSETS.fetch(request);
  }
};
