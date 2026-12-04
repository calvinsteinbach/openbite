"""Baut dist/OpenBite-Vorschau.html: die komplette Oberfläche als EINE Datei mit Beispieldaten,
ohne Server und ohne Internet. Gedacht als Claude-Artefakt zum Gestalten (auch am Handy).
"""
import base64, datetime as D, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, 'public')
OUT = os.path.join(ROOT, 'dist', 'OpenBite-Vorschau.html')


def sample_store():
    k = lambda n: f'@{n}'
    now = 0
    prof = {"name": "Alex", "sex": "m", "age": 29, "height": 182, "weight": 94.2, "goal": 89, "act": 1.375, "pace": .5,
            "water": 2500, "stepGoal": 8000, "macro": "std", "fastH": 16, "fastStart": f"@ms{-int(9.2 * 3600e3)}",
            "fastLog": [{"start": f"@ms{-2 * 86400000}", "end": f"@ms{-2 * 86400000 + int(16.4 * 3600e3)}", "h": 16}],
            "weights": [{"d": k(-21), "kg": 97.3}, {"d": k(-14), "kg": 96.1}, {"d": k(-7), "kg": 95.0}, {"d": k(0), "kg": 94.2}],
            "measures": [{"d": k(-14), "k": "bauch", "v": 108}, {"d": k(0), "k": "bauch", "v": 105.5}],
            "favs": [{"n": "Skyr natur", "k": 64, "p": 11, "c": 4, "f": .2, "src": "basis"}],
            "dishes": [{"n": "Frühstück Standard", "items": [{"name": "Skyr natur", "amt": "150 g", "kcal": 96, "p": 16.5, "c": 6, "f": .3}]}],
            "custom": [], "recentFoods": [{"n": "Haferflocken", "k": 348, "p": 13, "c": 53, "f": 7, "u": "EL", "ug": 10, "src": "basis", "code": "C133000"},
                                          {"n": "Banane", "k": 79, "p": 1.3, "c": 16, "f": .4, "u": "Stück", "ug": 120, "src": "basis", "code": "F503100"}]}
    st = {"profile": prof}
    for i in range(1, 16):
        st["day-" + k(-i)] = {"fr": [{"name": "Müsli", "amt": "80 g", "kcal": 420, "p": 14, "c": 62, "f": 11}],
                              "mi": [{"name": "Nudeln mit Tomatensoße", "amt": "350 g", "kcal": 780, "p": 25, "c": 120, "f": 18}],
                              "ab": [{"name": "Vollkornbrot mit Käse", "amt": "3 Scheiben", "kcal": 650 if i != 4 else 1500, "p": 30, "c": 60, "f": 28}],
                              "sn": [], "water": 2000 + (i % 3) * 250, "sport": []}
    st["day-" + k(0)] = {"fr": [{"name": "Skyr natur", "amt": "150 g", "kcal": 96, "p": 16.5, "c": 6, "f": .3, "s": 6, "fb": 0, "sf": .2, "na": .1},
                                {"name": "Haferflocken", "amt": "4 EL (40 g)", "kcal": 139, "p": 5.3, "c": 21, "f": 2.7, "s": .3, "fb": 4.4, "sf": .5, "na": 0}],
                         "mi": [{"name": "Hähnchen Brustfilet, roh", "amt": "150 g", "kcal": 164, "p": 35, "c": 0, "f": 2, "s": 0, "fb": 0, "sf": .6, "na": .2},
                                {"name": "Reis gekocht", "amt": "200 g", "kcal": 234, "p": 5, "c": 50, "f": .5}],
                         "ab": [], "sn": [], "water": 1500, "steps": 6400, "sport": [{"name": "Gassi gehen", "min": 40, "kcal": 188}], "note": ""}
    return st


def bls_subset():
    rows = json.load(open(os.path.join(ROOT, 'bls', 'bls.json'), encoding='utf-8'))['rows']
    app = open(os.path.join(PUB, 'app.js'), encoding='utf-8').read()
    base = set(re.findall(r'"([A-Z][0-9A-Z]{6})"', app[app.index('const BLSCODE'):app.index('const FOODS')]))
    out = [r for r in rows if r[0] in base]  # Grundnahrungsmittel vollständig (mit Vitaminen)
    extra = [r[:10] + [None] for r in rows if r[0] not in base and len(r[1]) <= 22 and (' roh' in r[1] or r[1].count(' ') <= 1)]
    return out + extra[:900]


def data_uri(path, mime):
    return f'data:{mime};base64,' + base64.b64encode(open(path, 'rb').read()).decode()


def main():
    html = open(os.path.join(PUB, 'index.html'), encoding='utf-8').read()
    css = open(os.path.join(PUB, 'style.css'), encoding='utf-8').read()
    app = open(os.path.join(PUB, 'app.js'), encoding='utf-8').read()
    backend = open(os.path.join(ROOT, 'tools', 'preview_backend.js'), encoding='utf-8').read()
    icon = data_uri(os.path.join(PUB, 'icon.svg'), 'image/svg+xml')
    icon192 = data_uri(os.path.join(PUB, 'icon-192.png'), 'image/png')

    html = html.replace('<html lang="de">', '<html lang="de" class="app preview">', 1)
    html = re.sub(r'\s*<link rel="(manifest|apple-touch-icon)"[^>]*>', '', html)
    html = re.sub(r'<link rel="icon"[^>]*>', f'<link rel="icon" href="{icon}" type="image/svg+xml">', html)
    html = re.sub(r'<link rel="stylesheet"[^>]*>', '<style>\n' + css.replace('</', '<\\/') + '\n</style>', html)
    html = re.sub(r'src="/icon-192\.png[^"]*"', f'src="{icon192}"', html)
    html = re.sub(r'src="/icon\.svg[^"]*"', f'src="{icon}"', html)
    html = re.sub(r'<script src="/accent\.js[^"]*"></script>', lambda m: '<script>' + open(os.path.join(PUB, 'accent.js'), encoding='utf-8').read() + '</script>', html)
    html = html.replace('<title>OpenBite</title>', '<title>OpenBite – Design-Vorschau</title>')
    data = json.dumps({"store": sample_store(), "bls": bls_subset()}, ensure_ascii=False, separators=(',', ':'))
    scripts = ('<script>window.__OB_PREVIEW=' + data.replace('</', '<\\/') + ';</script>\n'
               '<script>\n' + backend + '\n</script>\n<script>\n' + app.replace('</script', '<\\/script') + '\n</script>')
    html = re.sub(r'<script src="/vendor/zxing\.min\.js" defer></script>\s*<script src="/app\.js[^"]*" defer></script>', lambda m: scripts, html)
    assert 'src="/app.js' not in html and '/style.css' not in html, 'Ersetzen fehlgeschlagen'
    # Vorschau-Hinweis: Sicherung/Import/Scanner/Abmelden ausblenden
    html = html.replace('</style>', 'html.preview #importBtn,html.preview #scanBtn,html.preview #logout{display:none!important}\n</style>', 1)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, 'w', encoding='utf-8').write(html)
    print(OUT, round(len(html.encode()) / 1024), 'KB')


if __name__ == '__main__':
    main()
