"""Prints "x y" of a button in a 1080 px wide screenshot, for play.sh. The game is one canvas, so it is found by color."""
import sys
from PIL import Image
what, im = sys.argv[1], Image.open(sys.argv[2]).convert('RGB')
W, H = im.size; px = im.load()
near = lambda c, t: all(abs(a - b) < 12 for a, b in zip(c, t))
if what == 'skip':                                  # top right of the white lesson card
    top = next((y for y in range(H // 6) if all(near(px[x, y + 20], (255, 255, 255)) for x in (400, 540, 680))), None)
    if top is None: sys.exit(1)
    print(W - 140, top + 58)
else:
    color, left = {'fly': ((31, 111, 235), 0), 'privacy': ((125, 211, 252), W // 2)}[what]
    hits = [(x, y) for y in range(H // 5, H) for x in range(0, left or W, 3) if near(px[x, y], color)]
    if what == 'fly': hits = [h for h in hits if near(px[60 + W // 6, h[1]], color)]   # the wide button, not the arrows
    if not hits:                                    # say what the screen shows instead
        small = im.resize((12, 24)); print('screen', W, H)
        for y in range(24): print(' '.join('%02x%02x%02x' % small.getpixel((x, y)) for x in range(12)))
        sys.exit(1)
    xs, ys = zip(*hits); print((min(xs) + max(xs)) // 2, sorted(ys)[len(ys) // 2])
