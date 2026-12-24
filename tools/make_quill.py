"""Builds the 3D quill and inkwell of the entrance and writes them to src/assets/quill.glb.

    python tools/make_quill.py

Plain Python, nothing to install. Change a number, run it, then `npm run build`.
The quill stands on its tip at (0, 0, 0) and runs 13 units up the Y axis; the inkwell sits on (0, 0, 0).
"""
import json
import math
import random
import struct
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "src" / "assets" / "quill.glb"
TAU = math.tau


def srgb(hex_colour):
    """glTF wants linear colour; people think in hex."""
    parts = [int(hex_colour[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [round(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4, 5) for c in parts] + [1]


def material(name, colour, metal=0.0, rough=0.5, coat=0.0, alpha=None):
    m = {"name": name, "doubleSided": True,
         "pbrMetallicRoughness": {"baseColorFactor": srgb(colour), "metallicFactor": metal, "roughnessFactor": rough}}
    if alpha is not None:
        m["alphaMode"] = "BLEND"
        m["pbrMetallicRoughness"]["baseColorFactor"][3] = alpha
    if coat:
        m["extensions"] = {"KHR_materials_clearcoat": {"clearcoatFactor": coat, "clearcoatRoughnessFactor": 0.08}}
    return m


MATERIALS = [
    material("feather", "#ffffff", rough=0.62),  # coloured point by point, see barbs()
    material("shaft", "#f3ead6", rough=0.35, coat=0.5),
    material("gold", "#e3b458", metal=1, rough=0.2),
    material("slit", "#191c2b", rough=0.7),
    material("ink", "#08090d", rough=0.12, coat=1),
    material("glass", "#dfe9ff", rough=0.04, coat=1, alpha=0.13),
]
MATERIAL = {m["name"]: i for i, m in enumerate(MATERIALS)}


# ---------- shapes: each returns (points, normals, triangles) ----------

def unit(v):
    n = math.sqrt(sum(c * c for c in v)) or 1
    return tuple(c / n for c in v)


def grid(rows, normals):
    """Joins rows of points into a skin."""
    width = len(rows[0])
    tris = []
    for r in range(len(rows) - 1):
        for c in range(width - 1):
            a, b = r * width + c, (r + 1) * width + c
            tris += [(a, b, a + 1), (a + 1, b, b + 1)]
    return [p for row in rows for p in row], [n for row in normals for n in row], tris


def lathe(profile, segments=56):
    """Spins (radius, height) pairs around the Y axis. Every band is smooth around and crisp at its edges."""
    points, normals, tris = [], [], []
    for (r0, y0), (r1, y1) in zip(profile, profile[1:]):
        out, up = unit((y1 - y0, r0 - r1)) if (r0, y0) != (r1, y1) else (1, 0)
        rows, skins = [], []
        for r, y in ((r0, y0), (r1, y1)):
            ring = [TAU * s / segments for s in range(segments + 1)]
            rows.append([(r * math.sin(a), y, r * math.cos(a)) for a in ring])
            skins.append([(out * math.sin(a), up, out * math.cos(a)) for a in ring])
        p, n, t = grid(rows, skins)
        base = len(points)
        points += p
        normals += n
        tris += [tuple(i + base for i in tri) for tri in t]
    return points, normals, tris


def curve(points, steps=8):
    """Rounds a profile by running a smooth (Catmull-Rom) line through it."""
    pts = [points[0], *points, points[-1]]
    out = []
    for i in range(1, len(pts) - 2):
        a, b, c, d = pts[i - 1:i + 3]
        for s in range(steps):
            t = s / steps
            out.append(tuple(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t
                                    + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return out + [points[-1]]


def smooth_lathe(profile, segments=56):
    """A lathe whose normals also flow along the profile."""
    rows, skins = [], []
    for i, (r, y) in enumerate(profile):
        (ra, ya), (rb, yb) = profile[max(0, i - 1)], profile[min(len(profile) - 1, i + 1)]
        out, up = unit((yb - ya, ra - rb))
        ring = [TAU * s / segments for s in range(segments + 1)]
        rows.append([(r * math.sin(a), y, r * math.cos(a)) for a in ring])
        skins.append([(out * math.sin(a), up, out * math.cos(a)) for a in ring])
    return grid(rows, skins)


def join(*shapes):
    points, normals, tris = [], [], []
    for p, n, t in shapes:
        base = len(points)
        points += p
        normals += n
        tris += [tuple(i + base for i in tri) for tri in t]
    return points, normals, tris


# ---------- the nib ----------

def nib_width(y):
    """Half the width of the nib at height y: a fine point, shoulders, then a straight tail."""
    if y < 1.25:
        return 0.022 + 0.318 * math.sin(math.pi / 2 * y / 1.25) ** 1.25
    return 0.34 - 0.05 * min(1, (y - 1.25) / 0.9)


def nib_plate(lift=0.0, slit=False, top=None):
    """A sheet of metal bent around the feed. With slit=True only the cut down its middle."""
    bend = math.radians(66)
    rows, normals = [], []
    top = top or (1.18 if slit else 2.15)
    for i in range(29):
        y = (0.03 if slit else 0) + top * i / 28
        w = nib_width(y)
        reach = 0.012 / max(w, 0.02) if slit else 1
        row, skin = [], []
        for j in range(17):
            a = bend * (j / 8 - 1) * min(1, reach)
            row.append((w * math.sin(a) / math.sin(bend), y, w * (math.cos(a) - math.cos(bend)) / math.sin(bend) + 0.10 * min(1, y) + lift))
            skin.append(unit((math.sin(a), -0.12, math.cos(a))))
        rows.append(row)
        normals.append(skin)
    return grid(rows, normals)


def breather():
    y0, rows, normals = 1.22, [], []
    for r in (0.0, 0.062):
        ring = [TAU * s / 24 for s in range(25)]
        z = nib_width(y0) * (1 - math.cos(math.radians(66))) / math.sin(math.radians(66)) + 0.10
        rows.append([(r * math.sin(a), y0 + r * math.cos(a), z + 0.008 - r * r * 0.6) for a in ring])
        normals.append([(0, 0, 1)] * 25)
    return grid(rows, normals)


# ---------- the feather ----------

def spine(y):
    """The middle of the shaft: straight at the hand, then bending away like a real wing feather."""
    k = max(0.0, (y - 3.2) / 9.8)
    return 1.35 * k * k, y, -0.55 * k * k


def shaft():
    rows, normals = [], []
    for i in range(61):
        y = 2.35 + 10.5 * i / 60
        x, _, z = spine(y)
        r = 0.19 * (1 - 0.88 * max(0, (y - 3.2) / 9.65) ** 0.8)
        ring = [TAU * s / 16 for s in range(17)]
        rows.append([(x + r * math.sin(a), y, z + r * math.cos(a)) for a in ring])
        normals.append([(math.sin(a), 0, math.cos(a)) for a in ring])
    return grid(rows, normals)


def mix(a, b, k):
    return [x + (y - x) * k for x, y in zip(a, b)]


def barbs(dice):
    """The vane, one hair at a time: 170 a side, each a thin curved strip leaning off the shaft."""
    pale, dark, deep = (srgb(c)[:3] for c in ("#7b7e8a", "#24262f", "#0a0b10"))
    shapes, colours = [], []
    per_side = 170
    for side, breadth in ((-1, 1.5), (1, 2.15)):
        gaps = sorted(dice.uniform(0.12, 0.85) for _ in range(4))  # places where the vane has split
        for n in range(per_side):
            u = n / (per_side - 1)
            x0, y0, z0 = spine(3.5 + 9.3 * u)
            length = breadth * 1.75 * (u + 0.015) ** 0.42 * (1.02 - u) ** 0.5
            down = max(0, 1 - u / 0.13)  # loose down where the vane begins
            split = max((max(0, 1 - abs(u - g) / 0.022) for g in gaps), default=0)
            length *= 1 - 0.16 * split + dice.uniform(-0.02, 0.02) + down * dice.uniform(-0.35, 0.25)
            angle = math.radians(56 - 32 * u + 9 * split + down * dice.uniform(-16, 26))
            half = 9.3 / per_side * (0.95 + 0.25 * u)
            shade = dice.uniform(-0.10, 0.10)
            rows, normals = [], []
            for i in range(8):
                s = i / 7
                bend = angle * (1 - 0.42 * s)
                out, up = math.sin(bend) * length * s, math.cos(bend) * length * s
                cup = 0.20 * s * s * length + down * dice.uniform(-0.1, 0.1) * s
                thin = half * (1 - 0.8 * s ** 5)
                middle = (x0 + side * out, y0 + up, z0 + 0.05 - cup)
                across = (-side * math.cos(bend), math.sin(bend))
                rows.append([(middle[0] + across[0] * thin * e, middle[1] + across[1] * thin * e, middle[2] + 0.012 * e) for e in (-1, 1)])
                normals.append([unit((side * 0.32 * s + across[0] * 0.34 * e, across[1] * 0.34 * e, 1)) for e in (-1, 1)])
                tone = mix(pale, dark, min(1, u * 2.6 + 0.25 * s)) if u < 0.4 else mix(dark, deep, (u - 0.4) / 0.6 * 0.85)
                colours += [[min(1, max(0, c * (1 + shade - 0.18 * (1 - s)))) for c in tone]] * 2
            shapes.append(grid(rows, normals))
    return (*join(*shapes), colours)


def quill():
    feed = curve([(0.0, 0.35), (0.10, 0.6), (0.19, 1.2), (0.24, 2.2)])
    points, normals, tris = smooth_lathe(feed, 32)
    points = [(x, y, z * 0.8 - 0.03) for x, y, z in points]
    collar = [(0.20, 1.98), (0.31, 2.0), (0.31, 2.16), (0.27, 2.2), (0.27, 2.42), (0.31, 2.46), (0.31, 2.6), (0.18, 2.64)]
    return {
        "gold": join(nib_plate(), lathe(collar)), "slit": join((points, normals, tris), nib_plate(0.006, slit=True), breather()),
        "shaft": shaft(), "feather": barbs(random.Random(7)),
    }


def wet_nib():
    """The coat of ink the nib wears after its dip."""
    return {"ink": nib_plate(0.012, top=1.05)}


def inkwell():
    glass = curve([(0.0, 0.0), (1.38, 0.0), (1.62, 0.2), (1.66, 0.9), (1.60, 1.6), (1.30, 2.02), (0.86, 2.2), (0.78, 2.4), (0.78, 2.72)])
    ink = curve([(0.0, 0.14), (1.28, 0.14), (1.48, 0.32), (1.53, 0.9), (1.49, 1.42)])
    return {
        "ink": join(smooth_lathe(ink), lathe([(1.49, 1.42), (0.0, 1.43)])),
        "gold": lathe([(0.74, 2.62), (0.90, 2.64), (0.93, 2.72), (0.93, 2.90), (0.90, 2.98), (0.70, 3.0), (0.67, 2.94), (0.67, 2.62)]),
        "glass": smooth_lathe(glass),
    }


# ---------- glTF binary ----------

def write_glb(things):
    blob, views, accessors, meshes, nodes = bytearray(), [], [], [], []

    def add(data, target, kind, component, count, **bounds):
        while len(blob) % 4:
            blob.append(0)
        views.append({"buffer": 0, "byteOffset": len(blob), "byteLength": len(data), "target": target})
        blob.extend(data)
        accessors.append({"bufferView": len(views) - 1, "componentType": component, "count": count, "type": kind, **bounds})
        return len(accessors) - 1

    def outward(points, normals, tri):
        """Orders a triangle so its front is the side its normals point to."""
        a, b, c = (points[i] for i in tri)
        u, v = [b[k] - a[k] for k in range(3)], [c[k] - a[k] for k in range(3)]
        face = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])
        lean = sum(face[k] * sum(normals[i][k] for i in tri) for k in range(3))
        return tri if lean >= 0 else (tri[0], tri[2], tri[1])

    for name, parts in things.items():
        primitives = []
        for mat, (points, normals, tris, *colours) in parts.items():
            tris = [outward(points, normals, t) for t in tris]
            flat = [c for p in points for c in p]
            assert all(math.isfinite(c) for c in flat) and len(points) == len(normals) < 65536, (name, mat)
            low = [min(struct.unpack("f", struct.pack("f", p[k]))[0] for p in points) for k in range(3)]
            high = [max(struct.unpack("f", struct.pack("f", p[k]))[0] for p in points) for k in range(3)]
            position = add(struct.pack(f"<{len(flat)}f", *flat), 34962, "VEC3", 5126, len(points), min=low, max=high)
            normal = add(struct.pack(f"<{len(flat)}f", *[c for n in normals for c in unit(n)]), 34962, "VEC3", 5126, len(points))
            index = [i for t in tris for i in t]
            indices = add(struct.pack(f"<{len(index)}H", *index), 34963, "SCALAR", 5123, len(index))
            attributes = {"POSITION": position, "NORMAL": normal}
            if colours:
                attributes["COLOR_0"] = add(struct.pack(f"<{len(flat)}f", *[c for v in colours[0] for c in v]), 34962, "VEC3", 5126, len(points))
            primitives.append({"attributes": attributes, "indices": indices, "material": MATERIAL[mat]})
        meshes.append({"name": name, "primitives": primitives})
        nodes.append({"name": name, "mesh": len(meshes) - 1})
    while len(blob) % 4:
        blob.append(0)
    doc = {"asset": {"version": "2.0", "generator": "hikayati make_quill.py"}, "extensionsUsed": ["KHR_materials_clearcoat"],
           "scene": 0, "scenes": [{"nodes": list(range(len(nodes)))}], "nodes": nodes, "meshes": meshes, "materials": MATERIALS,
           "accessors": accessors, "bufferViews": views, "buffers": [{"byteLength": len(blob)}]}
    text = json.dumps(doc, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_bytes(struct.pack("<4sII", b"glTF", 2, 28 + len(text) + len(blob)) + struct.pack("<I4s", len(text), b"JSON") + text
                    + struct.pack("<I4s", len(blob), b"BIN\0") + blob)
    return OUT.stat().st_size


if __name__ == "__main__":
    print(f"{OUT.name}: {write_glb({'quill': quill(), 'wet': wet_nib(), 'inkwell': inkwell()}) // 1024} KB")
