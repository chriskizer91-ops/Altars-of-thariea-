"""Fit an ellipse to the top edge of a loop's hole (as for the ring): gives the viewing angle."""
import numpy as np
from scipy import ndimage as nd
from scipy.optimize import least_squares


def hole(mask):
    hl = nd.binary_fill_holes(mask) & ~mask
    lab, n = nd.label(hl)
    return lab == (1 + np.argmax(nd.sum(hl, lab, range(1, n + 1))))


def fit_top(h, xlo=None, xhi=None, which="top"):
    cols = np.arange(h.shape[1])
    has = h.any(0)
    edge = np.where(has, np.argmax(h, 0) if which == "top" else h.shape[0] - 1 - np.argmax(h[::-1], 0), -1)
    cc = cols[has]; tt = edge[has]
    x0, x1 = cc.min(), cc.max(); w = x1 - x0
    sel = (cc > (xlo if xlo else x0 + 0.08 * w)) & (cc < (xhi if xhi else x1 - 0.08 * w))
    sgn = -1 if which == "top" else 1
    def f(p):
        xc, yc, a, b = p
        return yc + sgn * b * np.sqrt(np.clip(1 - ((cc[sel] - xc) / a) ** 2, 0, 1)) - tt[sel]
    r = least_squares(f, [(x0 + x1) / 2, tt[sel].mean() + 100 * -sgn, w / 2, w / 4])
    return r.x, np.sqrt(np.mean(r.fun ** 2))
