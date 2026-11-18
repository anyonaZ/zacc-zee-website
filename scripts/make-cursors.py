"""Generate the ZaccZee cursor set (32x32 CSS px) from shared parts.
usage: python3 scripts/make-cursors.py public/cursors
Then render the PNG fallbacks (see HANDOFF.md, "The cursors")."""
import sys, os, math
out = sys.argv[1]
os.makedirs(out, exist_ok=True)

TAN = math.tan(math.radians(51 + 50/60))       # 51°50′, the Great Pyramid's slope
T = (2, 2)
WY = 17.4
W = (round(2 + (WY - 2) * TAN, 2), WY)          # tip angle cut at 51°50′
ARROW = f"M2 2V24.6L7.6 19.4L11.4 27.4L14.9 25.8L11.3 {WY}H{W[0]}Z"

GOLD = '''<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1BF"/><stop offset=".55" stop-color="#D9B04C"/><stop offset="1" stop-color="#9C7428"/></linearGradient>'''

def arrow(fill="#0C1F1E", edge="#B8F0DE", halo="#071312", width=1.3, halo_opacity=.38):
    return (f'<path d="{ARROW}" fill="none" stroke="{halo}" stroke-opacity="{halo_opacity}" stroke-width="3.2" stroke-linejoin="round"/>'
            f'<path d="{ARROW}" fill="{fill}" stroke="{edge}" stroke-width="{width}" stroke-linejoin="round"/>')

# The eye sits at the same point in the Wedjat and Thoth cursors, so the glint (scripts/cursor.ts,
# beside the eye's outer corner, outside the arrow) suits both. Moving EYE means moving AT_X/AT_Y there.
EYE = (8.4, 13.0)
L = '#B8F0DE'   # Verdigris Glow lines on the dark body
INK = '#0C1F1E' # Temple Night lines on the light body

wedjat = (f'<path d="M3.9 13Q8.4 9 12.9 13Q8.4 16.8 3.9 13Z" fill="none" stroke="{L}" stroke-width="1.2" stroke-linejoin="round"/>'
          f'<path d="M4.6 9.9Q8.2 7.9 10.9 9.1" fill="none" stroke="{L}" stroke-width=".85" stroke-linecap="round"/>'
          f'<circle cx="{EYE[0]}" cy="{EYE[1]}" r="1.65" fill="url(#g)"/>'
          f'<path d="M6.3 15.5V19" stroke="{L}" stroke-width="1.05" stroke-linecap="round"/>'
          f'<path d="M10.3 15.4Q13 15.6 13.5 16.5Q13.6 17.2 12.8 17" fill="none" stroke="{L}" stroke-width="1.05" stroke-linecap="round"/>')

wedjat_shut = (f'<path d="M3.9 13Q8.4 16.2 12.9 13" fill="none" stroke="{L}" stroke-opacity=".75" stroke-width="1.15" stroke-linecap="round"/>'
               f'<path d="M5.6 14.5L4.9 15.7M8.4 15.3V16.6M11.2 14.5L11.9 15.7" stroke="{L}" stroke-opacity=".75" stroke-width=".85" stroke-linecap="round"/>'
               f'<path d="M4.6 9.9Q8.2 7.9 10.9 9.1" fill="none" stroke="{L}" stroke-opacity=".75" stroke-width=".85" stroke-linecap="round"/>')

# Ibis head of Thoth facing right under a gold crescent; the eye is gold
thoth = (f'<circle cx="7.5" cy="13.2" r="2.8" fill="none" stroke="{L}" stroke-width="1.15"/>'
         f'<path d="M10.2 13.9Q14.2 14 16 17" fill="none" stroke="{L}" stroke-width="1.15" stroke-linecap="round"/>'
         f'<path d="M5.9 16V19.4" stroke="{L}" stroke-width="1.05" stroke-linecap="round"/>'
         f'<path d="M10.6 3.2A2.7 2.7 0 1 0 14.8 4.6A2.1 2.1 0 1 1 10.6 3.2Z" fill="url(#g)"/>'
         f'<circle cx="{EYE[0]}" cy="{EYE[1]}" r="1.2" fill="url(#g)"/>')

# Ankh, the key of life: for anything that opens
ankh = (f'<ellipse cx="7" cy="10.4" rx="2.1" ry="2.6" fill="none" stroke="{INK}" stroke-width="1.35"/>'
        f'<path d="M3.9 14.1H10.5M7 13.1V18.3" stroke="{INK}" stroke-width="1.45" stroke-linecap="round"/>')

# Scarab (Khepri) pushing the sun: work in progress
scarab = (f'<circle cx="12.4" cy="6.4" r="1.8" fill="url(#g)"/>'
          f'<path d="M6.6 10.2Q8.6 9.2 10.6 10.2L10.8 11.5H6.4Z" fill="none" stroke="{L}" stroke-width=".9" stroke-linejoin="round"/>'
          f'<path d="M5.6 12Q8.6 11.2 11.6 12Q12.1 16.2 8.6 18.2Q5.1 16.2 5.6 12Z" fill="none" stroke="{L}" stroke-width="1.05" stroke-linejoin="round"/>'
          f'<path d="M8.6 11.8V17.8M5.8 14L4 13.2M11.4 14L13.2 13.2M6 16.2L4.3 17.4M11.2 16.2L12.9 17.4" stroke="{L}" stroke-width=".8" stroke-linecap="round"/>')

def arrow_svg(name, title, inner, body="#0C1F1E", edge="#B8F0DE", **kw):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">'
            f'<title>{title}</title><defs>{GOLD}</defs><g transform="translate(2 2) scale(1.1) translate(-2 -2)">{arrow(body, edge, **kw)}{inner}</g></svg>')

# Djed text cursor: an I-beam whose head is the Djed's four bars. Hotspot 16 16.
def djed():
    core, halo = '#0C1F1E', '#B8F0DE'
    shape = 'M12.5 6.6H19.5M12.5 8.6H19.5M12.5 10.6H19.5M16 6.6V25.4M13.4 25.4H18.6'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><title>ZaccZee text cursor: Djed</title>'
            f'<path d="{shape}" stroke="{halo}" stroke-width="3.1" stroke-linecap="round" fill="none"/>'
            f'<path d="{shape}" stroke="{core}" stroke-width="1.2" stroke-linecap="round" fill="none"/>'
            f'<path d="M16 4.6V5.4" stroke="#D9B04C" stroke-width="1.4" stroke-linecap="round"/></svg>')

files = {
    "wedjat.svg": arrow_svg("wedjat", "ZaccZee cursor: Wedjat", wedjat),
    "wedjat-shut.svg": arrow_svg("shut", "ZaccZee cursor: Wedjat, eye shut (not allowed)", wedjat_shut, body="#16292A", edge="#7FA79C"),
    "thoth.svg": arrow_svg("thoth", "ZaccZee cursor: Thoth", thoth),
    "ankh.svg": arrow_svg("ankh", "ZaccZee cursor: Ankh (link)", ankh, body="#B8F0DE", edge="#0C1F1E", width=1.7, halo_opacity=.7),
    "scarab.svg": arrow_svg("scarab", "ZaccZee cursor: Scarab (working)", scarab),
    "djed.svg": djed(),
}
for n, s in files.items():
    open(os.path.join(out, n), "w").write(s + "\n")
print("W =", W, "files:", ", ".join(files))
