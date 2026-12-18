"""Kinora brand assets v4: the Inter SemiBold wordmark (Paper, for the dark site) and icon C (Beam K) on the black tile."""
import os, sys, json
OUT = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__))
INK, PAPER, EMBER = "#0E0E14", "#F6F5F1", "#FF5A36"

# Outlines of "Kinora" and "K" in Inter SemiBold (OFL), tracking -2%, font units (upm 2816, cap 2048)
WM = json.load(open(os.path.join(HERE, "kinora_inter.json")))
K = json.load(open(os.path.join(HERE, "K_inter.json")))
WX0, WY0, WX1, WY1 = WM["bounds"]   # 202, -2147 (i-dot top), 8343, 31 (o overshoot)
CAP = 2048

# ---------- C: Beam K (Inter K; a fading beam of light opens from its vertex), 120 grid ----------
KS = 58 / CAP                                   # K cap height = 58u
KX = 60 - (K["bounds"][0] + K["bounds"][2]) / 2 * KS - 4  # optically left of centre: the beam fills the right
KY = 60 + CAP / 2 * KS

def icon_c(uid, bg, ink, beam):
    # beam: from the K's inner vertex (~(640,-1000) font units) to the tile's right side, fading out
    vx, vy = KX + 640 * KS, KY - 1000 * KS
    return (f'<defs><linearGradient id="beam-{uid}" x1="{vx}" y1="0" x2="104" y2="0" gradientUnits="userSpaceOnUse">'
            f'<stop offset="0" stop-color="{beam}"/><stop offset="1" stop-color="{beam}" stop-opacity="0"/></linearGradient></defs>'
            f'<rect width="120" height="120" rx="28" fill="{bg}"/>'
            f'<path d="M{vx:.2f} {vy:.2f}L104 {KY - CAP*KS - 6:.2f}V{KY + 6:.2f}Z" fill="url(#beam-{uid})"/>'
            f'<path transform="translate({KX:.3f} {KY:.3f}) scale({KS:.6f})" d="{K["d"]}" fill="{ink}"/>')

def svg(vb, body, label, w=None, h=None):
    size = f' width="{w}" height="{h}"' if w else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"{size} role="img" aria-label="{label}">'
            f'<title>{label}</title>{body}</svg>\n')

def write(rel, text):
    p = os.path.join(OUT, rel); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, "w").write(text)

# ---------- wordmark ----------
PAD = 120
vbw = f"{WX0-PAD} {WY0-PAD} {WX1-WX0+2*PAD} {WY1-WY0+2*PAD}"
write("logo/kinora-wordmark-paper.svg", svg(vbw, f'<path d="{WM["d"]}" fill="{PAPER}"/>', "Kinora"))

# ---------- icon: Beam K on the black tile ----------
write("icon/kinora-icon-c-black.svg", svg("0 0 120 120", icon_c("cb", INK, PAPER, EMBER), "Kinora", 512, 512))

# ---------- favicon: the same tile ----------
write("favicon/favicon.svg", svg("0 0 120 120", icon_c("fav", INK, PAPER, EMBER), "Kinora"))
print("ok")
