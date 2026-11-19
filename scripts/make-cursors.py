"""Generate the ZaccZee cursor set (32x32 CSS px).
usage: python3 scripts/make-cursors.py public/cursors
Then render the PNG fallbacks: python3 scripts/cursor-pngs.py public/cursors

The pointer is a stone pyramid standing upright, seen from one corner, whose apex is the pointer's
tip (the hotspot, 16 6), crowned with a glowing capstone (Zacc, 19 November 2026):
  pyramid.svg            every visitor: a gold capstone
  pyramid-link.svg       over anything that opens: the capstone lifts off on a band of light, with rays
  pyramid-near.svg       over a hidden door: the pointer with two faint ripples beside it
  sun*.svg               the same three, once a seeker has cracked a code in the site: the capstone
                         glows as a red sun (html[data-seeker], see src/scripts/seeker.ts)
  shut.svg               not allowed: the capstone gone dark
  beam.svg, beam-sun.svg the text cursor, and the seeker's text cursor with a red sun at its head"""
import sys, os, math

out = sys.argv[1]
os.makedirs(out, exist_ok=True)

TIP = (16.0, 6.0)       # the hotspot: the apex of the pyramid
LEAN = 0                # degrees; the pyramid stands upright
STONE = '#0C1F1E'       # Temple Night: the lit face
SHADE = '#071312'       # Abyss: the face in shadow
EDGE = '#B8F0DE'        # Verdigris Glow: the edges
HALO = '#071312'        # a dark outline so the pointer reads on light pages too

TIPS = {
    # name: (bright, middle, deep, glow colour)
    "gold": ("#FFF1BF", "#F3D98B", "#9C7428", "#F3D98B"),
    "sun": ("#FFD7A8", "#FF5A2E", "#9E1A10", "#FF4A24"),
}


def place(x, y, lift=0.0):
    """A point drawn upright (apex at 0,0, base below), leaned and moved so the apex sits at TIP.
    `lift` moves it down the pyramid's axis (used to open a gap under the capstone)."""
    a = math.radians(LEAN)
    y += lift
    return (round(TIP[0] + x * math.cos(a) - y * math.sin(a), 2), round(TIP[1] + x * math.sin(a) + y * math.cos(a), 2))


def path(points, lift=0.0, close=True):
    p = [place(x, y, lift) for x, y in points]
    return "M" + " L".join(f"{x} {y}" for x, y in p) + (" Z" if close else "")


# The pyramid drawn upright, seen from one corner: two faces meeting at the front edge.
H = 21.0
APEX, LEFT, FRONT, RIGHT = (0, 0), (-10.2, H - 1.2), (1.6, H + 1.6), (9.6, H - 2.2)
CAP = 5.4  # the capstone is the top 5.4 px of the pyramid


def along(p, q, t):
    return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)


def stone(lift: float, dim=False) -> str:
    """The body below the capstone: two faces, three courses of stone, the edges."""
    t = CAP / H
    l0, f0, r0 = along(APEX, LEFT, t), along(APEX, FRONT, t), along(APEX, RIGHT, t)
    left_face = [l0, LEFT, FRONT, f0]
    right_face = [f0, FRONT, RIGHT, r0]
    outline = [l0, LEFT, FRONT, RIGHT, r0]
    edge = "#6F8F88" if dim else EDGE
    courses = ""
    for k in (0.48, 0.66, 0.84):  # the courses, parallel to the base on each face
        a, b, c = along(APEX, LEFT, k), along(APEX, FRONT, k), along(APEX, RIGHT, k)
        courses += f'<path d="{path([a, b, c], lift, close=False)}" fill="none" stroke="{edge}" stroke-opacity=".28" stroke-width=".7"/>'
    return (
        f'<path d="{path(outline, lift)}" fill="none" stroke="{HALO}" stroke-opacity=".55" stroke-width="3" stroke-linejoin="round"/>'
        f'<path d="{path(left_face, lift)}" fill="{STONE}"/>'
        f'<path d="{path(right_face, lift)}" fill="{SHADE}"/>'
        + courses +
        f'<path d="{path([f0, FRONT], lift, close=False)}" stroke="{edge}" stroke-opacity=".55" stroke-width=".8"/>'
        f'<path d="{path(outline, lift)}" fill="none" stroke="{edge}" stroke-width="1.15" stroke-linejoin="round"/>'
    )


def capstone(kind: str, glow=True) -> str:
    """The pyramidion at the tip, with its light."""
    bright, mid, deep, light = TIPS[kind]
    t = CAP / H
    l0, f0, r0 = along(APEX, LEFT, t), along(APEX, FRONT, t), along(APEX, RIGHT, t)
    grad = (f'<linearGradient id="cap-{kind}" x1="0" y1="0" x2="1" y2="1">'
            f'<stop offset="0" stop-color="{bright}"/><stop offset=".5" stop-color="{mid}"/><stop offset="1" stop-color="{deep}"/></linearGradient>'
            f'<radialGradient id="glow-{kind}"><stop offset="0" stop-color="{light}" stop-opacity=".95"/>'
            f'<stop offset=".45" stop-color="{light}" stop-opacity=".38"/><stop offset="1" stop-color="{light}" stop-opacity="0"/></radialGradient>')
    cx, cy = place(0.4, CAP * 0.62)
    halo = f'<circle cx="{cx}" cy="{cy}" r="7.2" fill="url(#glow-{kind})"/>' if glow else ""
    return (grad, halo +
            f'<path d="{path([APEX, l0, f0, r0])}" fill="none" stroke="{HALO}" stroke-opacity=".6" stroke-width="2.4" stroke-linejoin="round"/>'
            f'<path d="{path([APEX, l0, f0])}" fill="url(#cap-{kind})"/>'
            f'<path d="{path([APEX, f0, r0])}" fill="{deep}" fill-opacity=".9"/>'
            f'<path d="{path([APEX, l0, f0, r0])}" fill="none" stroke="{bright}" stroke-width=".7" stroke-linejoin="round"/>')


def rays(kind: str) -> str:
    """Short rays from the lifted capstone, and the band of light in the gap beneath it."""
    bright, mid, deep, light = TIPS[kind]
    t = CAP / H
    l0, r0 = along(APEX, LEFT, t), along(APEX, RIGHT, t)
    band = f'<path d="{path([l0, r0], 1.3, close=False)}" stroke="{light}" stroke-opacity=".9" stroke-width="1.6" stroke-linecap="round"/>'
    out_ = ""
    for ang in (162, 128, 52, 18):  # four rays fanning out to both sides, none over the tip itself
        a = math.radians(ang)
        p1 = place(4.6 * math.cos(a), CAP * 0.5 - 4.6 * math.sin(a) + 1.2)
        p2 = place(7.4 * math.cos(a), CAP * 0.5 - 7.4 * math.sin(a) + 1.2)
        out_ += (f'<path d="M{p1[0]} {p1[1]} L{p2[0]} {p2[1]}" stroke="{HALO}" stroke-opacity=".45" stroke-width="2.3" stroke-linecap="round"/>'
                 f'<path d="M{p1[0]} {p1[1]} L{p2[0]} {p2[1]}" stroke="{mid}" stroke-width="1.1" stroke-linecap="round"/>')
    return band + out_


# Two faint ripples beside the pyramid's right face: something is here.
def ripples() -> str:
    s = ""
    for d, op in (((9.5, 10.0), ".9"), ((13.0, 9.0), ".55")):
        x, y = d
        p1, p2, p3 = place(x, y - 4), place(x + 2.2, y), place(x, y + 4)
        dd = f"M{p1[0]} {p1[1]} Q{p2[0]} {p2[1]} {p3[0]} {p3[1]}"
        s += (f'<path d="{dd}" fill="none" stroke="{HALO}" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>'
              f'<path d="{dd}" fill="none" stroke="{EDGE}" stroke-opacity="{op}" stroke-width="1" stroke-linecap="round"/>')
    return s


def svg(title, defs, inner):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><title>{title}</title>'
            f'<defs>{defs}</defs>{inner}</svg>')


def pointer(kind, mode):
    defs, cap = capstone(kind)
    if mode == "link":
        return svg(f"ZaccZee cursor: {kind}, link", defs, stone(2.4) + rays(kind) + cap)
    body = stone(0) + cap
    if mode == "near":
        body += ripples()
    return svg(f"ZaccZee cursor: {kind}{', near' if mode == 'near' else ''}", defs, body)


def beam(title, sun=False):
    """A text cursor (hotspot 16 16)."""
    shape = "M13.4 6.6H18.6M16 6.6V25.4M13.4 25.4H18.6"
    dot = ""
    if sun:
        b, m, d, l = TIPS["sun"]
        dot = (f'<defs><radialGradient id="s"><stop offset="0" stop-color="{l}" stop-opacity=".9"/><stop offset="1" stop-color="{l}" stop-opacity="0"/></radialGradient></defs>'
               f'<circle cx="16" cy="3.6" r="3.6" fill="url(#s)"/><circle cx="16" cy="3.6" r="1.5" fill="{m}" stroke="{b}" stroke-width=".5"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><title>{title}</title>{dot}'
            f'<path d="{shape}" stroke="{EDGE}" stroke-width="3.1" stroke-linecap="round" fill="none"/>'
            f'<path d="{shape}" stroke="{STONE}" stroke-width="1.2" stroke-linecap="round" fill="none"/></svg>')


files = {}
for kind, name in (("gold", "pyramid"), ("sun", "sun")):
    files[f"{name}.svg"] = pointer(kind, "plain")
    files[f"{name}-link.svg"] = pointer(kind, "link")
    files[f"{name}-near.svg"] = pointer(kind, "near")
_, dark_cap = capstone("gold", glow=False)
files["shut.svg"] = svg("ZaccZee cursor: not allowed", "", stone(0, dim=True) + dark_cap
                        .replace("url(#cap-gold)", "#3A4A47").replace("#9C7428", "#1E2B29").replace('stroke="#FFF1BF"', 'stroke="#6F8F88"'))
files["beam.svg"] = beam("ZaccZee text cursor")
files["beam-sun.svg"] = beam("ZaccZee text cursor: sun", sun=True)

for old in os.listdir(out):
    if old.endswith((".svg", ".png")) and old.removesuffix(".svg").removesuffix(".png") + ".svg" not in files:
        os.remove(os.path.join(out, old))  # retired cursors
for n, s in files.items():
    with open(os.path.join(out, n), "w") as f:
        f.write(s + "\n")
print(len(files), "cursors:", ", ".join(sorted(files)))
