"""Turn names into SVG outlines, so the wordmark looks the same where web fonts are blocked (GitHub).

Usage: python tools/outline.py <font.ttf> <name> [<name> ...] > frontend/js/lettering.js
Needs fonttools. The font used is Be Vietnam Pro ExtraBold (SIL Open Font License) from Google Fonts.
"""

import json
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

TIGHTEN = -18  # font units between letters, for display size

font = TTFont(sys.argv[1])
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
outlines = {}
for name in sys.argv[2:]:
    pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.0f}")
    left = glyphs[cmap[ord(name[0])]].lsb
    x = -left
    for letter in name:
        glyph = glyphs[cmap[ord(letter)]]
        glyph.draw(TransformPen(pen, (1, 0, 0, -1, x, 0)))
        x += glyph.width + TIGHTEN
    last = font["glyf"][cmap[ord(name[-1])]]
    width = x - TIGHTEN - glyph.width + last.xMax
    outlines[name] = {"width": round(width), "path": pen.getCommands()}

sys.stdout.reconfigure(encoding="utf-8", newline="\n")
print("// Written by tools/outline.py. The baseline is y = 0 and the first letter starts at x = 0.")
print("// Outlines from Be Vietnam Pro ExtraBold, SIL Open Font License.\n")
print("export const outlines = " + json.dumps(outlines, indent=2) + ";")
