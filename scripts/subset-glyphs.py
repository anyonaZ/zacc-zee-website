# The brand's hieroglyph font is a small subset of Noto Sans Egyptian Hieroglyphs (SIL Open Font
# License, public/fonts/LICENSE-NotoSansEgyptianHieroglyphs.txt): only the signs the site shows.
# To add a sign: add it below, then run (needs `pip install fonttools brotli`):
#   python3 scripts/subset-glyphs.py <path to noto-sans-egyptian-hieroglyphs ... .woff2 or .ttf>
# The full font comes in the npm package @fontsource/noto-sans-egyptian-hieroglyphs (files/).
import sys
from fontTools import subset

SIGNS = (
    "𓊃𓄿𓂧𓍯𓎡𓎼𓈖𓇌𓂋𓐍𓏏𓅱𓆓𓋴𓏛"  # the fifteen signs that spell names (src/scripts/signs.ts)
    "𓁹𓆄𓉐𓇳𓇼𓉴𓄣"  # the Inner Pyramid: eye, feather, house, sun, star, pyramid, heart
)
if len(sys.argv) != 2:
    sys.exit(__doc__ or "usage: python3 scripts/subset-glyphs.py <full font>")
opts = subset.Options()
opts.flavor = "woff2"
opts.layout_features = []
opts.name_IDs = ["*"]
font = subset.load_font(sys.argv[1], opts)
s = subset.Subsetter(opts)
s.populate(text=SIGNS)
s.subset(font)
subset.save_font(font, "public/fonts/zz-glyphs.woff2", opts)
print(f"public/fonts/zz-glyphs.woff2: {len(set(SIGNS))} signs")
