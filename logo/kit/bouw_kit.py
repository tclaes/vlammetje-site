"""Bouwt de Vlammetje-logokit uit de goedgekeurde richting (C · handgetekend + omarming).

Werkwijze: elke laag (huis, vlam) wordt als SVG met maskers opgebouwd uit penseelstreken,
op 2048 px gerenderd (Chrome) en met potrace teruggetekend naar strakke vectoren.
Zo worden de witte 'randjes' echte uitsparingen en blijft het aantal punten laag.

Gebruik:  python3 logo/kit/bouw_kit.py
Vereist:  potrace, Google Chrome, Pillow
"""
import os, re, sys, subprocess, tempfile, shutil

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', 'concepten'))
from penseel import streek  # noqa: E402

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
RES = 2048

# ---------- kleuren (uit de kleurpotloodtekening) ----------
KLEUR = {
    'haard':     '#3A2416',  # donkerbruin, huis en woordmerk
    'oranje':    '#EE8A2A',  # vlam
    'krijtgeel': '#F6D33C',  # vlam op donker
    'creme':     '#FBEFDC',  # huis op donker
    'vlamrood':  '#C8401F',  # accent / eenkleurig alternatief
    'nacht':     '#22140D',  # donkere achtergrond
}

FLAME = ('M128 242 C82 242 56 214 58 170 C60 126 94 98 108 60 C113 44 114 30 110 14 C138 38 152 64 154 90 '
         'C164 82 170 72 172 58 C196 92 200 132 198 172 C196 216 170 242 128 242 Z')
FT = 'rotate(-4 128 170) translate(52.4 80) scale(0.59)'


def geometrie(klein=False):
    """Middellijnen en diktes. klein=True: vereenvoudigd voor 16–32 px (geen schouw, dikker, één dakstreek)."""
    f = 1.45 if klein else 1.0
    g = {}
    if klein:
        g['dak'] = [streek([(30, 122), (78, 82), (128, 42), (178, 82), (226, 122)], [12 * f, 15 * f, 15 * f, 15 * f, 12 * f])]
    else:
        g['dak'] = [streek([(26, 124), (60, 97), (96, 67), (127, 41)], [7, 13, 15, 9]),
                    streek([(119, 47), (150, 66), (190, 93), (230, 119)], [7, 15, 14, 7]),
                    streek([(170, 80), (171, 62), (174, 50), (186, 49), (194, 52), (193, 70), (191, 86)],
                           [10, 11, 11, 11, 11, 11, 9])]
    arm_l = [(52, 108), (50, 134), (52, 158), (63, 180), (90, 192), (124, 187), (150, 174)]
    arm_r = [(204, 104), (206, 130), (203, 156), (192, 180), (172, 196), (150, 202), (132, 200)]
    w = [9, 13, 15, 16, 17, 18, 23]
    if klein:
        arm_l = [(54, 112), (52, 136), (54, 160), (66, 182), (92, 194), (124, 188), (148, 176)]
        arm_r = [(202, 112), (204, 136), (201, 160), (190, 182), (170, 197), (150, 202), (132, 200)]
        w = [14, 18, 20, 21, 22, 22, 26]
    g['arm_l'] = streek(arm_l, w)
    g['arm_r'] = streek(arm_r, w)
    g['halo_l'] = streek(arm_l[3:], w[3:], extra=9 if klein else 7)
    g['vlamrand'] = 22 if klein else 14
    return g


def laag_svgs(klein=False):
    g = geometrie(klein)
    kop = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">'
    huis = f'''{kop}
<mask id="m"><rect width="256" height="256" fill="#fff"/><g transform="{FT}"><path d="{FLAME}" fill="#000" stroke="#000" stroke-width="{g['vlamrand']}" stroke-linejoin="round"/></g></mask>
<path d="{g['arm_r']}" mask="url(#m)"/>
{''.join(f'<path d="{d}"/>' for d in g['dak'])}
<path d="{g['arm_l']}"/>
</svg>'''
    vlam = f'''{kop}
<mask id="m"><rect width="256" height="256" fill="#fff"/><path d="{g['halo_l']}" fill="#000"/></mask>
<g mask="url(#m)"><path transform="{FT}" d="{FLAME}"/></g>
</svg>'''
    return {'huis': huis, 'vlam': vlam}


# ---------- renderen en overtrekken ----------
def chrome_png(html_of_svg, png, w, h, wachten=False):
    with tempfile.TemporaryDirectory() as tmp:
        bron = os.path.join(tmp, 'bron.html')
        open(bron, 'w').write(html_of_svg)
        cmd = [CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
               '--default-background-color=00000000', f'--window-size={w},{h}', f'--screenshot={png}',
               f'--user-data-dir={os.path.join(tmp, "p")}']
        if wachten:
            cmd.append('--virtual-time-budget=10000')
        subprocess.run(cmd + ['file://' + bron], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=90)


def svg_naar_png(svg, png, px=RES):
    html = f'<html><body style="margin:0">{svg.replace("<svg ", f"<svg width=\"{px}\" height=\"{px}\" ", 1)}</body></html>'
    chrome_png(html, png, px, px)


def png_naar_pad(png, schaal, drempel=128, kleur_kanaal=False):
    """PNG (alpha of donker = vorm) → absolute SVG-padstring in eenheden van png-px × schaal."""
    from PIL import Image
    im = Image.open(png).convert('RGBA')
    w, h = im.size
    if kleur_kanaal:  # zwarte tekst op wit
        bw = im.convert('L').point(lambda v: 0 if v < drempel else 255, '1')
    else:
        bw = im.getchannel('A').point(lambda v: 0 if v >= drempel else 255, '1')
    with tempfile.TemporaryDirectory() as tmp:
        pbm, out = os.path.join(tmp, 'a.pbm'), os.path.join(tmp, 'a.svg')
        bw.save(pbm)
        subprocess.run(['potrace', '-s', '--flat', '-t', '12', '-a', '1.1', '-O', '0.6', '-u', '10',
                        pbm, '-o', out], check=True)
        src = open(out).read()
    d = ' '.join(re.findall(r'<path d="([^"]+)"', src, re.S))
    return potrace_absoluut(d, h, schaal)


def potrace_absoluut(d, hoogte, schaal):
    """potrace-coördinaten (×10, y omhoog, relatief) → absolute coördinaten (y omlaag) × schaal.
    Geeft een lijst subpaden terug: [(padstring, (xmin, ymin, xmax, ymax))]."""
    toks = re.findall(r'[MmCcLlZz]|-?\d+(?:\.\d+)?', d)
    i, cmd = 0, None
    cx = cy = sx = sy = 0.0
    subs, cur, pts = [], [], []

    def T(x, y):
        X, Y = x / 10 * schaal, (hoogte - y / 10) * schaal
        pts.append((X, Y))
        return f'{X:.2f} {Y:.2f}'

    while i < len(toks):
        t = toks[i]
        if re.match(r'[A-Za-z]', t):
            cmd = t; i += 1
            if cmd in 'Zz':
                cur.append('Z'); cx, cy = sx, sy
                subs.append((' '.join(cur), pts[:])); cur, pts = [], []
            continue
        n = lambda k: float(toks[i + k])  # noqa: E731
        if cmd in 'Mm':
            x, y = n(0), n(1); i += 2
            if cmd == 'm': x, y = cx + x, cy + y
            cx, cy, sx, sy = x, y, x, y
            cur.append('M' + T(x, y)); cmd = 'l' if cmd == 'm' else 'L'
        elif cmd in 'Cc':
            v = [n(k) for k in range(6)]; i += 6
            if cmd == 'c': v = [cx + v[0], cy + v[1], cx + v[2], cy + v[3], cx + v[4], cy + v[5]]
            cur.append('C' + T(v[0], v[1]) + ' ' + T(v[2], v[3]) + ' ' + T(v[4], v[5]))
            cx, cy = v[4], v[5]
        elif cmd in 'Ll':
            x, y = n(0), n(1); i += 2
            if cmd == 'l': x, y = cx + x, cy + y
            cur.append('L' + T(x, y)); cx, cy = x, y
    out = []
    for s, p in subs:
        xs, ys = [a for a, _ in p], [b for _, b in p]
        out.append((s, (min(xs), min(ys), max(xs), max(ys))))
    return out


def bbox(subs):
    return (min(b[0] for _, b in subs), min(b[1] for _, b in subs), max(b[2] for _, b in subs), max(b[3] for _, b in subs))


def d_van(subs):
    return ' '.join(s for s, _ in subs)


# ---------- woordmerk ----------
def woordmerk(tmp):
    """'Vlammetje' in Gaegu Bold (OFL), overgetrokken naar paden; het puntje van de j wordt een vlammetje."""
    html = '''<html><head><link href="https://fonts.googleapis.com/css2?family=Gaegu:wght@700&display=block" rel="stylesheet">
<style>body{margin:0;background:#fff}span{display:block;padding:60px 80px;font:700 420px/1 Gaegu;color:#000;letter-spacing:-6px}</style>
</head><body><span>Vlammetje</span></body></html>'''
    png = os.path.join(tmp, 'woord.png')
    chrome_png(html, png, 2400, 600, wachten=True)
    subs = png_naar_pad(png, 0.25, kleur_kanaal=True)
    # j-puntje: klein subpad met de hoogste positie (het enige puntje in het woord)
    xb = bbox(subs)
    hoogte = xb[3] - xb[1]
    klein = [s for s in subs if (s[1][2] - s[1][0]) < hoogte * 0.2 and (s[1][3] - s[1][1]) < hoogte * 0.2]
    punt = min(klein, key=lambda s: s[1][1])
    rest = [s for s in subs if s is not punt]
    return rest, punt[1]


def vlammetje_in(box, groei=2.3):
    """Mini-vlam (zelfde vorm als in het symbool) die in plaats van het j-puntje komt."""
    x0, y0, x1, y1 = box
    cx, onder = (x0 + x1) / 2, y1 + (y1 - y0) * 0.15
    h = (y1 - y0) * groei
    s = h / 228  # vlam is 228 eenheden hoog (14 → 242)
    return f'translate({cx - 128 * s:.2f} {onder - 242 * s:.2f}) rotate(-4 {128 * s:.2f} {170 * s:.2f}) scale({s:.4f})'


# ---------- opbouw ----------
def schrijf(pad, inhoud):
    os.makedirs(os.path.dirname(pad), exist_ok=True)
    open(pad, 'w').write(inhoud)
    print('schreef', os.path.relpath(pad, HIER))


def svg(vb, body, titel='Vlammetje logo'):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.1f} {vb[1]:.1f} {vb[2]:.1f} {vb[3]:.1f}">\n'
            f'  <title>{titel}</title>\n{body}\n</svg>\n')


def main():
    tmp = tempfile.mkdtemp()
    try:
        lagen = {}
        for klein in (False, True):
            for naam, bron in laag_svgs(klein).items():
                png = os.path.join(tmp, f'{naam}{"-klein" if klein else ""}.png')
                svg_naar_png(bron, png)
                lagen[(naam, klein)] = png_naar_pad(png, 256 / RES)
        woord, puntbox = woordmerk(tmp)
    finally:
        pass

    def symbool(huis_kleur, vlam_kleur, klein=False):
        h, v = lagen[('huis', klein)], lagen[('vlam', klein)]
        return (f'  <path fill="{huis_kleur}" fill-rule="evenodd" d="{d_van(h)}"/>\n'
                f'  <path fill="{vlam_kleur}" fill-rule="evenodd" d="{d_van(v)}"/>')

    # symbool: vierkant 256-canvas
    vb = (0, 0, 256, 256)
    out = os.path.join(HIER, 'symbool')
    schrijf(f'{out}/vlammetje-symbool.svg', svg(vb, symbool(KLEUR['haard'], KLEUR['oranje'])))
    schrijf(f'{out}/vlammetje-symbool-donker.svg', svg(vb, symbool(KLEUR['creme'], KLEUR['krijtgeel'])))
    schrijf(f'{out}/vlammetje-symbool-klein.svg', svg(vb, symbool(KLEUR['haard'], KLEUR['oranje'], klein=True)))
    schrijf(f'{out}/vlammetje-symbool-klein-donker.svg', svg(vb, symbool(KLEUR['creme'], KLEUR['krijtgeel'], klein=True)))

    # woordmerk: normaliseren naar hoogte 100 met oorsprong linksboven
    wb = bbox(woord)
    ww, wh = wb[2] - wb[0], wb[3] - wb[1]

    def woord_g(x, y, hoogte, kleur, vlamkleur):
        s = hoogte / wh
        tf = f'translate({x:.2f} {y:.2f}) scale({s:.4f}) translate({-wb[0]:.2f} {-wb[1]:.2f})'
        return (f'  <g transform="{tf}">\n    <path fill="{kleur}" fill-rule="evenodd" d="{d_van(woord)}"/>\n'
                f'    <path fill="{vlamkleur}" transform="{vlammetje_in(puntbox)}" d="{FLAME}"/>\n  </g>'), ww * s

    def woordmerk_svg(kleur, vlamkleur):
        g, breedte = woord_g(0, 0, 100, kleur, vlamkleur)
        return svg((0, -40, breedte, 140), g, 'Vlammetje woordmerk')

    out = os.path.join(HIER, 'woordmerk')
    schrijf(f'{out}/vlammetje-woordmerk.svg', woordmerk_svg(KLEUR['haard'], KLEUR['oranje']))
    schrijf(f'{out}/vlammetje-woordmerk-donker.svg', woordmerk_svg(KLEUR['creme'], KLEUR['krijtgeel']))

    # opstellingen. Symboolinhoud in 256-canvas beslaat ongeveer x 20–236, y 30–235.
    sb = bbox(lagen[('huis', False)] + lagen[('vlam', False)])
    sx0, sy0, sx1, sy1 = sb
    sh = sy1 - sy0

    def liggend(huis, vlam):
        th = sh * 0.46                       # hoogte woordmerk t.o.v. symbool
        gap = sh * 0.10
        wg, breedte = woord_g(sx1 + gap, sy0 + sh * 0.53 - th / 2, th, huis, vlam)
        return svg((sx0 - 4, sy0 - 4, (sx1 + gap + breedte) - sx0 + 8, sh + 8), symbool(huis, vlam) + '\n' + wg)

    def staand(huis, vlam):
        th = sh * 0.36
        _, breedte = woord_g(0, 0, th, huis, vlam)
        midden = (sx0 + sx1) / 2
        y = sy1 + sh * 0.12
        wg, _ = woord_g(midden - breedte / 2, y, th, huis, vlam)
        x0 = min(sx0, midden - breedte / 2) - 4
        x1 = max(sx1, midden + breedte / 2) + 4
        return svg((x0, sy0 - 4, x1 - x0, (y + th) - sy0 + 8), symbool(huis, vlam) + '\n' + wg)

    out = os.path.join(HIER, 'opstelling')
    schrijf(f'{out}/vlammetje-liggend.svg', liggend(KLEUR['haard'], KLEUR['oranje']))
    schrijf(f'{out}/vlammetje-liggend-donker.svg', liggend(KLEUR['creme'], KLEUR['krijtgeel']))
    schrijf(f'{out}/vlammetje-staand.svg', staand(KLEUR['haard'], KLEUR['oranje']))
    schrijf(f'{out}/vlammetje-staand-donker.svg', staand(KLEUR['creme'], KLEUR['krijtgeel']))
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    main()
