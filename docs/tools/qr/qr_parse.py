from sc8pr import Sketch, Image
import json, sys


def main():
    fn = sys.argv[1] if len(sys.argv) > 1 else input("File? ")
    if not len(fn): fn = "qr.gif"
    Sketch().config(filename=fn).play()

def probe(srf):
    row_data = row(srf, 1)
    px = min(row_data)
    w = srf.get_width()
    print("Image Size:", w)
    print("Row 0:", row_data)
    print(f"{w//px} Square @ {px} pixels?")
    px = int(input("Pixels per square: "))
    return px

def setup(sk):
    img = Image(sk.filename).crop()
    srf = img.image
    px = probe(srf)
    data = []
    for r in range(0, (img.height // px) * px, px):
        data.append(row(srf, r, px))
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

def row(srf, r=0, pixel=1):
    data = []
    black = 1
    count = 0
    w = (srf.get_width()) // pixel * pixel
    for c in range(0, w, pixel):
        px = srf.get_at([c + pixel//2, r + pixel//2])
        isblack = min(px) < 240
        if isblack and black or not (isblack or black):
            count += 1
        else:
            data.append(count)
            count = 1
            black = 1 - black
    if count: data.append(count)
    return data

main()
