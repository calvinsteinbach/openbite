"""Hinweis: Homescreen-/Launcher-Symbole bleiben bewusst schwarz-weiß (Wunsch Calvin). Dieses Skript erzeugt nur die farbigen Varianten.
Erzeugt Logo-Dateien aus dem Donut der Startanimation (public/index.html, #splash):
Indigo-Donut, helle Glasur, Streusel/Loch/Biss in Weiß. Ausgabe: SVG-Vorlagen in dist/icons/,
die PNGs rendert tools/render_icons.sh (Playwright auf contabo)."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
h = open(os.path.join(ROOT, 'public', 'index.html'), encoding='utf-8').read()
a = h.index('<div id="splash"'); s = h[h.index('<svg', a):h.index('</svg>', a) + 6]
dn = s[s.index('<g class="dn">'):s.index('<g class="bite')]
bite = s[s.index('<g class="bite'):s.index('</g>', s.index('<g class="bite')) + 4]
bite = re.sub(r' style="[^"]*"', '', bite)
DK, GZ, BG = '#5856D6', '#7D7BF0', '#FFFFFF'
def body(bg=BG):
    x = (dn + bite).replace('class="dk"', f'fill="{DK}"').replace('class="gz"', f'fill="{GZ}" stroke="{bg}" stroke-width="13" stroke-linejoin="round"')
    x = x.replace('class="bgf"', f'fill="{bg}"').replace('class="bite bgf"', f'fill="{bg}"').replace(' class="m"', '').replace(' class="t"', '').replace(' class="dn"', '')
    return x
def svg(vb, inner, extra=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{extra}{inner}</svg>'
out = os.path.join(ROOT, 'dist', 'icons'); os.makedirs(out, exist_ok=True)
# App-Symbol (iOS/PWA): weiß, quadratisch (iOS rundet selbst)
open(os.path.join(out, 'full.svg'), 'w').write(svg('-40 -40 592 592', body(), '<rect x="-40" y="-40" width="592" height="592" fill="#fff"/>'))
# Browser-Tab: weiß, abgerundet
open(os.path.join(out, 'tab.svg'), 'w').write(svg('-40 -40 592 592', body(), '<rect x="-40" y="-40" width="592" height="592" rx="130" fill="#fff"/>'))
# Android-Vordergrund: transparent, Donut im sicheren Bereich (66/108)
open(os.path.join(out, 'fg.svg'), 'w').write(svg('-68 -68 648 648', body()))
print('ok')
