"""Makes the zip to upload to itch.io: python3 itch/build.py <where to put it>. Run node tiktok/build.mjs first."""
import sys, zipfile
from pathlib import Path
here = Path(__file__).resolve().parent; package = here.parent / 'tiktok' / 'package'
with zipfile.ZipFile(sys.argv[1], 'w', zipfile.ZIP_DEFLATED) as z:
    z.write(here / 'index.html', 'index.html')
    for f in [package / 'game.js', *sorted((package / 'images').iterdir())]: z.write(f, f.relative_to(package))
