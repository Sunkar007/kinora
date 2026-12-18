import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
f = TTFont(sys.argv[1]); text = sys.argv[2]; track = float(sys.argv[3])  # tracking in em
gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f["head"].unitsPerEm
hm = f["hmtx"]
kern = {}
# GPOS pair kerning (simple lookup via fontTools feature not trivial) -> skip; use tracking only
x = 0; paths = []
for i, ch in enumerate(text):
    g = cmap[ord(ch)]
    pen = SVGPathPen(gs); 
    from fontTools.pens.transformPen import TransformPen
    tp = TransformPen(pen, (1, 0, 0, -1, x, 0))
    gs[g].draw(tp); paths.append(pen.getCommands())
    x += hm[g][0] + track * upm
bp = BoundsPen(gs); 
from fontTools.pens.transformPen import TransformPen
x2 = 0
for ch in text:
    g = cmap[ord(ch)]; gs[g].draw(TransformPen(bp, (1,0,0,-1,x2,0))); x2 += hm[g][0] + track*upm
print(json.dumps({"d": "".join(paths), "bounds": bp.bounds, "upm": upm,
  "capHeight": getattr(f["OS/2"], "sCapHeight", None), "xHeight": getattr(f["OS/2"], "sxHeight", None)}))
