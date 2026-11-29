"""Variant C (Stevig vast), handgetekende versie: huis als penseelstreken rond de vlam."""
import sys
from penseel import streek

FLAME = ('M128 242 C82 242 56 214 58 170 C60 126 94 98 108 60 C113 44 114 30 110 14 C138 38 152 64 154 90 '
         'C164 82 170 72 172 58 C196 92 200 132 198 172 C196 216 170 242 128 242 Z')

dak_l = streek([(26, 124), (60, 97), (96, 67), (127, 41)], [7, 13, 15, 9])
dak_r = streek([(119, 47), (150, 66), (190, 93), (230, 119)], [7, 15, 14, 7])
schouw = streek([(170, 80), (171, 62), (174, 50), (186, 49), (194, 52), (193, 70), (191, 86)], [10, 11, 11, 11, 11, 11, 9])
arm_l_pts = [(52, 108), (50, 132), (51, 158), (57, 184), (73, 200), (94, 193)]
arm_r_pts = [(204, 104), (206, 130), (205, 156), (199, 182), (183, 199), (162, 192)]
arm_w = [9, 13, 15, 16, 18, 23]
arm_l, arm_r = streek(arm_l_pts, arm_w), streek(arm_r_pts, arm_w)
halo_l = streek(arm_l_pts[2:], arm_w[2:], extra=7)
halo_r = streek(arm_r_pts[2:], arm_w[2:], extra=7)

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <title>Vlammetje · Stevig vast (handgetekend)</title>
  <!-- C · Stevig vast, handgetekend: dak en muren als potloodstreken met drukverschil, een scheve schouw,
       de dakbalken kruisen elkaar in de nok; de muren worden armen die de vlam rond het middel vastpakken -->
  <path fill="#000" transform="rotate(-4 128 170) translate(52.4 80) scale(0.59)" d="{FLAME}"/>
  <g fill="#fff"><path d="{halo_l}"/><path d="{halo_r}"/></g>
  <g fill="#000">
    <path d="{dak_l}"/><path d="{dak_r}"/><path d="{schouw}"/>
    <path d="{arm_l}"/><path d="{arm_r}"/>
  </g>
</svg>
'''
open(sys.argv[1], 'w').write(svg)
