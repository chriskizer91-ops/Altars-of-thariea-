"""Cut each picture out of its black background.

In plain words: every pixel brighter than the near-black background counts as the item.
Small specks are dropped, small pin-holes inside the item are filled (but real openings,
like the middle of a ring, are kept because they are big), and the edge is softened by one
pixel. The colours right at the edge are pushed outward from inside the item so no dark
halo is left. Writes cutouts/<name>.png (see-through background) and returns the mask.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
ART = os.path.join(REPO, "assets", "2d", "item-art-01-17")
OUT = os.path.join(REPO, "assets", "3d", "items-01-17", "cutouts")


def load(rel):
    return np.asarray(Image.open(os.path.join(ART, rel)).convert("RGB"))


def make_mask(img, thr=10, hole_max=1500, speck_min=400, glow_thr=None):
    m = img.max(-1) > thr
    m = nd.binary_opening(m, iterations=1)
    lab, n = nd.label(m)
    sizes = nd.sum(m, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool); keep[1:] = sizes >= speck_min
    m = keep[lab]
    # fill only small holes (pin-holes in dark parts), keep big openings
    holes = nd.binary_fill_holes(m) & ~m
    hl, hn = nd.label(holes)
    if hn:
        hs = nd.sum(holes, hl, range(1, hn + 1))
        small = np.zeros(hn + 1, bool); small[1:] = hs < hole_max
        m = m | small[hl]
    return m


def bleed(img, mask, erode=2):
    """Colours of the item pushed outward past its edge (for painting edges with no dark halo)."""
    core = nd.binary_erosion(mask, iterations=erode)
    idx = nd.distance_transform_edt(~core, return_distances=False, return_indices=True)
    return img[idx[0], idx[1]]


def save_cutout(name, img, mask, glow=None, lo=14, hi=110):
    """glow: optional area (bool) where the picture fades into the black on purpose (flame glow);
    there the see-through amount follows the brightness instead of a hard edge."""
    os.makedirs(OUT, exist_ok=True)
    a = nd.gaussian_filter(mask.astype(np.float32), 0.7)
    if glow is not None:
        soft = np.clip((img.max(-1).astype(np.float32) - lo) / (hi - lo), 0, 1)
        a = np.where(glow, np.minimum(a, soft) if False else soft, a)
    col = bleed(img, mask, 1)
    rgba = np.dstack([col, (a * 255).astype(np.uint8)])
    p = os.path.join(OUT, name + ".png")
    Image.fromarray(rgba).save(p, optimize=True)
    return p
