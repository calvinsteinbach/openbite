"""Baut die PWA ohne Server (iPhone, Android, Browser) nach dist/pwa, für GitHub Pages.
Alle Daten bleiben im Browser des Geräts (localStorage), Lebensmittel-Datenbank (BLS) ist dabei,
Open Food Facts wird direkt vom Gerät abgefragt. Pfade sind relativ, damit die App auch unter /openbite/ läuft."""
import json, os, re, shutil, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB, WEB, OUT = os.path.join(ROOT, 'public'), os.path.join(ROOT, 'pwa'), os.path.join(ROOT, 'dist', 'pwa')

def main():
    if os.path.isdir(OUT): shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, 'vendor'))
    html = open(os.path.join(PUB, 'index.html'), encoding='utf-8').read()
    ver = build_number() or re.search(r'style\.css\?v=(\d+)', html).group(1)
    # Versionsnummer automatisch: Cache-Nummer ?v=N und angezeigte Version 1.0.N (Profil, ganz unten)
    html = re.sub(r'\?v=\d+', f'?v={ver}', html)
    html, n = re.subn(r'(<span id="appVer">Version )[^<]*', rf'\g<1>1.0.{ver}', html)
    assert n == 1, 'appVer nicht gefunden'
    html = html.replace('<html lang="de">', '<html lang="de" class="pwa">', 1)
    # absolute Pfade → relativ (außer /api/…, das fängt local.js ab)
    html = re.sub(r'(src|href)="/(?!api/)', r'\1="./', html)
    tag = '<script src="./vendor/zxing.min.js" defer></script>'
    assert tag in html, 'zxing-Skript nicht gefunden'
    html = html.replace(tag, '<script src="./local.js"></script>\n' + tag + '\n<script src="./pwa.js" defer></script>', 1)
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
    for f in ('app.js', 'style.css', 'accent.js', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'og.png'):
        shutil.copy(os.path.join(PUB, f), OUT)
    shutil.copy(os.path.join(WEB, 'local.js'), OUT)
    shutil.copy(os.path.join(WEB, 'vendor', 'zxing.min.js'), os.path.join(OUT, 'vendor'))
    shutil.copy(os.path.join(ROOT, 'bls', 'bls.json'), OUT)
    m = json.load(open(os.path.join(PUB, 'manifest.webmanifest'), encoding='utf-8'))
    m.update({'start_url': './', 'scope': './', 'id': './'})
    for i in m.get('icons', []): i['src'] = '.' + i['src'] if i['src'].startswith('/') else i['src']
    json.dump(m, open(os.path.join(OUT, 'manifest.webmanifest'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(os.path.join(OUT, 'pwa.js'), 'w', encoding='utf-8').write(PWA_JS)
    files = ['./', './index.html', f'./style.css?v={ver}', f'./app.js?v={ver}', f'./accent.js?v={ver}', './local.js', './vendor/zxing.min.js', './bls.json', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-192.png']
    open(os.path.join(OUT, 'sw.js'), 'w', encoding='utf-8').write(SW_JS.replace('__V__', ver).replace('__FILES__', json.dumps(files)))
    open(os.path.join(OUT, '.nojekyll'), 'w').write('')
    print('PWA fertig:', OUT, 'Version', ver)

def build_number():
    """Anzahl der Commits bis zum gebauten Stand. Steigt mit jeder Änderung auf main, niemand muss von Hand hochzählen.
    Ohne Git (z. B. aus einem Zip) gilt die Nummer aus index.html. Ein flacher Klon (GitHub Actions holt nur den
    letzten Commit) würde falsch zählen: dann wird der Verlauf nachgeladen, und klappt das nicht, bricht der Build ab."""
    try:
        run = lambda *a: subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
        if run('rev-parse', '--is-shallow-repository') == 'true':
            try: run('fetch', '--quiet', '--unshallow')
            except subprocess.CalledProcessError as e: raise SystemExit('Git-Verlauf unvollständig und nicht nachladbar: ' + e.stderr.strip())
        return run('rev-list', '--count', 'HEAD')
    except (OSError, subprocess.CalledProcessError):
        return None

PWA_JS = """// iPhone-Variante: offline nutzbar machen und Daten vor dem Aufräumen durch den Browser schützen.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
document.documentElement.classList.add('pwa');
"""
SW_JS = """// Service Worker der iPhone-Variante: App-Dateien offline, Updates beim nächsten Start.
const CACHE = 'openbite-pwa-v__V__';
const FILES = __FILES__;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Open Food Facts nie zwischenspeichern
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }).then(r => r || caches.match('./'))));
});
"""
if __name__ == '__main__':
    main()
