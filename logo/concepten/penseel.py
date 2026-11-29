"""Bouwt handgetekende 'penseelstreken' als gevulde SVG-paden (geen strokes).

Een streek = een middellijn door een paar punten + een dikte per punt.
De middellijn wordt glad gemaakt (Catmull-Rom), de dikte loopt geleidelijk
(zoals drukverschil met een kleurpotlood) en de uiteinden zijn afgerond.
Resultaat: één gesloten, gevuld pad per streek dat in één kleur drukt.
"""
import math


def _catmull(pts, n):
    out = []
    p = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            out.append(tuple(
                0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                       + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in range(2)))
    out.append(pts[-1])
    return out


def _smooth_closed(pts):
    """Gesloten Catmull-Rom → kubische Bézier-segmenten."""
    n = len(pts)
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
    return d + " Z"


def streek(punten, diktes, per_segment=4, extra=0.0):
    """punten: [(x,y)…] waar de middellijn door gaat; diktes: totale dikte per punt."""
    mid = _catmull(punten, per_segment)
    # dikte per gesampled punt (lineair tussen de opgegeven punten)
    ws = []
    for i in range(len(mid)):
        f = i / per_segment
        a = min(int(f), len(diktes) - 2)
        t = f - a
        ws.append((diktes[a] * (1 - t) + diktes[a + 1] * t) / 2 + extra)
    links, rechts = [], []
    for i, (x, y) in enumerate(mid):
        xa, ya = mid[max(i - 1, 0)]
        xb, yb = mid[min(i + 1, len(mid) - 1)]
        dx, dy = xb - xa, yb - ya
        l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l
        links.append((x + nx * ws[i], y + ny * ws[i]))
        rechts.append((x - nx * ws[i], y - ny * ws[i]))

    def kap(c, r, hoek0):  # halve cirkel (afgeronde punt), van hoek0 met de klok mee terug
        return [(c[0] + r * math.cos(hoek0 - math.pi * k / 8), c[1] + r * math.sin(hoek0 - math.pi * k / 8)) for k in range(1, 8)]

    (x0, y0), (x1, y1) = mid[0], mid[1]
    a0 = math.atan2(y1 - y0, x1 - x0)
    (xe, ye), (xf, yf) = mid[-1], mid[-2]
    ae = math.atan2(ye - yf, xe - xf)
    omtrek = links + kap(mid[-1], ws[-1], ae + math.pi / 2) + rechts[::-1] + kap(mid[0], ws[0], a0 - math.pi / 2)
    return _smooth_closed(omtrek)
