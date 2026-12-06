from sc8pr import Sketch, Image, TOPLEFT
import json, sys


def main():
    fn = sys.argv[1] if len(sys.argv) > 1 else input("File? ")
    if not len(fn): fn = "qr.gif"
    Sketch().config(filename=fn).play()

def probe(srf):
    px_color = colors(srf)
    row_data = row(srf, px_color)
    px = min(row_data)
    w = srf.get_width()
    print("Image Size:", w)
    print("Row 0:", row_data)
    print(f"{w//px} Square @ {px} pixels?")
    px = int(input("Pixels per square: "))
    return px, px_color

def setup(sk):
    img = Image(sk.filename).crop()
    srf = img.image
    px, px_color = probe(srf)

    data = []
    for r in range(0, img.height, px):
        data.append(row(srf, px_color, r, px))
    with open(sk.filename + ".txt", "x") as f:
        output(data, f)
    sk.quit = True

def output(data, f):
    for i in range(len(data)):
        if max(data[i]) < 36:
            s = ""
            for x in data[i]:
                s += f"{x}" if x < 10 else chr(55 + x)
            data[i] = s
    data = f.write(json.dumps(data).replace(' ', ''))

def row(srf, px_color, r=0, px=1):
    data = []
    color = 0
    count = 0
    for c in range(0, srf.get_width(), px):
        px = srf.get_at([c, r])
        if px == px_color[color]:
            count += 1
        else:
            data.append(count)
            count = 1
            color = 1 - color
    if count: data.append(count)
    return data

def colors(srf):
    clist = []
    for x in range(srf.get_width()):
        c = srf.get_at([x, 0])
        if c not in clist: clist.append(c)
    return clist

main()
