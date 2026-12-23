# Kontaktark: python tools/kontakt.py <ut.jpg> <bredd per bild> <kolumner> <bild> ...
import sys
from PIL import Image
ut, w, k, *f = sys.argv[1:]; w = int(w); k = int(k)
b = [Image.open(x).convert('RGB') for x in f]; b = [x.resize((w, x.height * w // x.width), Image.LANCZOS) for x in b]
h = max(x.height for x in b); r = -(-len(b) // k); s = Image.new('RGB', (w * k, h * r))
for i, x in enumerate(b): s.paste(x, (i % k * w, i // k * h))
s.save(ut, quality=88)
