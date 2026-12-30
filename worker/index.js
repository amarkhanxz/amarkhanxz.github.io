// Receives the contact form, emails it to Amar and adds a row to his Google Sheet.
// SHEET_URL is set in Cloudflare, not here, so the address stays private.
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const clean = (v, max) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/contact') return reply(404, { ok: false });
    if (request.method !== 'POST') return reply(405, { ok: false });
    const origin = request.headers.get('Origin');
    if (origin !== 'https://amarakram.com' && origin !== 'https://www.amarakram.com') return reply(403, { ok: false });

    let data;
    try { data = await request.json(); } catch { return reply(400, { ok: false }); }
    if (!data || typeof data !== 'object') return reply(400, { ok: false });
    if (data.website) return reply(200, { ok: true }); // hidden box: only spam bots fill it in

    const name = clean(data.name, 100).replace(/\n/g, ' ');
    const email = clean(data.email, 200);
    const text = clean(data.text, 5000);
    if (!name || !text || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) return reply(400, { ok: false });

    if (env.SHEET_URL) {
      const row = { name, email, phone: clean(data.phone, 40), want: clean(data.want, 100), details: clean(data.details, 300), message: clean(data.message, 4000) };
      ctx.waitUntil(fetch(env.SHEET_URL, { method: 'POST', redirect: 'manual', body: JSON.stringify(row) })
        .then((r) => { if (r.status !== 200 && r.status !== 302) console.error('Sheet failed', r.status); })
        .catch((error) => console.error('Sheet failed', error?.message)));
    }

    try {
      await env.EMAIL.send({
        from: { email: 'form@amarakram.com', name: 'Website enquiry' },
        to: 'thisis.amarz@gmail.com',
        replyTo: email,
        subject: `New enquiry from ${name}`,
        text,
      });
      return reply(200, { ok: true });
    } catch (error) {
      console.error('Email failed', error?.code, error?.message);
      return reply(502, { ok: false });
    }
  },
};
