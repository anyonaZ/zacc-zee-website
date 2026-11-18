# Render each cursor SVG to a 32px PNG fallback. usage: python3 scripts/cursor-pngs.py public/cursors (needs Playwright and Chrome)
import sys, asyncio, pathlib
from playwright.async_api import async_playwright
d = pathlib.Path(sys.argv[1])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width":32,"height":32})
        for f in sorted(d.glob("*.svg")):
            await pg.set_content(f'<html><body style="margin:0;background:transparent">{f.read_text()}</body></html>')
            await pg.screenshot(path=str(f.with_suffix(".png")), omit_background=True, clip={"x":0,"y":0,"width":32,"height":32})
        await b.close()
asyncio.run(main())
