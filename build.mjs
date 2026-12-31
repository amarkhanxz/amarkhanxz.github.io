// Builds the website into dist/. Every .md file in posts/ becomes a blog page.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { marked } from 'marked';

const SITE = 'https://amarakram.com/';
const SKIP = new Set(['dist', 'posts', 'worker', 'node_modules', 'build.mjs', 'package.json', 'package-lock.json', 'README.md']);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const swap = (page, find, put) => {
  if (!find.test(page)) throw new Error('Template part missing: ' + find);
  return page.replace(find, () => put);
};

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
for (const f of readdirSync('.')) if (!f.startsWith('.') && !SKIP.has(f)) cpSync(f, 'dist/' + f, { recursive: true });

function read(file) {
  const raw = readFileSync('posts/' + file, 'utf8').replace(/\r/g, '');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return console.warn('Skipped, no settings at the top:', file);
  const d = {};
  let key = '';
  for (const line of m[1].split('\n')) {
    const p = line.match(/^(\w+):\s*(.*)$/);
    if (p) { key = p[1]; d[key] = /^[>|][-+]?$/.test(p[2]) ? '' : p[2]; }
    else if (key && line.trim()) d[key] = (d[key] + ' ' + line.trim()).trim();
  }
  for (const k in d) {
    const v = d[k].trim();
    if (/^".*"$/.test(v)) { try { d[k] = JSON.parse(v); } catch { d[k] = v.slice(1, -1); } }
    else d[k] = /^'.*'$/.test(v) ? v.slice(1, -1).replace(/''/g, "'") : v;
  }
  if (!d.title) return console.warn('Skipped, no title:', file);
  if (d.draft === 'true') return;
  const slug = file.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!slug || existsSync(`dist/${slug}.html`)) return console.warn('Skipped, that page name is already used:', file);
  return { ...d, slug, day: (d.date || '').slice(0, 10), body: m[2].split('\n').map((l) => { const v = video(l); return v === l ? l : `\n${v}\n`; }).join('\n') };
}

// A YouTube, TikTok or Instagram link on a line of its own becomes a video in the post.
function video(line) {
  const u = line.trim().replace(/^<(.*)>$/, '$1').replace(/^\[[^\]]*\]\((\S+?)\)$/, '$1').replace(/\\([_&-])/g, '$1').replace(/&amp;/g, '&');
  if (!/^https?:\/\/\S+$/.test(u)) return line;
  const tall = (src, name) => `<div class="vd tall"><iframe src="${src}" title="${name} video" loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div>`;
  let m = u.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:\S*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  if (m) {
    const src = `https://www.youtube-nocookie.com/embed/${m[1]}`;
    return u.includes('/shorts/') ? tall(src, 'YouTube') : tall(src, 'YouTube').replace('vd tall', 'vd');
  }
  m = u.match(/^https?:\/\/(?:www\.)?tiktok\.com\/@[\w.-]+\/video\/(\d+)/);
  if (m) return tall(`https://www.tiktok.com/embed/v2/${m[1]}`, 'TikTok');
  m = u.match(/^https?:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(reel|p)\/([\w-]+)/);
  if (m) return tall(`https://www.instagram.com/${m[1]}/${m[2]}/embed`, 'Instagram');
  return line;
}

const posts = (existsSync('posts') ? readdirSync('posts') : []).filter((f) => f.endsWith('.md')).map(read).filter(Boolean)
  .sort((a, b) => b.day.localeCompare(a.day));
const shell = readFileSync('google-maps-listing.html', 'utf8');
const ad = shell.match(/<section class="cta">[\s\S]*?<\/section>/)[0];

for (const p of posts) {
  const url = SITE + p.slug, about = p.summary || p.title;
  const when = /^\d{4}-\d{2}-\d{2}$/.test(p.day) ? new Date(p.day + 'T12:00:00Z').toLocaleDateString('en-IE', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const cover = p.image ? `<img src="${esc(p.image)}" alt="${esc(p.alt || p.title)}">` : '';
  let h = shell;
  h = swap(h, /<title>[\s\S]*?<\/title>/, `<title>${esc(p.title.length > 47 ? p.title : p.title + ' | Amar Akram')}</title>`);
  h = swap(h, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(about)}">`);
  h = swap(h, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}">`);
  h = swap(h, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}">`);
  h = swap(h, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(p.title)}">`);
  h = swap(h, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(about)}">`);
  if (p.image) h = swap(h, /<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${esc(new URL(p.image, SITE).href)}">`);
  const data = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: about, datePublished: p.day || undefined, mainEntityOfPage: url, image: p.image ? new URL(p.image, SITE).href : undefined, author: { '@type': 'Person', name: 'Amar Akram', url: SITE + 'about' } };
  h = swap(h, /<\/head>/, `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script></head>`);
  h = swap(h, /<main id="main">[\s\S]*?<\/main>/, `<main id="main"><article class="po"><p class="cr"><a href="blog.html">Blog</a></p><h1 class="s">${esc(p.title)}</h1><p class="ld">${esc(p.summary || '')}</p>${when ? `<p>${when}</p>` : ''}${cover}${marked.parse(p.body).replace(/<table>/g, '<div class="ptb"><table>').replace(/<\/table>/g, '</table></div>')}</article>${ad}</main>`);
  writeFileSync(`dist/${p.slug}.html`, h);
}

const row = (p, tag) => `<a href="${p.slug}.html"><span><${tag}>${esc(p.title)}</${tag}><p>${esc(p.category || 'Blog')}</p></span></a>`;
let blog = readFileSync('blog.html', 'utf8');
blog = swap(blog, /(?<=<h1>Blog<\/h1><div class="rows"[^>]*>)/, posts.map((p) => row(p, 'h2')).join(''));
writeFileSync('dist/blog.html', blog);

const home = readFileSync('index.html', 'utf8');
const list = home.match(/(<h2>From the blog<\/h2><div class="rows"[^>]*>)([\s\S]*?)(<\/div><\/section>)/);
if (!list) throw new Error('Blog list missing on the home page');
const rows = [...posts.map((p) => row(p, 'h3')), ...list[2].match(/<a [\s\S]*?<\/a>/g)].slice(0, 4).join('');
writeFileSync('dist/index.html', home.replace(list[0], () => list[1] + rows + list[3]));

const map = readFileSync('sitemap.xml', 'utf8');
writeFileSync('dist/sitemap.xml', map.replace('</urlset>', () => posts.map((p) => `<url><loc>${SITE + p.slug}</loc></url>\n`).join('') + '</urlset>'));
// Give the script and styles a new file name when they change, so visitors never get an old copy.
const named = (f) => {
  const [name, ext] = f.split('.');
  const out = `${name}.${createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 8)}.${ext}`;
  cpSync(f, 'dist/' + out);
  return out;
};
const css = named('style.css'), js = named('app.js');
for (const f of readdirSync('dist')) if (f.endsWith('.html')) {
  const h = readFileSync('dist/' + f, 'utf8');
  writeFileSync('dist/' + f, h.replace('href="style.css"', `href="${css}"`).replace('src="app.js"', `src="${js}"`));
}
console.log(posts.length + ' posts built');
