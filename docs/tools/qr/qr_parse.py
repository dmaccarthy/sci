from sc8pr import Sketch, Image, TOPLEFT
import json

def setup(sk):
    img = Image("desmos.gif").crop()
    srf = img.image
    w, h = img.size
    sk.size = w, h
    sk += img.config(anchor=TOPLEFT)
    px_color = colors(srf)
    px = min(row(srf, px_color))
    data = []
    for r in range(0, h, px):
        data.append(row(srf, px_color, r, px))
    data = json.dumps(data).replace(' ', '')
    print(data)

def row(srf, px_color, r=0, px=1):
    data = []
    color = 0
    count = 0
    for c in range(0, srf.get_width(), px):
        px = srf.get_at([c, r])
        if px == px_color[color]:
            count += 1
            # print(c, count, px)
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


Sketch().play()
