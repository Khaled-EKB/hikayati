"""Draws the app icon, a black quill with a gold nib on paper: public/icon.png and public/hikayati.ico.
Plain Python, no packages:  python tools/make_icon.py"""
import math, struct, zlib
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'public'
PAPER, EDGE, BLACK, SHAFT, GOLD = (251, 252, 255), (202, 216, 238), (25, 28, 43), (238, 228, 205), (196, 146, 38)
TIP, TOP = (0.20, 0.86), (0.84, 0.10)
LENGTH = math.dist(TIP, TOP)
AX, AY = (TOP[0] - TIP[0]) / LENGTH, (TOP[1] - TIP[1]) / LENGTH


def colour(x, y, full=False):
    """Colour at x, y in 0..1, or None outside the icon. full: paper to every edge and a smaller quill, for phones that cut their own shape."""
    if full:
        x, y = 0.5 + (x - 0.5) / 0.78, 0.5 + (y - 0.5) / 0.78
    dx, dy = max(abs(x - 0.5) - 0.28, 0), max(abs(y - 0.5) - 0.28, 0)
    corner = math.hypot(dx, dy)
    if corner > 0.21 and not full:
        return None
    t = ((x - TIP[0]) * AX + (y - TIP[1]) * AY) / LENGTH            # 0 at the tip, 1 at the top
    side = (x - TIP[0]) * -AY + (y - TIP[1]) * AX + 0.075 * math.sin(math.pi * min(max(t, 0), 1))
    if 0 <= t < 0.17:
        if abs(side) < 0.045 * (t / 0.17) ** 0.8:
            return GOLD
    elif 0.17 <= t <= 1:
        if abs(side) < 0.013 and t < 0.86:
            return SHAFT
        f = (t - 0.27) / 0.73
        if f > 0:
            width = (0.155 if side > 0 else 0.10) * math.sin(math.pi * f ** 0.62) ** 0.75
            notch = abs(t - 0.52 - side * 0.9) < 0.012 and side > 0.05
            if abs(side) < width and not notch:
                return BLACK
    return EDGE if corner > 0.19 and not full else PAPER


def png(size, samples=4, full=False):
    rows = bytearray()
    for py in range(size):
        rows.append(0)
        for px in range(size):
            hits = [colour((px + (i + 0.5) / samples) / size, (py + (j + 0.5) / samples) / size, full) for i in range(samples) for j in range(samples)]
            seen = [c for c in hits if c]
            rows += bytes(round(sum(c[k] for c in seen) / len(seen)) for k in range(3)) + bytes([round(255 * len(seen) / len(hits))]) if seen else b'\0\0\0\0'
    chunk = lambda kind, data: struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(bytes(rows), 9)) + chunk(b'IEND', b'')


OUT.mkdir(exist_ok=True)
images = {n: png(n) for n in (16, 24, 32, 48, 256)}
(OUT / 'icon.png').write_bytes(images[256])
ico, offset = struct.pack('<HHH', 0, 1, len(images)), 6 + 16 * len(images)
for n, data in images.items():
    ico += struct.pack('<BBBBHHII', n % 256, n % 256, 0, 0, 1, 32, len(data), offset)
    offset += len(data)
(OUT / 'hikayati.ico').write_bytes(ico + b''.join(images.values()))
for name, size, full in ('icon-192', 192, False), ('icon-512', 512, False), ('icon-180', 180, True), ('icon-maskable', 512, True):
    (OUT / f'{name}.png').write_bytes(png(size, 3, full))
print('icons written')
