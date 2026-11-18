# ZaccZee custom cursor concepts

Five original SVG cursor concepts built around the ZaccZee Verdigris palette.

## Files

1. `01-digital-wedjat.svg` — Eye of Horus / Wedjat (recommended primary concept)
2. `02-thoth-signal.svg` — Thoth-inspired ibis profile and crescent
3. `03-ankh-circuit.svg` — Ankh with circuit terminals
4. `04-scarab-signal.svg` — Scarab beetle with digital signal details
5. `05-djed-pulse.svg` — Djed pillar with signal pulse

## Browser integration

Place the SVGs in your public assets folder, for example `public/cursors/`.

```css
html,
body {
  cursor: url("/cursors/01-digital-wedjat.svg") 4 4, auto;
}

a,
button,
[role="button"] {
  cursor: url("/cursors/01-digital-wedjat.svg") 4 4, pointer;
}

input,
textarea,
[contenteditable="true"] {
  cursor: text;
}
```

The pointer hotspot is set at `4 4` (the arrow tip). Browsers may vary in SVG cursor support; keep the fallback cursor as shown. For touch devices, retain normal touch interaction and avoid forcing a custom cursor.

## Design notes

- Canvas: 64 × 64 viewBox, transparent background.
- Brand colours: Temple Night `#0C1F1E`, Deep Patina `#16403C`, Verdigris `#9ED8C6`, Oxide Teal `#1A6B5F`, Sun Gold `#D9B04C`, Papyrus `#F4EFE4`.
- The dual outline helps the cursor remain legible across dark and light sections.
- These are static cursor masters. Hover and click states can be designed separately after selecting a direction.
