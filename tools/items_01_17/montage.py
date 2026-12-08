"""Put several pictures side by side with labels (for checking)."""
import sys
from PIL import Image, ImageDraw


def montage(files, out, tile=360, cols=4, labels=None):
    ims = [Image.open(f).convert("RGB") for f in files]
    rows = (len(ims) + cols - 1) // cols
    M = Image.new("RGB", (cols * tile, rows * (tile + 20)), (29, 22, 38))
    d = ImageDraw.Draw(M)
    for i, im in enumerate(ims):
        im.thumbnail((tile, tile))
        x, y = (i % cols) * tile, (i // cols) * (tile + 20)
        M.paste(im, (x + (tile - im.width) // 2, y + 20))
        d.text((x + 6, y + 4), (labels[i] if labels else files[i].split("_")[-1]), fill=(240, 230, 210))
    M.save(out)


if __name__ == "__main__":
    montage(sys.argv[2:], sys.argv[1])
