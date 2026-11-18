"""Generate the ZaccZee cursor set (32x32 CSS px) from shared parts.
usage: python3 scripts/make-cursors.py public/cursors
Then render the PNG fallbacks: python3 scripts/cursor-pngs.py public/cursors

Five glyphs, one per depth of the Inner Pyramid (see HANDOFF.md, "The cursors").
Each glyph comes in three forms:
  <glyph>.svg       the pointer (dark body, light lines)
  <glyph>-link.svg  over anything that opens (light body, dark lines)
  <glyph>-near.svg  over a hidden door (the pointer with two faint ripples beside it)
Plus the text cursors (beam.svg, djed-beam.svg) and wedjat-shut.svg (not allowed)."""
import sys, os, math

out = sys.argv[1]
os.makedirs(out, exist_ok=True)

TAN = math.tan(math.radians(51 + 50/60))       # 51°50′, the Great Pyramid's slope
WY = 17.4
W = (round(2 + (WY - 2) * TAN, 2), WY)          # the tip angle is cut at 51°50′
ARROW = f"M2 2V24.6L7.6 19.4L11.4 27.4L14.9 25.8L11.3 {WY}H{W[0]}Z"

GOLD = '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1BF"/><stop offset=".55" stop-color="#D9B04C"/><stop offset="1" stop-color="#9C7428"/></linearGradient>'
GLOW = '#B8F0DE'  # Verdigris Glow
INK = '#0C1F1E'   # Temple Night
HALO = '#071312'  # Abyss

# The eye sits at the same point in the Wedjat and Thoth glyphs. The glint (scripts/cursor.ts) appears
# beside its outer corner, outside the arrow; moving EYE means moving AT_X/AT_Y there.
EYE = (8.4, 13.0)


def body(dark: bool) -> str:
    if dark:
        fill, edge, width, halo_op = INK, GLOW, 1.3, .38
    else:
        fill, edge, width, halo_op = GLOW, INK, 1.7, .7
    return (f'<path d="{ARROW}" fill="none" stroke="{HALO}" stroke-opacity="{halo_op}" stroke-width="3.2" stroke-linejoin="round"/>'
            f'<path d="{ARROW}" fill="{fill}" stroke="{edge}" stroke-width="{width}" stroke-linejoin="round"/>')


# ---- the five glyphs; `c` is the line colour (light on the dark body, dark on the light body)

def wedjat(c):
    return (f'<path d="M3.9 13Q8.4 9 12.9 13Q8.4 16.8 3.9 13Z" fill="none" stroke="{c}" stroke-width="1.2" stroke-linejoin="round"/>'
            f'<path d="M4.6 9.9Q8.2 7.9 10.9 9.1" fill="none" stroke="{c}" stroke-width=".85" stroke-linecap="round"/>'
            f'<circle cx="{EYE[0]}" cy="{EYE[1]}" r="1.65" fill="url(#g)"/>'
            f'<path d="M6.3 15.5V19" stroke="{c}" stroke-width="1.05" stroke-linecap="round"/>'
            f'<path d="M10.3 15.4Q13 15.6 13.5 16.5Q13.6 17.2 12.8 17" fill="none" stroke="{c}" stroke-width="1.05" stroke-linecap="round"/>')


def djed(c):
    # the pillar: a rounded top, four bars, the shaft and its foot
    return (f'<path d="M4.8 10.6Q7.5 7.6 10.2 10.6" fill="none" stroke="{c}" stroke-width="1.05" stroke-linecap="round"/>'
            f'<path d="M4.2 10.6H10.8M4.4 12.2H10.6M4.6 13.8H10.4M4.8 15.4H10.2" stroke="{c}" stroke-width="1.05" stroke-linecap="round"/>'
            f'<path d="M6.2 15.6V18.6M8.8 15.6V18.6M5.4 18.8H9.6" stroke="{c}" stroke-width="1.05" stroke-linecap="round"/>')


def scarab(c):
    # Khepri pushing the sun
    return (f'<circle cx="12.4" cy="6.4" r="1.8" fill="url(#g)"/>'
            f'<path d="M6.6 10.2Q8.6 9.2 10.6 10.2L10.8 11.5H6.4Z" fill="none" stroke="{c}" stroke-width=".9" stroke-linejoin="round"/>'
            f'<path d="M5.6 12Q8.6 11.2 11.6 12Q12.1 16.2 8.6 18.2Q5.1 16.2 5.6 12Z" fill="none" stroke="{c}" stroke-width="1.05" stroke-linejoin="round"/>'
            f'<path d="M8.6 11.8V17.8M5.8 14L4 13.2M11.4 14L13.2 13.2M6 16.2L4.3 17.4M11.2 16.2L12.9 17.4" stroke="{c}" stroke-width=".8" stroke-linecap="round"/>')


def ankh(c):
    return (f'<ellipse cx="7" cy="10.4" rx="2.1" ry="2.6" fill="none" stroke="{c}" stroke-width="1.35"/>'
            f'<path d="M3.9 14.1H10.5M7 13.1V18.3" stroke="{c}" stroke-width="1.45" stroke-linecap="round"/>')


def thoth(c):
    # the ibis head facing right under a gold crescent; the eye is gold
    return (f'<circle cx="7.5" cy="13.2" r="2.8" fill="none" stroke="{c}" stroke-width="1.15"/>'
            f'<path d="M10.2 13.9Q14.2 14 16 17" fill="none" stroke="{c}" stroke-width="1.15" stroke-linecap="round"/>'
            f'<path d="M5.9 16V19.4" stroke="{c}" stroke-width="1.05" stroke-linecap="round"/>'
            f'<path d="M10.6 3.2A2.7 2.7 0 1 0 14.8 4.6A2.1 2.1 0 1 1 10.6 3.2Z" fill="url(#g)"/>'
            f'<circle cx="{EYE[0]}" cy="{EYE[1]}" r="1.2" fill="url(#g)"/>')


def wedjat_shut(c):
    return (f'<path d="M3.9 13Q8.4 16.2 12.9 13" fill="none" stroke="{c}" stroke-opacity=".75" stroke-width="1.15" stroke-linecap="round"/>'
            f'<path d="M5.6 14.5L4.9 15.7M8.4 15.3V16.6M11.2 14.5L11.9 15.7" stroke="{c}" stroke-opacity=".75" stroke-width=".85" stroke-linecap="round"/>'
            f'<path d="M4.6 9.9Q8.2 7.9 10.9 9.1" fill="none" stroke="{c}" stroke-opacity=".75" stroke-width=".85" stroke-linecap="round"/>')


# Two faint ripples outside the arrow's edge, beside the eye: something is here.
RIPPLES = ''.join(
    f'<path d="{d}" fill="none" stroke="{HALO}" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>'
    f'<path d="{d}" fill="none" stroke="{GLOW}" stroke-opacity="{op}" stroke-width="1" stroke-linecap="round"/>'
    for d, op in (("M14.6 7.6Q16.4 9.8 15.2 12.4", ".9"), ("M17 6Q19.8 9.6 17.8 13.8", ".55")))


def svg(title, inner):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><title>{title}</title>'
            f'<defs>{GOLD}</defs><g transform="translate(2 2) scale(1.1) translate(-2 -2)">{inner}</g></svg>')


def beam(title, head, gold=False):
    """A text cursor (hotspot 16 16): `head` is the top of the beam."""
    shape = f'{head}M16 6.6V25.4M13.4 25.4H18.6'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><title>{title}</title>'
            f'<path d="{shape}" stroke="{GLOW}" stroke-width="3.1" stroke-linecap="round" fill="none"/>'
            f'<path d="{shape}" stroke="{INK}" stroke-width="1.2" stroke-linecap="round" fill="none"/>'
            + ('<path d="M16 4.6V5.4" stroke="#D9B04C" stroke-width="1.4" stroke-linecap="round"/>' if gold else '')
            + '</svg>')


GLYPHS = {"wedjat": wedjat, "djed": djed, "scarab": scarab, "ankh": ankh, "thoth": thoth}
files = {}
for name, g in GLYPHS.items():
    files[f"{name}.svg"] = svg(f"ZaccZee cursor: {name}", body(True) + g(GLOW))
    files[f"{name}-link.svg"] = svg(f"ZaccZee cursor: {name}, link", body(False) + g(INK))
    files[f"{name}-near.svg"] = svg(f"ZaccZee cursor: {name}, near", body(True) + g(GLOW) + RIPPLES)
files["wedjat-shut.svg"] = svg("ZaccZee cursor: not allowed", body(True).replace(INK, "#16292A", 1).replace(GLOW, "#7FA79C", 1) + wedjat_shut(GLOW))
files["beam.svg"] = beam("ZaccZee text cursor", "M13.4 6.6H18.6")
files["djed-beam.svg"] = beam("ZaccZee text cursor: djed", "M12.5 6.6H19.5M12.5 8.6H19.5M12.5 10.6H19.5", gold=True)

for old in os.listdir(out):
    if old.endswith((".svg", ".png")) and old.removesuffix(".svg").removesuffix(".png") + ".svg" not in files:
        os.remove(os.path.join(out, old))  # retired cursors
for n, s in files.items():
    with open(os.path.join(out, n), "w") as f:
        f.write(s + "\n")
print(len(files), "cursors:", ", ".join(sorted(files)))
