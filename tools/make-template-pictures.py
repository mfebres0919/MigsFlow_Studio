#!/usr/bin/env python3
"""Makes the pictures that show a template on Studio's public pages.

From two screenshots of the template's home page it writes, into
public/images/templates/TEMPLATE_ID/:

  card.webp   the top of the page at computer size (its hero section), for
              the shop's cards and the template's own page
  fan.webp    the top of the page at phone size, for the tilted cards in the
              homepage hero (2026-11-29)

You need two screenshots of the template's home page, from its live preview:
  - computer: 1440 x 900 pixels
  - phone:     390 x 844 pixels (any height of 540 or more works)

Then, in Terminal, from the MigsFlow_Studio folder:

  python3 tools/make-template-pictures.py TEMPLATE_ID computer.png phone.png

For example:

  python3 tools/make-template-pictures.py moving-easy ~/Desktop/computer.png ~/Desktop/phone.png

To show it in the homepage fan, add the id to fanTemplateIds in lib/showcase.ts.

(The laptop-and-phone pictures this tool used to make for the old homepage
hero were removed on 2026-11-29; they are in Git history.)

Needs the Pillow package (pip3 install pillow).
"""
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent


def make_card(screenshot_path, out_path):
    """The top of the page at 16:10 (the shape of the shop's cards), 1200 pixels wide."""
    shot = Image.open(screenshot_path).convert("RGB")
    width = shot.width
    card = shot.crop((0, 0, width, round(width * 10 / 16))).resize((1200, 750), Image.Resampling.LANCZOS)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    card.save(out_path, "WEBP", quality=84, method=6)
    print("wrote", out_path.relative_to(ROOT))


def make_fan(screenshot_path, out_path):
    """The top of the phone-size page at 390:540 (the shape of the fan's cards), 480 pixels wide."""
    shot = Image.open(screenshot_path).convert("RGB")
    width = shot.width
    fan = shot.crop((0, 0, width, round(width * 540 / 390))).resize((480, 664), Image.Resampling.LANCZOS)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    fan.save(out_path, "WEBP", quality=82, method=6)
    print("wrote", out_path.relative_to(ROOT))


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    template_id, computer, phone = sys.argv[1:]
    folder = ROOT / "public" / "images" / "templates" / template_id
    make_card(computer, folder / "card.webp")
    make_fan(phone, folder / "fan.webp")


if __name__ == "__main__":
    main()
