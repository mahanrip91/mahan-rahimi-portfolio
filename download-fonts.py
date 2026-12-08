#!/usr/bin/env python3
"""Download and self-host the variable Vazirmatn font for Persian and Latin text."""
from pathlib import Path
from urllib.request import Request, urlopen
import re

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
FONT_DIR = ASSETS / "fonts"
FONT_DIR.mkdir(parents=True, exist_ok=True)
CSS_URL = "https://fonts.googleapis.com/css2?family=Vazirmatn:wght@100..900&display=swap"
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"

request = Request(CSS_URL, headers={"User-Agent": UA})
with urlopen(request, timeout=30) as response:
    source_css = response.read().decode("utf-8")

blocks = re.findall(r"@font-face\s*\{[^}]+\}", source_css, flags=re.S)
selected = []
downloaded = {}
for block in blocks:
    if not re.search(r"U\+0600|U\+FB50|U\+FE70", block, re.I) and not re.search(r"U\+0000-00FF", block, re.I):
        continue
    urls = re.findall(r"url\((https://fonts\.gstatic\.com/[^)]+)\)", block)
    rewritten = block
    for url in urls:
        if url not in downloaded:
            filename = f"vazirmatn-{len(downloaded) + 1:02d}.woff2"
            target = FONT_DIR / filename
            req = Request(url, headers={"User-Agent": UA})
            with urlopen(req, timeout=30) as response:
                target.write_bytes(response.read())
            downloaded[url] = filename
        rewritten = rewritten.replace(f"url({url})", f"url('./fonts/{downloaded[url]}')")
    selected.append(rewritten)

if not selected or not downloaded:
    raise SystemExit("No Vazirmatn font subsets were found.")

(ASSETS / "fonts.css").write_text("\n\n".join(selected) + "\n", encoding="utf-8")
print(f"Installed {len(downloaded)} Vazirmatn font subsets in {FONT_DIR}")
print(f"Generated {ASSETS / 'fonts.css'}")
