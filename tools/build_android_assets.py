"""Bereitet die Web-Oberfläche (public/) für die Android-App auf.

Ergebnis: android/app/src/main/assets/
- index.html: lädt zusätzlich local.js (lokaler Speicher statt Server) vor app.js
- style.css: light-dark() in klassische Regeln umgewandelt (ältere WebViews, z. B. Chrome 113),
  env(safe-area-inset-*) durch CSS-Variablen ersetzt, die die App aus den echten Rändern setzt
- bls.json (Bundeslebensmittelschlüssel), vendor/zxing.min.js, Icons
Der Service Worker und das Web-Manifest werden in der App nicht gebraucht.
"""
import os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from ld_convert import convert  # noqa: E402

PUB = os.path.join(ROOT, 'public')
WEB = os.path.join(ROOT, 'android', 'web')
OUT = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'assets')


def main():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, 'vendor'))

    # index.html
    html = open(os.path.join(PUB, 'index.html'), encoding='utf-8').read()
    html = html.replace('<html lang="de">', '<html lang="de" class="app">', 1)
    # Etwas kleinerer Maßstab als im Browser (passend zu MainActivity.UI_SCALE)
    vp = '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">'
    assert vp in html, 'Viewport-Tag nicht gefunden'
    html = html.replace(vp, '<meta name="viewport" content="width=device-width,initial-scale=0.88,minimum-scale=0.88,maximum-scale=0.88,user-scalable=no,viewport-fit=cover">', 1)
    html = re.sub(r'\s*<link rel="manifest"[^>]*>', '', html)
    tag = '<script src="/vendor/zxing.min.js" defer></script>'
    assert tag in html, 'zxing-Skript nicht gefunden'
    html = html.replace(tag, '<script src="/local.js"></script>\n' + tag, 1)
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)

    # style.css
    css = open(os.path.join(PUB, 'style.css'), encoding='utf-8').read()
    head = ''
    if css.startswith('/*'):
        e = css.find('*/') + 2
        head, css = css[:e] + '\n', css[e:]
    css = convert(css)
    css = css.replace('env(safe-area-inset-top)', 'var(--sat,0px)').replace('env(safe-area-inset-bottom)', 'var(--sab,0px)')
    css = css.replace('env(safe-area-inset-left)', '0px').replace('env(safe-area-inset-right)', '0px')
    assert 'light-dark(' not in css and 'env(safe-area' not in css
    open(os.path.join(OUT, 'style.css'), 'w', encoding='utf-8').write(head + css)

    # Skripte, Daten, Bilder
    shutil.copy(os.path.join(PUB, 'app.js'), OUT)
    shutil.copy(os.path.join(PUB, 'accent.js'), OUT)
    shutil.copy(os.path.join(WEB, 'local.js'), OUT)
    shutil.copy(os.path.join(WEB, 'vendor', 'zxing.min.js'), os.path.join(OUT, 'vendor'))
    shutil.copy(os.path.join(ROOT, 'bls', 'bls.json'), OUT)
    for f in ('icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'):
        shutil.copy(os.path.join(PUB, f), OUT)
    print('Assets fertig:', ', '.join(sorted(os.listdir(OUT))))


if __name__ == '__main__':
    main()
