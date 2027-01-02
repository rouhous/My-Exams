#!/usr/bin/env python3
"""Report how blank each sampled book page is.

Usage: python3 scripts/blank-scan.py <dir>
Prints JSON: {filename: {"std": brightness spread, "dark": share of dark pixels}}.
A blank or near-uniform scan has a small spread and almost no dark pixels.
Called by scripts/check-book-pages.mjs; exits non-zero only if Pillow is missing.
"""
import json
import os
import sys

try:
    from PIL import Image, ImageStat
except ImportError:
    print("Pillow is not installed: pip install pillow", file=sys.stderr)
    sys.exit(1)


def stats(path):
    with Image.open(path) as im:
        grey = im.convert("L")
        hist = grey.histogram()
        total = sum(hist) or 1
        dark = sum(hist[:128]) / total
        return {"std": round(ImageStat.Stat(grey).stddev[0], 2), "dark": round(dark, 4)}


def main(argv):
    if len(argv) != 1:
        print("usage: blank-scan.py <dir>", file=sys.stderr)
        return 2
    out = {}
    for name in sorted(os.listdir(argv[0])):
        if not name.lower().endswith((".jpg", ".jpeg")):
            continue
        try:
            out[name] = stats(os.path.join(argv[0], name))
        except Exception as e:  # a corrupt image is not a blank one; leave it out
            print("skip %s: %s" % (name, e), file=sys.stderr)
    print(json.dumps(out))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
