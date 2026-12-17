# Build the 1200x630 share card used by WhatsApp / LinkedIn / X.
# 1.91:1 is the ratio those platforms crop to; a 16:9 file gets letterboxed.
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os

W, H = 1200, 630
SRC = 'assets/img/hero-fleet-lineup.jpg'
OUT = 'assets/img/og-cover.jpg'

im = Image.open(SRC).convert('RGB')
# cover-crop to 1.91:1
scale = max(W / im.width, H / im.height)
im = im.resize((int(im.width * scale + 1), int(im.height * scale + 1)), Image.LANCZOS)
left = (im.width - W) // 2
im = im.crop((left, 0, left + W, H))

# navy scrim, stronger on the left where the type sits
scrim = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(scrim)
for x in range(W):
    t = x / W
    a = 248 if t < 0.52 else int(248 - 150 * ((t - 0.52) / 0.48))
    d.line([(x, 0), (x, H)], fill=max(a, 88))
navy = Image.new('RGB', (W, H), (10, 24, 48))
im = Image.composite(navy, im, scrim.point(lambda v: v))
im = Image.blend(Image.open(SRC).convert('RGB').resize((W, H), Image.LANCZOS), im, 0.97)

draw = ImageDraw.Draw(im)
BD = 'C:/Windows/Fonts/arialbd.ttf'
RG = 'C:/Windows/Fonts/arial.ttf'

def f(path, size):
    return ImageFont.truetype(path, size)

# accent rule
draw.rectangle([70, 78, 70 + 64, 78 + 6], fill=(255, 176, 59))

draw.text((70, 112), 'KENTOP  ·  GUANGZHOU, CHINA', font=f(BD, 26), fill=(255, 176, 59))
draw.text((70, 168), 'Automotive A/C Systems', font=f(BD, 74), fill=(255, 255, 255))
draw.text((70, 252), '& Parts for Trucks, Vans, RVs', font=f(BD, 74), fill=(255, 255, 255))

draw.text((70, 372), 'Evaporators  ·  Condensers  ·  Compressors  ·  Complete Kits',
          font=f(RG, 34), fill=(214, 226, 240))

draw.line([(70, 448), (70 + 340, 448)], fill=(255, 255, 255, 60), width=2)
draw.text((70, 478), 'Low MOQ · Mixed containers · FOB Guangzhou', font=f(RG, 30), fill=(228, 236, 246))
draw.text((70, 528), 'kentopauto.com', font=f(BD, 30), fill=(255, 255, 255))

os.makedirs('assets/img', exist_ok=True)
im.save(OUT, 'JPEG', quality=88, optimize=True, progressive=True)
print(OUT, im.size, os.path.getsize(OUT) // 1024, 'KB')
