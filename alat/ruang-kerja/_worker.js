// Penjaga Ruang Kerja di Cloudflare Pages. Memeriksa login sebelum halaman apa pun dikirim.
// Username dan password TIDAK ditulis di sini. Keduanya diisi di Cloudflare:
// Settings, Variables and Secrets: PENGGUNA dan SANDI (tipe Secret).
// Kalau belum diisi atau sandinya kurang dari 12 huruf, semua halaman tetap tertutup.
const sidik = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
async function sama(a, b) {
  const [x, y] = [await sidik(a), await sidik(b)];
  let beda = 0; for (let i = 0; i < x.length; i++) beda |= x[i] ^ y[i];
  return beda === 0;
}
function bacaLogin(req) {
  const m = /^Basic ([A-Za-z0-9+/=]+)$/i.exec(req.headers.get('Authorization') || ''); if (!m) return null;
  try {
    const t = new TextDecoder().decode(Uint8Array.from(atob(m[1]), h => h.charCodeAt(0))), i = t.indexOf(':');
    return i < 0 ? null : [t.slice(0, i), t.slice(i + 1)];
  } catch (e) { return null; }
}
const pesan = (teks, status, tambahan) => new Response(teks, {status, headers: {'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', ...tambahan}});

export default {
  async fetch(req, env) {
    const kurang = !env.PENGGUNA ? "PENGGUNA belum terbaca." : !env.SANDI ? "SANDI belum terbaca." : env.SANDI.length < 12 ? "SANDI kurang dari 12 huruf." : "";
    if (kurang) return pesan("Ruang Kerja terkunci. " + kurang, 503);
    const url = new URL(req.url);
    if (url.protocol === 'http:') { url.protocol = 'https:'; return Response.redirect(url.href, 301); }
    const login = bacaLogin(req), cocok = login && [await sama(login[0], env.PENGGUNA), await sama(login[1], env.SANDI)];
    if (!cocok || !cocok[0] || !cocok[1]) return pesan('Perlu login untuk membuka Ruang Kerja.', 401, {'WWW-Authenticate': 'Basic realm="Ruang Kerja Multimedia", charset="UTF-8"'});
    if (url.pathname === '/') return Response.redirect(url.origin + '/multimedia/kerja/', 302);
    const asal = await env.ASSETS.fetch(req), r = new Response(asal.body, asal);
    r.headers.set('Cache-Control', 'private, no-cache');
    r.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return r;
  }
};
