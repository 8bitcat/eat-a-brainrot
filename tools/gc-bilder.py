# Game Center-bilder (1.1, bonus 12): en 1024×1024 PNG per prestation i spelets slemstil (Modak, tjocka lila konturer).
#   python tools/gc-bilder.py      → app/store/gc/bilder/<id>.png   (id = uppdragets id i js/data.js MISSIONS)
import os
from PIL import Image, ImageDraw, ImageFont

HAR = os.path.dirname(os.path.abspath(__file__))
UT = os.path.join(HAR, '..', 'app', 'store', 'gc', 'bilder'); os.makedirs(UT, exist_ok=True)
FONT = os.path.join(HAR, '..', 'css', 'fonts', [f for f in os.listdir(os.path.join(HAR, '..', 'css', 'fonts')) if f.lower().startswith('modak')][0])
INK, CREAM, SLIME, SLIME_D, BRAIN, GOLD, GRAPE, SKY = (43, 18, 64), (255, 246, 224), (155, 226, 79), (95, 174, 42), (255, 122, 182), (255, 207, 58), (107, 63, 160), (191, 233, 255)
# id: (stor text, symbol, bakgrund)
B = {
  'eat10': ('10', 'mun', SLIME), 'eat50': ('50', 'mun', SLIME), 'eat250': ('250', 'mun', SLIME), 'eat1000': ('1000', 'mun', SLIME),
  'buy25': ('25', 'mynt', GOLD), 'buy150': ('150', 'mynt', GOLD), 'buy600': ('600', 'mynt', GOLD),
  'book25': ('25', 'bok', BRAIN), 'book60': ('60', 'bok', BRAIN), 'book83': ('83', 'bok', BRAIN), 'book109': ('109', 'bok', BRAIN),
  'size5': ('5 m', 'pil', SKY), 'size10': ('10 m', 'pil', SKY), 'size20': ('20 m', 'pil', SKY), 'size40': ('40 m', 'pil', SKY),
  'moon': ('', 'mane', GRAPE), 'gold10': ('10', 'stjarna', GOLD), 'coll1': ('1', 'kort', BRAIN), 'coll6': ('6', 'kort', BRAIN), 'coll14': ('14', 'kort', BRAIN),
  'streak7': ('7', 'eld', (255, 138, 58)),
}
S = 1024
def symbol(d, typ, cx, cy, r):
  w = 22
  if typ == 'mun':   # slemmet Chomp med öppen mun
    d.ellipse((cx - r, cy - r * .8, cx + r, cy + r), fill=SLIME, outline=INK, width=w)
    for ox in (-.38, .38): d.ellipse((cx + ox * r - r * .22, cy - r * .55, cx + ox * r + r * .22, cy - r * .11), fill=(255, 255, 255), outline=INK, width=14); d.ellipse((cx + ox * r - r * .08, cy - r * .4, cx + ox * r + r * .08, cy - r * .24), fill=INK)
    d.pieslice((cx - r * .5, cy - r * .1, cx + r * .5, cy + r * .75), 0, 180, fill=INK)
  elif typ == 'mynt':
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=GOLD, outline=INK, width=w); d.ellipse((cx - r * .6, cy - r * .6, cx + r * .6, cy + r * .6), outline=(230, 165, 26), width=18)
  elif typ == 'bok':
    d.polygon([(cx - r, cy - r * .7), (cx, cy - r * .5), (cx, cy + r * .8), (cx - r, cy + r * .6)], fill=CREAM, outline=INK, width=w)
    d.polygon([(cx + r, cy - r * .7), (cx, cy - r * .5), (cx, cy + r * .8), (cx + r, cy + r * .6)], fill=(255, 158, 200), outline=INK, width=w)
  elif typ == 'pil':
    d.polygon([(cx, cy - r), (cx + r, cy), (cx + r * .4, cy), (cx + r * .4, cy + r), (cx - r * .4, cy + r), (cx - r * .4, cy), (cx - r, cy)], fill=SLIME, outline=INK, width=w)
  elif typ == 'mane':
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(201, 196, 232), outline=INK, width=w); d.ellipse((cx - r * .1, cy - r * 1.1, cx + r * 1.3, cy + r * .5), fill=GRAPE)
    for x, y, rr in ((-.45, .1, .18), (-.1, .5, .12), (-.55, .55, .1)): d.ellipse((cx + x * r - rr * r, cy + y * r - rr * r, cx + x * r + rr * r, cy + y * r + rr * r), outline=INK, width=10)
  elif typ == 'stjarna':
    import math
    pts = [(cx + (r if i % 2 == 0 else r * .45) * math.sin(i * math.pi / 5), cy - (r if i % 2 == 0 else r * .45) * math.cos(i * math.pi / 5)) for i in range(10)]
    d.polygon(pts, fill=GOLD, outline=INK, width=w)
  elif typ == 'kort':
    for i, c in enumerate(((255, 255, 255), SKY, SLIME)):
      o = (i - 1) * r * .45; d.rounded_rectangle((cx + o - r * .45, cy - r * .7 - abs(i - 1) * -r * .1, cx + o + r * .45, cy + r * .7), radius=30, fill=c, outline=INK, width=18)
  elif typ == 'eld':
    d.polygon([(cx, cy - r), (cx + r * .7, cy + r * .1), (cx + r * .6, cy + r * .7), (cx, cy + r), (cx - r * .6, cy + r * .7), (cx - r * .7, cy + r * .1)], fill=(255, 138, 58), outline=INK, width=w)
    d.polygon([(cx, cy), (cx + r * .3, cy + r * .5), (cx, cy + r * .8), (cx - r * .3, cy + r * .5)], fill=(255, 225, 77))
for id, (txt, typ, bg) in B.items():
  im = Image.new('RGB', (S, S), INK); d = ImageDraw.Draw(im)
  d.rounded_rectangle((40, 40, S - 40, S - 40), radius=180, fill=bg, outline=CREAM, width=26)
  d.rounded_rectangle((40, 40, S - 40, S - 40), radius=180, outline=INK, width=10)
  # droppar från kanten (slem)
  for x in (260, 470, 700): d.ellipse((x - 34, 40 - 10, x + 34, 40 + 90), fill=bg)
  symbol(d, typ if typ != 'eld' else 'eld', S // 2, 400 if txt else S // 2, 230 if txt else 300)
  if txt:
    f = ImageFont.truetype(FONT, 250 if len(txt) <= 3 else 200)
    bb = d.textbbox((0, 0), txt, font=f); tw = bb[2] - bb[0]
    d.text(((S - tw) / 2 - bb[0], 640), txt, font=f, fill=CREAM, stroke_width=22, stroke_fill=INK)
  im.save(os.path.join(UT, id + '.png'))
print(len(B), 'bilder i', os.path.normpath(UT))
