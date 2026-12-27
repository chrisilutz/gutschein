#!/usr/bin/env python3
"""Erzeugt den statischen QR-Code des Gutscheins als SVG (Druck) und PNG.

Einrichtung:  pip install segno
Aufruf:       python qr/generate.py [URL]
"""
import sys
from pathlib import Path

import segno

DEFAULT_URL = "https://chrisilutz.github.io/gutschein/"

url = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_URL
target = Path(__file__).parent / "gutschein-qr"

# Fehlerkorrektur mindestens Q (25 %). micro=False, weil viele Handykameras
# Micro-QR-Codes nicht lesen. border=4 ist die vorgeschriebene Ruhezone.
qr = segno.make(url, error="q", micro=False)
qr.save(f"{target}.svg", border=4, scale=10, dark="#000", light="#fff")
qr.save(f"{target}.png", border=4, scale=40, dark="#000", light="#fff")

print(f"{url}\nVersion {qr.version}, Fehlerkorrektur {qr.error} -> {target}.svg / .png")
