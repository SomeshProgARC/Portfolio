"""Builds the deployable site in _site/ (runs on GitHub Actions after every save).
1. copies the site, 2. compresses images, 3. pre-renders both pages so they load fast and Google can read them,
4. writes a share page for every blog post (so LinkedIn shows the post's own title), 5. writes sitemap.xml.
Every step after the copy is optional: if one fails, the site still deploys as it is."""
import json, os, re, shutil, sys, threading, datetime, html, functools, unicodedata
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, '_site')
SKIP = {'.git', '.github', 'tools', '_site', 'README.md', 'node_modules'}
DEFAULT_URL = 'https://someshprogarc.github.io/Portfolio/'

def log(*a): print('[build]', *a, flush=True)

def copy():
    if os.path.exists(OUT): shutil.rmtree(OUT)
    os.makedirs(OUT)
    for name in os.listdir(ROOT):
        if name in SKIP: continue
        src, dst = os.path.join(ROOT, name), os.path.join(OUT, name)
        (shutil.copytree if os.path.isdir(src) else shutil.copy2)(src, dst)

def site_url():
    try: u = json.load(open(os.path.join(OUT, 'content/site.json'))).get('siteUrl') or DEFAULT_URL
    except Exception: u = DEFAULT_URL
    return u if u.endswith('/') else u + '/'

def set_url(url):
    if url == DEFAULT_URL: return
    for f in ['index.html', 'tabs.html', 'robots.txt', 'sitemap.xml']:
        p = os.path.join(OUT, f)
        if os.path.exists(p): open(p, 'w').write(open(p).read().replace(DEFAULT_URL, url))

def images(max_side=2200):
    try: from PIL import Image
    except ImportError: log('Pillow missing, images left as they are'); return
    saved = 0
    for d, _, files in os.walk(os.path.join(OUT, 'images')):
        for f in files:
            if not f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')): continue
            p = os.path.join(d, f); before = os.path.getsize(p)
            try:
                im = Image.open(p); fmt = im.format
                if max(im.size) > max_side: im.thumbnail((max_side, max_side))
                tmp = p + '.tmp'
                if fmt == 'JPEG': im.convert('RGB').save(tmp, 'JPEG', quality=82, optimize=True, progressive=True)
                elif fmt == 'PNG': im.save(tmp, 'PNG', optimize=True)
                elif fmt == 'WEBP': im.save(tmp, 'WEBP', quality=82)
                else: continue
                if os.path.getsize(tmp) < before: os.replace(tmp, p); saved += before - os.path.getsize(p)
                else: os.remove(tmp)
            except Exception as e: log('image skipped', f, e)
    log(f'images: saved {saved // 1024} KB')

def serve():
    handler = functools.partial(SimpleHTTPRequestHandler, directory=OUT)
    handler.log_message = lambda *a: None
    srv = ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

def prerender():
    try: from playwright.sync_api import sync_playwright
    except ImportError: log('Playwright missing, pages not pre-rendered'); return
    srv = serve(); base = f'http://127.0.0.1:{srv.server_address[1]}/'
    try:
        with sync_playwright() as p:
            exe = os.environ.get('CHROME_PATH')
            b = p.chromium.launch(executable_path=exe, args=['--no-sandbox']) if exe else p.chromium.launch()
            for page in ['index.html', 'tabs.html']:
                try:
                    pg = b.new_page(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
                    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
                    pg.goto(base + page, wait_until='networkidle'); pg.wait_for_selector('html.ready', timeout=20000); pg.wait_for_timeout(800)
                    if errs: raise RuntimeError(errs[0])
                    snap = pg.evaluate("document.getElementById('app').innerHTML")
                    path = os.path.join(OUT, page); doc = open(path).read()
                    new = re.sub(r'<div id="app" aria-busy="true">.*?</div></div>', lambda m: '<div id="app" data-prerendered>' + snap + '</div>', doc, count=1, flags=re.S)
                    if new == doc: raise RuntimeError('app container not found')
                    open(path, 'w').write(new); log(f'pre-rendered {page} ({len(snap) // 1024} KB)')
                    pg.close()
                except Exception as e: log(f'pre-render skipped for {page}:', e)
            b.close()
    finally: srv.shutdown()

def share_pages(url):
    try:
        posts = json.load(open(os.path.join(OUT, 'content/posts.json'))).get('posts', [])
        site = json.load(open(os.path.join(OUT, 'content/site.json')))
    except Exception as e: log('share pages skipped:', e); return []
    os.makedirs(os.path.join(OUT, 'blog'), exist_ok=True); seen, out = {}, []
    for p in posts:
        t = ''.join(c for c in unicodedata.normalize('NFKD', str(p.get('title', '')).lower()) if not unicodedata.combining(c))
        base = re.sub(r'[^a-z0-9]+', '-', t).strip('-') or 'item'; slug, n = base, 2
        while slug in seen: slug = f'{base}-{n}'; n += 1
        seen[slug] = 1
        paras = [re.sub(r'\s*\n\s*', ' ', x).strip() for x in re.split(r'\n\s*\n', str(p.get('body', ''))) if x.strip()]
        first = paras[0] if paras else ''; excerpt = first.split('. ')[0].rstrip('.') + '.' if first else ''
        e = html.escape; target = f'../tabs.html#writing/{slug}'
        doc = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(p.get("title", ""))} · {e(site.get("name", ""))}</title>
<meta name="description" content="{e(excerpt)}">
<link rel="canonical" href="{url}blog/{slug}.html">
<meta property="og:type" content="article"><meta property="og:site_name" content="{e(site.get("name", ""))}">
<meta property="og:title" content="{e(p.get("title", ""))}"><meta property="og:description" content="{e(excerpt)}">
<meta property="og:url" content="{url}blog/{slug}.html"><meta property="og:image" content="{url}images/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../images/favicon.svg" type="image/svg+xml">
<script>location.replace({json.dumps(target)});</script>
<style>body{{margin:0 auto;max-width:720px;padding:40px 24px;font:18px/1.6 system-ui,sans-serif;color:#0b0b0b;background:#f4f4f2}}h1{{font-size:40px;line-height:1.05;letter-spacing:-.03em}}a{{color:#1740c9}}</style>
</head><body><p><a href="{target}">{e(site.get("name", ""))} · Blog</a></p><h1>{e(p.get("title", ""))}</h1>
{"".join(f"<p>{e(x)}</p>" for x in paras)}
<p><a href="{target}">Read it on the site</a></p></body></html>
'''
        open(os.path.join(OUT, 'blog', slug + '.html'), 'w').write(doc); out.append(f'blog/{slug}.html')
    log(f'share pages: {len(out)}')
    return out

def sitemap(url, extra):
    today = datetime.date.today().isoformat()
    rows = [('', '1.0'), ('tabs.html', '0.8')] + [(x, '0.6') for x in extra]
    body = ''.join(f'<url><loc>{url}{loc}</loc><lastmod>{today}</lastmod><priority>{pr}</priority></url>\n' for loc, pr in rows)
    open(os.path.join(OUT, 'sitemap.xml'), 'w').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}</urlset>\n')

if __name__ == '__main__':
    copy(); url = site_url(); log('site address:', url)
    for step in (images, prerender):
        try: step()
        except Exception as e: log(step.__name__, 'failed:', e)
    pages = []
    try: pages = share_pages(url)
    except Exception as e: log('share pages failed:', e)
    try: sitemap(url, pages); set_url(url)
    except Exception as e: log('sitemap failed:', e)
    open(os.path.join(OUT, '.nojekyll'), 'w').close()
    log('done')
