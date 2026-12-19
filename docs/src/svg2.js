/**
Simple JavaScript animations rendered in an <svg> element
(c) 2023-2026 by D.G. MacCarthy <sc8pr.py@gmail.com>
**/


class SVG2group {

constructor(parent, g) {
    if (parent) {
        this.element = g ? $(g)[0] : document.createElementNS(SVG2.nsURI, "g");
        this.element._gr = this;
        this.$ = $(this.element);
        this.$.appendTo(g ? g.$ : parent.$);
        this.svg = parent.svg;
        this._pivot = new RArray(0, 0);
        this._shift = new RArray(0, 0);
        this._vel = new RArray(0, 0);
        this._acc = new RArray(0, 0);
        this.thetaMode = 1;
        this._theta = 0;
        this.omega = 0;
        this.alpha = 0;
    }
}


/*** Grouping ***/

group(...css) {
    let g = new SVG2group(this.svg, this.create_child("g"));
    if (css) g.css(...css);
    return g;
}

scaled(s) {return new SVG2scaled(this.svg, this.create_child("g"), s)}

get parent() {
    let p = this.$.parent().closest("g, svg");
    return p.length ? p[0]._gr : null;
}

gpath() {
/* Return a path array from the <svg> element to the current <g> */
    let p = this.parent;
    let a = [this];
    return p ? p.gpath().concat(a) : a;
}


/*** Searchimg items ***/

get key() {return this._key}

set key(k) {
    let svg = this.svg;
    if (k) {
        if (svg._key_map[k]) throw(`Key '${k}' already exists`);
        svg._key_map[k] = this;
    }
    else delete this._key;
}

find(k, n) {
    if (k instanceof $) k = k[0];
    if (k instanceof SVGElement) return k._gr;
    let g = this.svg._key_map[k];
    if (!g) {
        g = this.$.find(k)[n ? n : 0];
        g = g ? g._gr : null;
    }
    return g;
}

find_all(selector) {
    let g = [];
    for (let e of this.$.find(selector))
        if (e._gr instanceof SVG2group) g.push(e._gr);
    return g;
}

set_toggles = function(n, ...args) {
    for (let arg of args) {
        if (!(arg instanceof Array)) arg = [arg];
        this.find(...arg).addClass(`Toggle${n}`);
    }
}


/*** Modifying properties ***/

create_child(tag, attr, html) {
/* Create a child element of the <g> element */
    let c = $(document.createElementNS(SVG2.nsURI, tag));
    c.attr(attr ? attr : {});
    if (html) c.html(html);
    return c.appendTo(this.element);
}

config(attr) {
/* Encapsulate multiple attributes */
    for (let k in attr) this[k] = attr[k];
    return this.update_transform();
}

addClass(...args) {
/* Call jQuery.addClass */
    this.$.addClass(...args);
    return this;
}

css(...rules) {
/* Apply CSS rules to <g> */
    SVG2.style(this.$, ...rules);
    return this;
}

update_transform() {
/* Calculate and set the transform attribute */
    let svg = this.svg;
    let a = this.theta * svg.angleDir;
    let [x, y] = svg.scale.times(this.shift);
    let f = (x) => x.toFixed(svg.decimals);
    let t = x || y ? `translate(${f(x)} ${f(y)})` : "";
    if (a) {
        let [px, py] = svg.a2p(...this.pivot);
        t += ` rotate(${f(a)} ${f(px)} ${f(py)})`;
    }
    t = t.trim();
    if (t.length) this.$.attr("transform", t);
    else this.$.removeAttr("transform");
    return this;
}


/*** Coordinates and metrics ***/

cs_radius(r) {return typeof(r) == "string" ? parseFloat(r) / this.svg.unit : r}
px_radius(r) {return typeof(r) == "string" ? parseFloat(r) : r * this.svg.unit}

px_size(sz) {
/* Convert [w, h] to pixel units */
    if (sz == null) sz = [0, 0];
    let [w, h] = sz;
    let [sx, sy] = this.svg.scale;
    w = typeof(w) == "string" ? parseFloat(w) : Math.abs(w * sx);
    h = typeof(h) == "string" ? parseFloat(h) : Math.abs(h * sy);
    return new RArray(w, h);
}

cs_size(sz) {
/* Convert [w, h] to coordinate system units */
    if (sz == null) sz = [0, 0];
    let [w, h] = sz;
    let [sx, sy] = this.svg.scale;
    if (typeof(w) == "string") w = parseFloat(w) / Math.abs(sx);
    if (typeof(h) == "string") h = parseFloat(h) / Math.abs(sy);
    return new RArray(w, h);
}

coord_from_parent(xy) {
/* Apply rotation and shift to convert parent <g> coordinates xy relative to child */
    let a = this.theta * this.svg.angleDir;
    xy = this._shift.neg().plus(xy);
    return transform({angle: a, deg: true, center: this._pivot}, xy)[0];
}

coord_to_parent(xy) {
/* Apply rotation and shift to convert child <g> coordinates xy relative to parent */
    let a = this.theta * this.svg.angleDir;
    return transform({angle: -a, deg: true, center: this._pivot, shift: this._shift}, xy)[0];
}

coord_to_svg(xy) {
/* Apply rotation and shift to convert <g> coordinates xy relative to <svg> */
    let g = this;
    while (g.parent) {
        xy = g.coord_to_parent(xy);
        g = g.parent;
    }
    return xy;
}

coord_from_svg(xy) {
/* Apply rotation and shift to convert <svg> coordinates xy relative to <g> */
    let p = this.gpath();
    for (let i=1;i<p.length;i++) {
        xy = p[i].coord_from_parent(xy);
    }
    return xy;
}

get bbox_px() {return this.element.getBBox()}

get bbox_cs() {
/* Get bounding box prior to rotation or shift */
    let svg = this.svg;
    let b = this.element.getBBox();
    let xy0 = new RArray(b.x, b.y);
    let xy1 = xy0.plus([b.width, b.height]);
    xy0 = svg.p2a(...xy0);
    xy1 = svg.p2a(...xy1);
    return {x: xy0[0], y: xy0[1], width: Math.abs(xy1[0] - xy0[0]), height: Math.abs(xy1[1] - xy0[1])};
}

draw_bbox(orig, draw) {
/* Draw the transformed or original bounding rectangle and pivot point*/
    let g = (orig ? this.svg : this).group();
    if (!draw) {
        css(g.circle("3", this.pivot));
        draw = 1;
    }
    // else draw = 3;
    let b = this.bbox_cs;
    if (draw & 1) css(g.rect([b.width, b.height], [b.x, b.y, "tl"]), {"fill-opacity": 0.2});
    if (draw & 2) css(g.circle("3", this.pivot));
    return g.css({"fill-opacity": 0.7});
}

static _anchor(posn) {
    if (posn == null) posn = [0, 0];
    if (posn.length == 4) return posn;
    if (posn.length == 3) return [posn[0], posn[1], ...SVG2.parse_anchor(posn[2])];
    if (posn[0] instanceof Array) {
        let a = typeof(posn[1]) == "string" ? SVG2.parse_anchor(posn[1]) : posn[1];
        return [...posn[0], ...a];
    }
    return [...posn, 0.5, 0.5];
}

rect_xy(size, posn) {
/* Get bounding rectangle in pixel coordinates */
    let [x, y, ax, ay] = SVG2._anchor(posn);
    let svg = this.svg;
    let [w, h] = this.px_size(size);
    [x, y] = svg.a2p(...this.cs_size([x, y]));
    return [w, h, x - ax * w, y - ay * h];
}

align(posn, dim) {
/* Align the group based on its bounding box */
    if (posn == null) {
        posn = this._aligned_posn;
        if (posn == null) return this;
        [posn, dim] = posn;
    }
    let [x, y, ax, ay] = SVG2._anchor(posn);
    let [sx, sy] = this.svg.scale;
    let b = this.bbox_cs;
    if (dim) dim = dim.trim().toLowerCase();
    if (dim != "y") x -= ax * b.width * (sx < 0 ? -1 : 1);
    if (dim != "x") y -= ay * b.height * (sy < 0 ? -1 : 1);
    return this.config({_aligned_posn: [posn, dim], shift: [x - b.x, y - b.y]}); //.shift_by();
}

realign_text(t, n) {
    clearTimeout(this.realign_text_timeout);
    if (n == null) n = 10;
    if (t !== false) for (let g of this.find_all("g")) {
        if (g._aligned_posn && g.$.find("text").length) console.log(g.align());
    }
    if (t && n > 1) this.realign_text_timeout = setTimeout(() => this.realign_text(t, n-1), t);
}


/*** Kinematics getters and setters ***/

get pivot() {return this._pivot};
get shift() {return this._shift};
get vel() {return this._vel}
get acc() {return this._acc}
get theta() {return this._theta}

set pivot(xy) {this._pivot = new RArray(...this.cs_size(xy))}
set shift(xy) {this._shift = new RArray(...this.cs_size(xy))}
set vel(xy) {this._vel = new RArray(...this.cs_size(xy))}
set acc(xy) {this._acc = new RArray(...this.cs_size(xy))}

set theta(a) {
    if (this.thetaMode) {
        while (a >= 360) a -= 360;
        while (a < 0) a += 360;
    }
    this._theta = a;
}

shift_by(xy) {
    this._shift = this._shift.plus(this.cs_size(xy));
    return this.update_transform();
}

update(dt) {
/* Update kinematics */
    let alpha = this.alpha;
    let omega = this.omega;
    if (alpha) {
        this.omega += dt * alpha;
        omega += dt / 2 * alpha;
    }
    if (omega) this.theta = this.theta + dt * omega;
    let v = this._vel;
    let a = this._acc;
    if (v || a) {
        let dv = a.times(dt / 2);
        v = v.plus(dv);
        this._vel = v.plus(dv);
        this._shift = this._shift.plus(v.times(dt));
    }
    return this.update_transform();
}

get animated() {return this.svg.items.indexOf(this) > -1}
set animated(a) {SVG2.set_animated(this, a)}


/*** Clipping ***/

clip_path(id, clone) {
/* Clone or move the <g> content to a <clip_path> */
    let e = this.$;
    let cp = $(document.createElementNS(SVG2.nsURI, "clipPath")).attr({id: id});
    cp.appendTo(this.svg.defs[0]);
    if (clone) cp.html(e.html());
    else e.children().appendTo(cp);
    let tr = e.attr("transform");
    if (tr) cp.children().attr({"transform": tr});
    return cp;
}

clip(id) {
/* Set the clip-path attribute */
    this.$.attr({"clip-path": `url(#${id})`});
    return this;
}


/*** Basic shapes ***/

line(p1, p2, selector) {
/* Modify or append a <line> to the <g> element */
    let e = selector ? $($(selector)[0]) : this.create_child("line");
    let svg = this.svg;
    let f = (x) => x.toFixed(svg.decimals);
    let [x1, y1] = svg.a2p(...this.cs_size(p1));
    let [x2, y2] = svg.a2p(...this.cs_size(p2));
    return e.attr({x1: f(x1), y1: f(y1), x2: f(x2), y2: f(y2)});
}

circle(r, posn, selector) {
/* Modify or append a <circle> to the <g> element */
    let e = selector ? $($(selector)[0]) : this.create_child("circle");
    let svg = this.svg;
    let f = (x) => x.toFixed(svg.decimals);
    r = svg.px_radius(r);
    let d = `${f(2*r)}`;
    let [w, h, x, y] = this.rect_xy([d, d], posn);
    return e.attr({r: f(r), cx: f(x + w / 2), cy: f(y + h / 2)});
}

ellipse(r, posn, selector) {
/* Modify or append an <ellipse> to the <g> element */
    let e = selector ? $($(selector)[0]) : this.create_child("ellipse");
    let svg = this.svg;
    let f = (x) => x.toFixed(svg.decimals);
    let [rx, ry] = svg.px_size(r);
    let [w, h, x, y] = this.rect_xy([f(2*rx), f(2*ry)], posn);
    return e.attr({rx: f(rx), ry: f(ry), cx: f(x + w / 2), cy: f(y + h / 2)});
}

rect(size, posn, selector) {
/* Modify or append a <rect> to the <g> element */
    let e = selector ? $($(selector)[0]) : this.create_child("rect");
    let f = this.svg.fix();
    let [w, h, x, y] = this.rect_xy(size, posn);
    return e.attr({width: f(w), height: f(h), x: f(x), y: f(y)});
}

poly(points, closed) {
/* Modify or append a <polygon> or <polyline> to the <g> element */
    let attr = {points: this.svg.pts_str(points)};
    return $(closed)[0] instanceof SVGElement ? $(closed).attr(attr) :
        this.create_child(closed ? "polygon" : "polyline", attr);
}

rect_round(size, r, posn, selector) {
/* Rectangle with rounded corners */
    let rect = this.rect(size, posn, selector);
    r = this.px_radius(r);
    return rect.attr({rx: r, ry: r});
}


/*** Images ***/

_img_size(size, wh) {
    if (!size) size = {scale: 1};
    let s = size.scale;
    if (s) {
        let [w, h] = [wh.width, wh.height];
        if (!(w && h)) console.warn("Sizing image with a dimension of 0")
        size = [(s * w).toFixed(2), (s * h).toFixed(2)];
    }
    else if (!(size instanceof Array)) size = [size, size];
    return size;
}

async image(href, size, posn, selector) {
/* Draw a scaled and aligned image */
    href = new URL(href, location.href).href;
    let e = selector ? $($(selector)[0]) : this.create_child("image");
    return load_img(href).then(img => {
        size = this._img_size(size, {width: img.naturalWidth, height: img.naturalHeight});
        let [w, h, x, y] = this.rect_xy(size, posn);
        let f = (x) => x.toFixed(this.svg.decimals);
        return e.attr({href: href, width: f(w), height: f(h), x: f(x), y: f(y)});
    });
}

static mjax_natural_size(svg) {
/* Get size of MathJax <svg> based on {scale: 1} equal to 30px font */
    let s = 14;
    let w = svg.attr("width");
    let h = svg.attr("height");
    if (w.indexOf("ex") == -1 || h.indexOf("ex") == -1) throw("Expecting 'ex' units in MathJax SVG");
    return {width: s * parseFloat(w), height: s * parseFloat(h)};
}

async mjax(tex, size, posn, color, theta) {
/* Asynchronously render LaTeX to <image> with MathJax */
    let g = this.group();
    let img = g.create_child("image");
    if (size == null) size = {scale: 1};
    tex = tex.replace('↡', "\\scriptsize");
    if (color) tex = `\\color{${color}}{${tex}}`;
    return mjax_svg(tex).then(svg => {
        size = this._img_size(size, SVG2.mjax_natural_size(svg));
        let [w, h, x, y] = this.rect_xy(size, posn);
        let f = (x) => x.toFixed(this.svg.decimals);
        let url = "data:image/svg+xml;base64," + unicode_to_base64(svg[0].outerHTML);
        img.attr({href: url, width: f(w), height: f(h), x: f(x), y: f(y)});
        if (theta) {
            let xy = posn[2] instanceof Array ? posn[1] : [posn[0], posn[1]];
            g.config({theta: theta, pivot: xy});
        }
        return g;
    });
}


/*** More shapes ***/

arrow(pts, options, anchor) {return new SVG2arrow(this, pts, options, anchor)}
locus(eq, param, args) {return new SVG2locus(this, eq, param, args)}
path(start) {return new SVG2path(this, start)}

star(n, far, near) {
    /* Draw an n-pointed star polygon */
    let [sx, sy] = this.svg.scale;
    if (sy < 0) sy = -sy;
    let pts = star_points(n, this.px_radius(far), near == null ? null : this.px_radius(near));
    for (let i=0;i<pts.length;i++) {
        let [x, y] = pts[i];
        pts[i] = [x / sx, y / sy];
    }
    let g = this.group();
    g.poly(pts, 1);
    return g;
}

star_cs(n, far, near) {
    /* Simpler star algorithm but will be distorted if x and y scales differ */
    let pts = star_points(n, this.cs_radius(far), near == null ? null : this.cs_radius(near));
    return this.poly(pts, 1);
}

asterisk(n, far) {
    /* Draw an n-asterisk */
    let g = this.group();
    far = this.cs_radius(far);
    for (let i=0;i<n;i++) {
        let a = 360 * i / n;
        g.group().config({theta: a}).line([0, 0], [0, far])
    }
    return g;
}

chevron(xy, dir, size) {
    if (size == null) size = "7";
    let ratio = size.ratio;
    if (!ratio) ratio = 1;
    else size = size.size;
    let svg = this.svg;
    let s = svg.scale;
    size = this.px_radius(size);
    let dx = -size / s[0], dy = ratio * size / s[1];
    let g = this.group();
    g.poly([[dx, dy], [0, 0], [dx, -dy]]);
    return g.config({shift: xy, theta: dir ? dir : 0});
}

ray(p1, p2, size, ...pos) {
/* Draw a directed segment */
    let g = this.group(".Ray");
    g.line(p1, p2);
    let seg = g.seg = new Segment(...p1, ...p2);
    let svg = this.svg;
    let L = seg.length;
    if (pos.length == 0) pos = [0.5];
    for (let pt of pos) g.chevron(seg.point(pt * L), svg.adjust_angle(seg.deg), size);
    return g;
}

ruler(n, tick, opt) { //width, big, offset, tickSmall, tickBig) {
/* Draw a ruler */
    if (typeof(tick) == "string") tick = parseFloat(tick) / Math.abs(this.svg.scale[1]);
    opt = Object.assign({big: 10, offset: 0, tickSmall: 0.25, tickBig: 0.5}, opt);
    let g = this.group(".Ruler");
    let length = g.rulerLength = tick * (n + 2 * opt.offset);
    let width = opt.width ? opt.width : g.rulerLength / 25;
    g.rect([length, width]);
    let x = tick * opt.offset - length / 2;
    width /= 2;
    for (let i=0;i<=n;i++) {
        g.line([x, -width], [x, width * (2 * (i % opt.big ? opt.tickSmall : opt.tickBig) - 1)]);
        x += tick;
    }
    return g;
}

cylinder(r, L, ellipse_first) {
/* Draw a cylinder; pivot is center of the elliptical "top" */
    r = this.cs_size(r);
    if (typeof(L) == "string") L = Math.abs(parseFloat(L) / this.svg.scale[1]);
    let g = this.group(".Cylinder");
    let p1 = new RArray(r[0], 0);
    let p2 = p1.neg().minus([0, L]);
    let c = g.svg.angleDir == -1 ? 2 : 0;
    if (ellipse_first) g.ellipse(r);
    g.path(p1).ver(-L).arc_to(p2, r, c).ver(0).arc_to(p1, r).close().update();
    if (!ellipse_first) g.ellipse(r);
    return g;
}

lens(diam, depth, ends, n) {
/* Draw a symmetrical converging or diverging lens with parabolic sides */
    if (!ends) ends = 0;
    if (!n) n = 30;
    let g = this.group("black@1", "lightgrey");
    let fn = function*() {
        let a = depth / (diam * diam);
        let q = x => a * x * x - depth + ends;
        for (let i=-n;i<=n;i++) {
            let x = diam * i / n;
            yield [q(x), x];
        }
        for (let i=n;i>=-n;i--) {
            let x = diam * i / n;
            yield [-q(x), x];
        }
    }
    g.poly([...fn()], 1);
    return g;
}

poly_arrow(l, w, ...pts) {
/* Draw a polyline with a triangular arrow at the end */
    let g = this.group();
    let n = pts.length;
    let seg = new Segment(...pts[n-2], ...pts[n-1]);
    pts = [...pts];
    let d = seg.normal.times((w ? w : 0.75 * l) / 2);
    let p0 = pts[n - 1];
    let p2 = pts[n - 1] = seg.point(seg.length - l);
    let p1 = p2.plus(d);
    let p3 = p2.minus(d);
    css(g.poly(pts), "none");
    g.poly([p0, p1, p2, p3], 1);
    return g;
}

make_node(opt) {
/* Compose a closure function to genenerate flow chart nodes */
    if (opt == null) opt = {};
    opt = {shape: [0.8, 0.5], titleY: 0.1, textY: -0.06, space: 0.12, titleStyle: ["bold", 20], ...opt};
    let shape = opt.shape instanceof Function ? opt.shape : g => css(g.rect(opt.shape), "white", "black@1");
    return (title, lines, data) => {
        let g = this.group();
        shape(g, data);
        if (title) g.text(title, [0, opt.titleY, "b"], 0, opt.titleStyle);
        let y = this.cs_size([0, opt.textY])[1];
        for (let line of lines.split("\\n")) {
            g.text(line, [0, y, "b"]);
            y -= opt.space;
        }
        return g;
    };
}

static node_shape(g, data) {
    if (data == null) data = {};
    let shape = data.shape ? data.shape : 0;
    let size = data.size;
    if (!size) size = [0.8, 0.5];
    let g1 = data.theta ? g.group().config({theta: data.theta}) : g;
    let s;
    let [x, y] = new RArray(...size).times(0.5);
    switch(shape) {
        case 0: s = g1.rect(size); break;
        case 1: s = g1.ellipse([x, y]); break;
        case 2: // Trapezoid
            let slant = data.slant ? data.slant : 0.15;
            s = g1.poly([[(1 + slant) * x, y], [(1 - slant) * x, -y], [-(1 + slant) * x, -y], [-(1 - slant) * x, y]], 1);
            break;
    }
    css(s, "white", "black@1");
}

flame(r) {
/* Draw a flame-shaped path */
    let g = this.group();
    let pts = [[20, 9],
        [-30, 18], [0, -12],
        [-26, 80], [-50, 50],
        [-4, 120], [-10, 100],
        [-10, 142], [0, 130],
        [12, 120], [4, 140],
        [14, 100], [16, 110],
        [20, 73], [12, 80],
        [20, 9], [48, 40],
    ];
    r /= 144 * (8875 / 9000);
    for (let i=0;i<pts.length;i++) 
        pts[i] = new RArray(...pts[i]).times(r);
    let i = 0;
    let p = g.path(pts[i++]);
    while (i < pts.length) {
        p.quad_to(pts[i], pts[i+1]);
        i += 2;
    }
    p.update();
    return g;
}

candle(f, r, L) {
/* Draw a lit candle */
    if (!r) r = f / 6;
    let g = this.group("black@1", "yellow");
    g.cylinder([r, r/3], L ? L : 3 * r).css("lightgrey");
    g.line([0, 0], [0, f/4]);
    g.flame(f/2).shift_by([0, f/12]);
    return g;
}

bullet(r, L, f, b) {
/* Draw a bullet */
    if (!L) L = 7 * r;
    if (!b) b = 0.02;
    let g = this.group();
    let p = g.path([(b - 1) * L, -r]);
    let x = -L * (f ? f : 0.35);
    p.hor(x);
    p.quad_to([x, r], [-x, 0])
    p.line_to([(b - 1) * L, r]);
    p.update();
    b *= 2;
    g.rect([b * L, 2 * (1 + b) * r], [-L, 0]);
    return g;
}

plusminus(s, plus, thick) {
/* Draw a plus or minus */
    let svg = this.svg;
    let g = this.group();
    if (!thick) thick = 0.17;
    s = svg.cs_radius(s);
    let [x, y] = svg.cs_size([s, s]).times(0.5);
    let [dx, dy] = [x * thick, y * thick];
    let pts = plus ? [[dx, y], [dx, dy], [x, dy], [x, -dy], [dx, -dy], [dx, -y],
        [-dx, -y], [-dx, -dy], [-x, -dy], [-x, dy], [-dx, dy], [-dx, y]] :
        [[x, dy], [x, -dy], [-x, -dy], [-x, dy]];
    g.poly(pts, 1);
    return g;
}

stickman(h) {
/* Add a stick man as an SVG2group instance */
    let g = this.group(".Stickman", "none", "black@3");
    if (typeof(h) == "string") h = Math.abs(parseFloat(h) / this.svg.scale[1]);
    let r = h / 8;
    g.circle(r, [0, 7 * r]);
    g.line([0, 6 * r], [0, 3 * r]);
    let w = 1.2 * r;
    g.poly([[-w, 0], [0, 3 * r], [w, 0]]);
    let pt = new RArray(0, 5 * r);
    r *= 1.5;
    g.poly([pt.plus(vec2d(r, uniform(150, 210))), pt, pt.plus(vec2d(r, uniform(-30, 30)))]);
    return g;
}

coil(size, n, reverse, r, axle) {
/* Draw a coil frame with turns of wire and axle */
    let g0 = this.group();
    g0.$.addClass("Coil");
    let g = reverse ? g0.scaled([-1, 1]) : g0;
    let [w, h] = size;
    if (!n) n = 15;
    if (!r) r = h / n / 4;
    g.rect(size);
    for (let i=0;i<n+0.5;i++) {
        let y = (h - 6 * r) * (i - n / 2) / n;
        let path = g._turn(size[0], r, i == n ? 2 : 3).config({shift: [0, y]});
        path.$.addClass("Wire");
        if (i == 0 || i == n) {
            y += r * (i ? 2 : -2);
            g.line([w / 2, y], [w / 2 + 2 * r, y]).addClass("Wire");
        }
    }
    if (axle == null) axle = 0.7 * r;
    if (axle) g.circle(axle);
    return g0;
}

_turn(w, r, circ) {
/* Render a turn of wire as a path */
    // console.log(w, r, circ);
    let g = this.group();
    if (circ == null) circ = 0;
    w /= 2;
    let p = g.path([w, circ & 1 ? 4 * r : 2 * r]);
    if (circ & 1) p.arc([w, 3 * r], -90);
    p.line_to([-w, -2 * r]);
    if (circ & 2) p. arc([-w, -r], 90, 2);
    p.update();
    return g;
}

vec_in_out(r, into, color) {
/* Symbol for vector into or out of the page */
    if (!color) color = "black@2";
    let g = this.group("none");
    r = this.cs_radius(r);
    css(g.circle(r), color);
    let p = into ? g.plusminus(1.2 * r, into).config({theta: 45}) : g.circle(r / 4);
    css(p, "none@", color.split("@")[0]);
    return g;
}

mag_compass(r) {
    let g = this.group("white", "black@1");
    let x = r / 5;
    g.circle(r);
    css(g.poly([[-x, 0], [x, 0], [x, 3*x], [0, 4*x], [-x, 3*x]], 1), "red");
    x *= -1;
    css(g.poly([[-x, 0], [x, 0], [x, 3*x], [0, 4*x], [-x, 3*x]], 1), "black");
    return g;
}

photogate_side(size, m) {
    let g = this.group();
    if (!m) m = -1.75;
    if (m > 0) m = -m;
    let x = 3.8;
    let pts = [[-1/m - x, -1], [-1/m, -1], [-2/m, -2], [-2/m - 5, -2], [3/m - 5, 3], [3/m, 3], [2/m, 2], [2/m - x, 2]];
    x = size / 6;
    let d = new RArray(0, -x);
    for (let i=0;i<pts.length;i++) pts[i] = new RArray(...pts[i]).times(size/6);
    g.poly([pts[7], pts[6], d.plus(pts[6]), d.plus(pts[7]).plus([-x/m, 0])], 1);
    g.poly(pts, 1);
    g.poly([pts[3], pts[2], d.plus(pts[2]), d.plus(pts[3])], 1);
    g.poly([pts[4], pts[3], d.plus(pts[3]), d.plus(pts[4])], 1);
    g.circle(x/8, pts[6].minus([x/2, x/2]));
    return g;
}


/*** Text ***/

text(text, posn, theta, css) {return new SVG2text(this, text, posn, theta, css)}
gtext(text, css, posn, theta) {return new SVG2text(this, text, posn, theta, css)}


/*** Plotting ***/

grid(x, y, appendAxes) {
/* Draw a coordinate grid */
    let g = this.group("grid");
    this._grid(g, x, y);
    this._grid(g, y, x, 1);
    let e = g.$.addClass("Grid");
    if (appendAxes == null || appendAxes) // Modified!
        e.find(".Axis").appendTo(e);
    return g;
}

_grid(g, x, y, swap) {
/* Draw the x (swap=false) OR y (swap=true) portion of the coordinate grid */
    if (x.length == 3) {
        let [x0, x1, dx] = x;
        let [y0, y1] = y;
        [x0, x1] = [Math.min(x0, x1), Math.max(x0, x1)];
        [y0, y1] = [Math.min(y0, y1), Math.max(y0, y1)];
        if (dx < 0) dx = -dx;
        let ddx = dx / 1000;
        x1 += ddx;
        while (x0 <= x1) {
            let pts = swap ? [[y0, x0], [y1, x0]] : [[x0, y0], [x0, y1]];
            let line = g.line(...pts);
            if (Math.abs(x0) < ddx) line.addClass("Axis").css({stroke: "black", "stroke-width": "1px"});
            x0 += dx;
        }
    }
}

ticks(opt) { /*
    x, y: Specify coordinates of ticks and labels
    size: Tick extent below and above
    label: Function or decimal places for labels
    skip: Labeling interval
    major: Factor by which to increase major tick size
    anchor, shift: Adjust location of labels
    theta: Orientation of labels
    css: Styling for labels
*/
    let p0, p1, gt, gl, svg = this.svg;
    if (opt.default) opt = {size: true, anchor: true, label: 0, css: ["sans", 15], ...opt};
    let [x, y, size, label, skip, major] = [opt.x, opt.y, opt.size, opt.label, opt.skip, opt.major];
    if (!major) major = 1;
    if (size === true) size = ["-6", 0];
    let swap = y instanceof Array;
    if (swap) [x, y] = [y, x];
    if (!y) y = 0;
    let [x0, x1, dx] = x;
    let g = this.group(swap ? ".TicksY" : ".TicksX");
    if (size) {
        gt = g.group(".Ticks", "black@1");
        p0 = svg.cs_size(swap ? [size[0], 0] : [0, size[0]]);
        p1 = svg.cs_size(swap ? [size[1], 0] : [0, size[1]]);
    }
    if (label != null) {
        let [css, shift] = [opt.css, opt.shift];
        let anchor = opt.anchor ? opt.anchor : (swap ? "r" : "t");
        if (anchor === true) { // Avoid dominant-baseline for MS-Word!!
            anchor = swap ? "br" : "b";
            if (!shift) shift = swap ? ["-11", "-5"] : "-23";
        }
        gl = g.group(".Labels", SVG2.parse_anchor(anchor, 1));
        if (css) {
            if (!(css instanceof Array)) css = [css];
            gl.css(...css);
        }
        if (shift) {
            if (!(shift instanceof Array)) shift = swap ? [shift, 0] : [0, shift];
            gl.shift_by(shift);
        }
    }
    let f = isNaN(label) ? label : x => x.toFixed(label);
    let i = 0;
    if (!skip) skip = 1;
    for (let xi = x0; xi <= x1; xi += dx) {
        let is_major = (i++) % skip == 0;
        let mult = is_major ? major : 1;
        let t, zero = Math.abs(xi / dx) < 0.001;
        let dp = swap ? [y, xi] : [xi, y];
        if (size) {
            t = gt.line(p0.times(mult).plus(dp), p1.times(mult).plus(dp));
            if (zero) t.addClass("Zero");
        }
        if (label != null && is_major) {
            let text = f(xi);
            t = gl.text(text, [...dp, false], opt.theta); // anchor
            if (zero) t.$.addClass("Zero");
        }
    }
    return g;
}

ticks_xy(x, y, opt) {
/* Draw ticks/labels on both axes */
    let [optx, opty] = opt instanceof Array ? opt : [opt, opt];

    if (optx == null) optx = {default: true};
    let gx = this.ticks({x: x, ...optx});
    if (optx.removeZero) gx.$.find(".Zero").remove();

    if (opty == null) opty = {default: true};
    let gy = this.ticks({y: y, ...opty});
    if (opty.removeZero) gy.$.find(".Zero").remove();

    return this;
}

plot(points, size, args, theta) {
/* Plot a sequence of points as circles, rectangles, images, text, or custom markers */
    let arr = size instanceof Array;
    let str = size == null;
    if (str && !arr) { // Plot strings as markers
        args = [...args];
        arr = true;
    }
    let g = this.group(".Plot", "#0065fe", str ? "none@" : "black@1");
    if (!(points instanceof Array)) {
        let [x, y] = [points.x, points.y];
        if (!(x instanceof Array)) x = [...x];
        if (y instanceof Function) y = [...fn_eval(y, x)];
        else if (!(y instanceof Array)) y = [...y];
        points = zip(x, y);
    }
    let i = 0;
    for (let pt of points) {
        let gi = g.group().config({theta: theta, shift: pt});
        if (args instanceof Function) args(gi, i);
        else if (args && !str) gi.image(args, size);
        else if (arr) {
            if (str) gi.text(args[i], [0, 0, "b"]);
            else gi.rect(size);
        }
        else gi.circle(size);
        i++;
    }
    return g;
}

error_bar_y(x, y0, y1, dx, _swap) {
    /* Draw x or y error bars */
    dx = this.cs_radius(dx);
    let g = this.group().addClass("ErrorBar");
    if (_swap) {
        g.line([y0, x], [y1, x]);
        x -= dx / 2;
        g.line([y0, x], [y0, x + dx]);
        g.line([y1, x], [y1, x + dx]);    
    }
    else {
        g.line([x, y0], [x, y1]);
        x -= dx / 2;
        g.line([x, y0], [x + dx, y0]);
        g.line([x, y1], [x + dx, y1]);    
    }
    return g;
}

error_bar_x(x0, x1, y, dy) {return this.error_bar_y(y, x0, x1, dy, 1)}


/*** Diagrams  ***/

tip_to_tail(vecs, options) {
/* Draw a 2D "tip-to-tail" vector diagram */
    if (options == null) options = {};
    let g = this.group(".TipToTail2D").css(SVG2._style.arrow);
    let pt = new RArray(0, 0);
    let opt = {tail: "7", ...options};
    for (let v of vecs) {
        let shift = [0, 0];
        if (v[0] instanceof Array) [v, shift] = v;
        let pt0 = pt;
        let tmp = pt0.plus([v[0], 0]);
        pt = pt.plus(v);
        if (v[0] || v[1]) {
            if (v[0]) g.arrow({tail: pt0, tip: tmp}, opt).css(".Component");
            if (v[1]) g.arrow({tail: tmp, tip: pt}, opt).css(".Component");
            g.arrow({tail: pt0, tip: pt}, opt).shift_by(shift);
        }
    }
    if (vecs.length > 1) {
        if (pt[0] && pt[1]) {
            let tmp = [pt[0], 0];
            g.arrow({tail: [0, 0], tip: tmp}, opt).$.addClass("Component Resultant");
            g.arrow({tail: tmp, tip: pt}, opt).$.addClass("Component Resultant");
        }
        g.arrow({tail: [0, 0], tip: pt}, opt).$.addClass("Resultant");    
    }
    let arr = g.$.find("g.Arrow");
    arr.filter(".Resultant").css({fill: "#0065fe"});
    arr.filter(".Component").css({fill: "yellow"});
    return g;
}

energy_flow(data) {
/* Draw an energy flow diagram */
    SVG2.style(this.circle(data.radius), "none", "#0065fe@3");
    let g = this.group("sans", 24);
    let getTeX = (t) => t.charAt(0) == '$' ? t.substring(1) : (SVG2.eq[t] ? SVG2.eq[t] : null);
    for (let item of data.labels) {
        let [txt, pos, color, shift] = item;
        let tex = getTeX(txt);
        if (tex && txt.charAt(0) != "$") console.log(txt, tex);
        if (!color) color = "#0065fe";
        if (tex) this.mjax(tex, null, pos, color);
        else g.text(txt, pos, 0, color);
    }
    g = this.group("arrow");
    for (let item of data.arrows) {
        let [l, pos, angle, txt, color] = item;
        if (!color) color = "#0065fe";
        let a = this.arrow(l, {tail: "6"}).css(color).config({theta: angle, shift: pos});
        if (txt) {
            if (!(txt instanceof Array)) txt = [txt, [l > 0 ? "-6": "6", "12"]];
            a.label(...txt).css({stroke: "none"});
        }
    }
    return this;
}

}


class SVG2scaled extends SVG2group {

constructor(parent, g, scale) {
    super(parent, g);
    let svg = this.svg;
    let f = (x) => x.toFixed(svg.decimals);
    let [x, y] = svg.a2p(0, 0);
    x = f(x); y = f(y);
    let xn = f(-x), yn = f(-y);
    let [sx, sy] = this.scale = typeof(scale) == "number" ? [scale, scale] : scale;
    this.$.attr({transform: `translate(${x} ${y}) scale(${sx} ${sy}) translate(${xn} ${yn}) `});
}

get pivot() {return new RArray(0, 0)};
get shift() {return new RArray(0, 0)};
get theta() {return 0}

update_transform() {return this}

coord_to_parent(xy) {
    let [sx, sy] = this.scale;
    return new RArray(xy[0] * sx, xy[1] * sy);
}

coord_from_parent(xy) {
    let [sx, sy] = this.scale;
    return new RArray(xy[0] / sx, xy[1] / sy);
}

}


class SVG2text extends SVG2group {

constructor(g, text, posn, theta, css) {
    super(g);
    let xy = posn == null ? [0, 0] : [posn[0], posn[1]];
    let anchor = SVG2.parse_anchor(posn && posn.length > 2 ? posn[2] : "", 1);
    this.config({shift: xy, theta: theta}).css(anchor);
    if (css instanceof Array) this.css(...css);
    else if (css) this.css(css);
    let svg = this.svg;
    let e = this.text$ = this.create_child("text");
    e.html(text); //.css(anchor);
    let [x, y] = svg.a2p(0, 0);
    let f = (x) => x.toFixed(svg.decimals);
    e.attr({x: f(x), y: f(y)});
    return;
}

get text() {return this.text$.html()}
set text(t) {this.text$.html(t)}

}


class SVG2arrow extends SVG2group {

constructor(g, info, options, anchor) {
    super(g);
    this.$.addClass("Arrow");
    this.poly$ = this.poly([], 1);
    this.reshape(info, options, anchor);
}

reshape(info, options, anchor) {
    let tail_and_tip = (info) => {
        if (typeof(info) == "number") return [[-info / 2, 0], [info / 2, 0]];
        else {
            let tail = info.tail;
            let tip = info.tip;
            if (tail == null) tail = [0, 0];
            if (tip == null) {
                let angle = info.angle;
                tip = vec2d(info.length, angle ? angle : 0).plus(tail);
            }
            return [tail, tip];
        }
    }

    let svg = this.svg;
    let [tail, tip] = tail_and_tip(info);
    tail = svg.cs_size(tail);
    tip = svg.cs_size(tip);
    let seg = this.seg = new Segment(...tail, ...tip);
    if (!anchor) anchor = 0;
    else if (typeof(anchor) == "string") anchor = ["tail", "center", "tip"].indexOf(anchor) - 1;
    this.pivot = seg[anchor == -1 ? "point1" : (anchor == 1 ? "point2" : "midpoint")];
    let f = (x) => Math.abs(typeof(x) == "string" ? parseFloat(x) : x * svg.scale[1]);
    let opt = {};
    if (options) {
        opt = Object.assign(opt, options);
        if (opt.tail) opt.tail = f(opt.tail);
        if (opt.head) opt.head = f(opt.head);    
    }
    seg = new Segment(...svg.a2p(...tail), ...svg.a2p(...tip));
    let pts = arrow_points(seg.length, opt);
    pts = transform({angle: seg.deg, deg: true, shift: seg.midpoint}, ...pts);
    for (let i=0;i<pts.length;i++) pts[i] = svg.p2a(...pts[i]);
    this.poly(pts, this.poly$);
    return this;
}

label(text, shift) {
/* Add text relative to arrow midpoint */
    return this.text(text, this.seg.midpoint.plus(this.cs_size(shift)), 0, ["sans", "none@"]);
}

}


class SVG2locus extends SVG2group {

constructor(g, eq, param, args) {
    super(g);
    let svg = this.svg = g.svg;
    this.eq = eq;
    if (!param) param = [svg.lrbt[0], svg.lrbt[1]];
    this.param = param.length > 2 ? param : param.concat([svg.$.width() / 3]);
    this.args = args;
    this.poly$ = $(this.css(".Locus").create_child("polyline"));
    this.update();
}

update() {
    SVG2group.prototype.update.call(this);
    let svg = this.svg;
    let t = svg.time;
    let [eq, args] = [this.eq, this.args];
    let [x0, x1, dx] = this.param;
    dx = (x1 - x0) / Math.round(dx);
    x1 += dx / 2;
    let pts = [];
    while (x0 <= x1) {
        let y = eq(x0, t, args);
        if (y === false) return;
        pts.push(typeof(y) == "number" ? [x0, y] : y);
        x0 += dx;
    }
    this.poly$.attr({points: svg.pts_str(pts)});
    return this;
}

}


class SVG2path {

constructor(g, xy) {
    this.g = g;
    this.svg = g.svg;
    this.$ = g.create_child("path", {});
    this.d = "";
    this.move_to(xy == null ? [0, 0] : xy);
}

move_to(xy, c) {
    let svg = this.svg;
    let f = (x) => x.toFixed(svg.decimals);
    let [x, y] = xy;        
    this.x = x;
    this.y = y;
    [x, y] = svg.a2p(...xy);
    this.d += `${c ? c : 'M'} ${f(x)} ${f(y)} `;
    return this;
}

line_to(xy) {return this.move_to(xy, "L")}

lines_to(...points) {
    for (let xy of points)
        this.line_to(xy);
    return this;
}

lines(...points) {
    for (let [x, y] of points) {
        this.line_to([this.x + x, this.y + y]);
    }
    return this;
}

hor(x) { // Move horizontally
    let svg = this.svg;
    let f = (x) => x.toFixed(svg.decimals);
    this.x = x;
    x = svg.a2p(x, 0)[0];
    this.d += `H ${f(x)} `;
    return this;
}

ver(y) { // Move vertically
    let svg = this.svg;
    let f = (x) => x.toFixed(svg.decimals);
    this.y = y;
    y = svg.a2p(0, y)[1];
    this.d += `V ${f(y)} `;
    return this;
}

arc_to(xy, r, choice, rotn) { // Draw a circular or elliptical arc to the specified point
    let svg = this.svg;
    let f = (x) => x.toFixed(svg.decimals);
    let rx, ry;
    if (r instanceof Array) [rx, ry] = r;
    else rx = ry = r;
    [rx, ry] = svg.px_size([rx, ry]);
    rotn = rotn ? f(rotn * svg.angleDir) : "0";
    let [x, y] = xy;        
    this.x = x;
    this.y = y;
    [x, y] = svg.a2p(x, y);
    let large = 0, sweep = 0;
    if (choice) {
        large = choice & 1;
        sweep = choice & 2 ? 1 : 0;
    }
    this.d += `A ${f(rx)} ${f(ry)} ${rotn} ${large} ${sweep} ${f(x)} ${f(y)} `;
    return this;
}

arc(c, a, choice) { // Draw a circular arc to the specified angle
    c = new RArray(...c);
    let d = c.minus([this.x, this.y]).neg();
    let r = d.mag();
    let a0 = d.dir();
    if (choice == null) {
        choice = Math.max(a, a0) - Math.min(a, a0) >= 180 ? 1 : 0;
        if (a < a0) choice += 2;
    }
    let p1 = c.plus([r * cos(a), r * sin(a)]);
    return this.arc_to(p1, r, choice);
}

curve_to(xy, p1, p2) { // Bezier curve to the specified point using two reference points
    let svg = this.svg;
    let f = (x) => x.toFixed(svg.decimals);
    let [x, y] = xy;
    this.x = x;
    this.y = y;
    [x, y] = svg.a2p(x, y);
    let [x1, y1] = svg.a2p(...p1);
    let [x2, y2] = svg.a2p(...p2);
    this.d += `C ${f(x1)} ${f(y1)}, ${f(x2)} ${f(y2)}, ${f(x)} ${f(y)} `;
    return this;
}

quad_to(xy, p) { // Quadratic Bezier curve to the specified point
    let svg = this.svg;
    let f = (x) => x.toFixed(svg.decimals);
    let [x, y] = xy;
    this.x = x;
    this.y = y;
    [x, y] = svg.a2p(x, y);
    let [x1, y1] = svg.a2p(...p);
    this.d += `Q ${f(x1)} ${f(y1)}, ${f(x)} ${f(y)} `;
    return this;
}

close() {
    this.d += "Z ";
    delete this.x;
    delete this.y;
    return this;
}

update() {return this.$.attr({d: this.d.trim()})}

}


class SVG2 extends SVG2group {

constructor(selector, options) {
    super();
    this.svg = this;
    this.element = $(selector).filter("svg")[0];
    selector = this.$ = $(this.element).attr("xmlns", SVG2.nsURI);
    this.element.svg2 = this;
    this.items = [];
    this._key_map = {};
    this.decimals = 2;

    /* <svg> element size */
    let margin = options.margin ? options.margin : 0;
    if (typeof(margin) == "number") margin = [margin, margin, margin, margin];
    if (margin.length == 2) margin = [...margin, ...margin];
    let lrbt = options.lrbt;
    let s = options.scale;
    if (s && !(s instanceof Array)) s = [s, s];
    let [w, h] = options.size ? options.size :
        (s && lrbt.length > 3 ? [s[0] * (lrbt[1] - lrbt[0]) + margin[0] + margin[1] + 1, s[1] * (lrbt[3] - lrbt[2]) + margin[2] + margin[3] + 1] :
            [selector.width(), selector.height()]);
    w = Math.abs(Math.round(w));
    h = Math.abs(Math.round(h));
    selector.attr({width: w, height: h, "data-aspect": w/h, viewBox: `0 0 ${w} ${h}`});

    /* Coordinate system */
    if (lrbt) {
        let [l, r, b, t] = margin;
        if (lrbt.length < 4)
            lrbt = SVG2.auto_lrbt(w - margin[0] - margin[1], h - margin[2] - margin[3], ...lrbt);
        this.coords_by_map([l, h - 1 - b], [lrbt[0], lrbt[2]], [w - 1 - r, t], [lrbt[1], lrbt[3]]);
    }
    else {
        lrbt = [0, w - 1, 0, h - 1];
        this.coords_by_map([0, 0], [0, 0], [1, 1], [1, 1]);
        this.p2a = this.a2p = (x, y) => new RArray(x, y);
    }
    this.lrbt = lrbt;

    /* Draw coordinate grid */
    let grid = options.grid;
    if (grid) {
        let [gx, gy] = typeof(grid) == "number" ? [grid, grid] : grid;
        let x0 = gx * Math.floor(lrbt[0] / gx); // Changed from Math.round
        let y0 = gy * Math.floor(lrbt[2] / gy);
        let g = this.grid([x0, lrbt[1], gx], [y0, lrbt[3], gy], options.appendAxes);
        if (options.noAxes) g.$.find(".Axis").removeClass("Axis").css(SVG2._style.grid);
    }

    /* Animation data */
    this.playing = false;
    this.frameRate = 60;
    this.frameCount = 0;
    this.timeFactor = 1;
    this.time = 0;
}


/*** Static helpers ***/

static gs(...args) {
    let gr = [];
    for (let arg of args) {
        // if (!(arg instanceof SVG2group)) arg = $(arg)[0];
        gr.push(SVG2.g(arg));
    }
    return gr;
}

static g(arg) {
    return (arg instanceof SVG2group ? arg : $(arg)[0])._gr;
}

// static async sleep(t) {await new Promise(r => setTimeout(r, t))}
static make_URL(url) {return new URL(url, SVG2.url).href}

static parse_anchor(s, obj) {
    if (s === false) return obj ? {} : null;
    let x = 0;
    [x, s] = SVG2._parse_anchor(s);
    if (s.length) x += SVG2._parse_anchor(s)[0];
    let [h, v] = [x & 3, (x & 12) / 4];
    if (obj) {
        let obj = {};
        obj["text-anchor"] = ["middle", "start", "end"][h];
        obj["dominant-baseline"] = ["middle", "auto", "hanging"][v];
        return obj;
    }
    return [h == 1 ? 0 : (h == 2 ? 1 : 0.5), v == 1 ? 1 : (v == 2 ? 0 : 0.5)];
}

static _parse_anchor(s) {
    let a = ["left", "right", "bottom", "top"];
    let v = 1;
    s = s.trim().toLowerCase();
    for (let i=0;i<a.length;i++) {
        let ai = a[i];
        if (s.substring(0, ai.length) == ai) return [v, s.substring(ai.length)];
        if (s.charAt(0) == ai.charAt(0)) return [v, s.substring(1)];
        v *= 2;
    }
    return [0, s];
}

static* spring_points(p0, p1, n, dx, dy) {
    let seg = new Segment(...p0, ...p1);
    let L = seg.length;
    if (!dx) dx = L / 10;
    if (!dy) dy = L / 10;
    let dL = (L - 2 * dx) / (2 * n);
    let norm = seg.normal.times(dy);
    yield seg.point(0);
    let x = dx;
    for (let i=0;i<=n;i++) {
        yield seg.point(x).plus(norm.times(i ? (i % 2 ? 1 : -1) : 0));
        x += (i ? 2 : 1) * dL;
    }
    yield seg.point(L - dx);
    yield seg.point(L);
}


/*** Coordinates and metrics ***/

fix() {
    /* */
    return x => {
        let s = x.toFixed(this.decimals);
        if (s.indexOf('e') == -1) {
            let i = s.indexOf('.');
            if (i > -1) {
                let n = s.length - 1;
                while (s.charAt(n) == '0') n --;
                s = s.substring(0, i == n ? n : n + 1);
            }
        }
        return s;
    }
}

static auto_lrbt(w, h, l, r, b, t) {
/* Calculate coordinate limits so axes have the same scale */
    if (t == null) {
        let dy = (h - 1) * (r - l) / (w - 1);
        if (b == null) {
            t = dy / 2;
            b = -t;
        }
        else t = b + dy;
    }
    return [l, r, b, t];
}

get size() {
    let e = this.$;
    return [parseFloat(e.attr("width")), parseFloat(e.attr("height"))];
}

get center() {
    let [l, r, b, t] = this.lrbt;
    return new RArray((l + r) / 2, (b + t) / 2);
}

coords_by_map(p1, a1, p2, a2) {
/* Assign an abstract coordinate system to the drawing */
    let [adx, ady] = new RArray(...a2).minus(a1);
    let [pdx, pdy] = new RArray(...p2).minus(p1);
    let sx = pdx / adx;
    let sy = pdy / ady;
    let s = this.scale = new RArray(sx, sy);
    this.unit = Math.sqrt((sx*sx + sy*sy) / 2);
    this.angleDir = sx * sy < 0 ? -1 : 1;
    let t = new RArray(-1/sx, -1/sy);
    p1 = new RArray(...p1).minus(s.times(a1));
    this.a2p = (x, y) => p1.plus(s.times([x,y]));
    this.p2a = (x, y) => p1.minus([x,y]).times(t);
}

event_coords(ev) {
/* Calculate the coordinates of a mouse event in pixels and using the SVG2 coordinate system */
    let e = this.$;
    let dx = parseFloat(e.css("padding-left")) + parseFloat(e.css("border-left-width"));
    let dy = parseFloat(e.css("padding-top")) + parseFloat(e.css("border-top-width"));
    let r = this.element.getBoundingClientRect();
    let px = new RArray(ev.clientX - (r.x + dx), ev.clientY - (r.y + dy));
    px[0] *= parseFloat(e.attr("width")) / e.width();
    px[1] *= parseFloat(e.attr("height")) / e.height();
    return {pixels: px, coords: this.p2a(...px)};
}

adjust_angle(a, invert) {
/* Adjust rotation angle when x and y scales differ */
    let [sx, sy] = this.scale;
    if (invert) {sx = 1 / sx; sy = 1 / sy}
    return atan2(sy * this.angleDir * sin(a), sx * cos(a));
}

clip_rect(xy, id) {
/* Create a clip path that excludes the margin */
    if (xy == null) xy = 0;
    xy = (xy instanceof Array ? this.cs_size(xy) : this.cs_size([xy, xy])).times(2);
    let clip = this.group();
    let [l, r, b, t] = this.lrbt;
    clip.rect([Math.abs(r - l) + xy[0], Math.abs(t - b) + xy[1]], this.center);
    clip.clip_path(id ? id : "lrbt");
    return this;
}


/*** Converting and saving ***/

get url() {return "data:image/svg+xml;base64," + unicode_to_base64(this.element.outerHTML)}

static async cleanup_svg(svg, bg) {
    // Make new SVGElement without class or style attributes
    svg = $(svg).removeAttr("class style");

    // Remove all data-* attributes
    let attr = svg[0].attributes;
    let keys = [];
    for (let i=0;i<attr.length;i++) {
        let a = attr.item(i);
        if (a.name.split("-")[0] == "data") keys.push(a.name);
    }
    for (let k of keys) svg.removeAttr(k);

    // Add background
    if (bg) {
        svg.appendTo("body");
        let r = $(document.createElementNS(SVG2.nsURI, "rect")).prependTo(svg);
        r.attr({x:0, y:0, width: svg.width(), height: svg.height(), style: `fill: ${bg}`});
        svg.remove();
    }

    // Get <image> list
    let hrefs = [];
    let imgs = [];
    for (let img of svg.find("image")) {
        let href = $(img).attr("href");
        if (href.substring(0, 5) != "data:") {
            imgs.push(img);
            hrefs.push(href);
        }
    }

    // Load images as data URLs
    return load_dataURLs(...hrefs).then(map => {
        for (let i=0;i<hrefs.length;i++) {
            let href = map[hrefs[i]];
            $(imgs[i]).attr({href: href});
        }
        return svg[0];
    });
}

static async svg_to_cv(svg, scale) {
    /* Convert and scale <svg> to <canvas> */
    return load_img("data:image/svg+xml;base64," + unicode_to_base64(svg.outerHTML)).then(img => {
        let j = $(img).appendTo("body");
        let cv = img2canvas(img, scale);
        j.remove();
        return cv;
    });
}

static async open(svg, options) {
    /* Open an HTML blob with the SVG image as a data URL (svg+xml/png/jpeg/webp) */
    if (options == null) options = {};
    return SVG2.cleanup_svg($(svg)[0].outerHTML, options.bg).then(svg => {
        let type = options.type;
        if (type) {
            if (type.indexOf("/") == -1) type = `image/${type}`;
            return SVG2.svg_to_cv(svg, options.scale).then(cv => cv.toDataURL(type));
        }
        else {
            return "data:image/svg+xml;base64," + unicode_to_base64(svg.outerHTML);
        }
    }).then(async (u) => {
        let html = `<!DOCTYPE html><html><head><title>SVG2 Drawing</title></head><body><img src="${u}"/></body></html>`;
        return blobify(html, "text/html").then(b => {
            b.save(options.filename);
            return b;
        });
    });
}

static async save(svg, options) {
    if (options == null) options = {};
    return SVG2.cleanup_svg($(svg)[0].outerHTML, options.bg).then(svg => {
        return blobify(svg.outerHTML, "image/svg+xml");
    }).then(b => b.save(options.filename));
}

save(fn) {SVG2.save(this.element, {filename: fn})}


/*** Other ***/

get defs() {
    let d = this.$.find("defs");
    if (d.length == 0) d = this.create_child("defs").prependTo(this.$);
    return d;
}

gradient(id, c1, c2, x1, x2, y1, y2) {
/* Create a <linearGradient> */
    let elem = (t, a) => {
        let e = document.createElementNS(SVG2.nsURI, t);
        if (a != null) $(e).attr(a);
        return e;
    }

    let e = $(elem("linearGradient", {
        id: id,
        x1 : `${x1 == null ? 0 : x1}%`,
        x2 : `${x2 == null ? 100 : x2}%`,
        y1 : `${y1 == null ? 0 : y1}%`,
        y2 : `${y2 == null ? 0 : y2}%`
    })).appendTo(this.defs[0]);
    e.append(elem("stop", {offset: "0%", "stop-color" : c1}));
    e.append(elem("stop", {offset: "100%", "stop-color" : c2}));
    return this;
}

static create(options) {return new SVG2(document.createElementNS(SVG2.nsURI, "svg"), options)}

update_transform() {return this}

group(...css) {
    let g = new SVG2group(this);
    if (css) g.css(...css);
    return g;
}

pts_str(pts) {
/* Create a string from an array of ordered pairs*/
    let s = "";
    let f = (x) => x.toFixed(this.decimals);
    for (let i=0;i<pts.length;i++) {
        let [x, y] = this.a2p(...this.cs_size(pts[i]));
        s += (s.length ? " " : "") + `${f(x)},${f(y)}`;
    }
    return s;
}


/*** Styling ***/

static style(e, ...rules) {
    if (e instanceof Array) {
        for (let ei of e) SVG2.style(ei, ...rules);
        return e;
    }
    if (e instanceof SVG2group) e = e.$;
    else if (!(e instanceof $)) e = $(e);
    let unit = (s) => isNaN(s) ? s : `${s}px`;
    for (let r of rules) {
        let s = ["string", "number"].indexOf(typeof(r));
        if (s == -1) e.css(r);
        else if (s == 0) {
            if (r.charAt(0) == ".") e.addClass(r.substring(1));
            else if (SVG2._style[r]) e.css(SVG2._style[r]);
            else {
                r = r.split("@");
                if (r.length == 1) e.css({fill: r[0]});
                else {
                    if (r[0]) e.css({stroke: r[0]});
                    if (r[1]) e.css({"stroke-width": unit(r[1])});
                }
            }
        }
        else if (s == 1) e.css({"font-size": unit(r)});
    }
    return e;
}


/*** Animation  ***/

static set_animated(g, a) {
    let svg = g.svg;
    let items = svg.items;
    let i = items.indexOf(g);
    if (a) {if (i == -1) svg.animate(g)}
    else if (i > -1) items.splice(i, 1);
}

animate(...args) {
/* Append an array of animated SVG2group instances */
    for (let arg of args) {
        if (!arg.update) arg = $(arg)[0]._gr;
        if (this.items.indexOf(arg) == -1) this.items.push(arg);
    }
    return this;
}

unanimate(...args) {
/* Remove items from animation */
    let items = this.items;
    for (let i = items.length-1;  i >= 0; i--)
        if (args.indexOf(items[i]) > -1) items.splice(i, 1);
    return this;
}

update(dt) {
/* Update the drawing each frame */
    clearTimeout(this._animate);
    let anim = dt == null;
    if (anim) dt = this.timeFactor / this.frameRate;
    if (this.beforeupdate) this.beforeupdate.call(this);
    for (let item of this.items) {
        try {
            if (item.beforeupdate) item.beforeupdate(); // item
            item.update(dt);
            if (item.afterupdate) item.afterupdate(); // item
        } catch(err) {console.warn(err)}
    }
    this.time += dt;
    dt = 1000 / this.frameRate;
    let ft = this._nextFrame - Date.now();
    if (ft <= 0) {
        ft = 1;
        this._nextFrame = Date.now() + dt - 1;
    }
    else this._nextFrame += dt;
    if (anim) this.frameCount++;
    if (this.afterupdate) this.afterupdate.call(this);
    if (this.playing) {
        this._animate = setTimeout(() => {this.update()}, ft);
        if (this.frameCount % (15 * this.frameRate) == 0 && !this.$.is(":visible"))
            console.warn("Still running...", this);
    }
    return this;
}

play() {
/* Start or resume the animation */
    this.playing = true;
    this._nextFrame = Date.now() + 1000 / this.frameRate;
    if (this._fpsDebug) this._fpsDebug = [this.frameCount, Date.now()];
    return this.update();
}

pause() {
/* Pause the animation */
    clearTimeout(this._animate);
    this.playing = false;
    if (this._fpsDebug) {
        let [n, t] = this._fpsDebug;
        n = this.frameCount - n;
        t = (Date.now() - t) / 1000;
        console.log(`${n} frames / ${t} sec = ${n/t} fps`);
    }
    return this;
}

toggle() {return this.playing ? this.pause() : this.play()}

click_toggle(n, click, init, solo, ...a) {
    if (!a) a = [];
    a.push(false);
    for (let i=0;i<n;i++) a.push(() => {
        let j = i - 1;
        if (solo && i) click_cycle.toggle(this, false, j);
        click_cycle.toggle(this, true, i);
    });
    for (let i=0;i<a.length;i++) {
        let ai = a[i];
        if (ai === true || ai === false)
            a[i] = () => click_cycle.toggle(this, ai, ...range(n));
    }
    click_cycle(this.element, init == null ? -1 : init, ...a);
    if (click) for (let i=0;i<click;i++)
        this.$.trigger("click");
    return this;
}


/*** Diagram helpers ***/

static qr(sel, square, data) {
    /* Draw a QR code */
    let get_data = d => {
        if (typeof(d) == "string") {
            let a = [];
            for (let i=0;i<d.length;i++) {
                let c = d.charCodeAt(i) - 48;
                a.push(c > 9 ? c - 7 : c);
            }
            d = a;
        }
        return d;
    }

    let [r, c] = [data.length, new RArray(...get_data(data[0])).sum()];
    let svg = new SVG2(sel, {lrbt: [0, c * square, -r * square, 0], scale: 1});
    svg.$.attr("shape-rendering", "crispEdges");
    let g = svg.group("black", "none@");

    let sq = square;
    for (let y=0; y<r; y++) {
        let x = 0, black = true;
        let row = get_data(data[y]);
        for (let w of row) {
            if (black) g.rect([w * sq, sq], [x, (0 - y) * square, "tl"]);
            x += w * square;
            black = !black;
        }
    }
}

static graph(sel, opt) {
    /* Draw a scatter plot / line graph [See p20/kin/img/scatter.js#WtLoss for usage] */
    let lrbt = opt.lrbt;
    let ticks = opt.ticks;
    if (ticks.length == 2) ticks = [...ticks, {default: true}];
    if (lrbt == null) {
        let [x, y] = [ticks[0], ticks[1]];
        lrbt = [x[0], x[1], y[0], y[1]];
    }
    let grid = opt.grid;
    let size = {}
    if (opt.size) size.size = opt.size;
    else size.scale = opt.scaleX ? new RArray(grid[0], 1 / grid[1]).times(opt.scaleX) : opt.scale;
    let svg = new SVG2(sel, {lrbt: lrbt, grid: grid, margin: opt.margin, ...size});
    let [x0, x1, y0, y1] = svg.lrbt;
    svg.ticks_xy(...ticks);
    if (opt.titles) {
        let t = svg.group(".Titles", "sans", 18);
        let i = 0;
        for (let x of opt.titles) {
            if (typeof(x) == "string") x = [x, "-44"];
            if (!(x[1] instanceof Array)) {//
                let xnew = i % 2 ? [x[1], (y0 + y1) / 2, "b"] : [(x0 + x1) / 2, x[1], "b"];
                x = [x[0], xnew, ...x.slice(2)];
                if (i == 1 && x.length == 2) x.push(90);
            }
            t.text(...x);
            i++;
        }
    }
    if (opt.loci) {
        let g = svg.group(".Loci", "#0065fe@2", "none");
        for (let p of opt.loci) {
            let style = p.css ? p.css : [];
            if (p.points) {
                let pts = p.points;
                if (pts instanceof Function) pts = [[x0, pts(x0)], [x1, pts(x1)]];
                css(g.poly(pts), ...style);
            }
            else g.locus(p.func, p.param, p.args).css(...style);
        }
    }
    if (opt.plot) {
        let plots = svg.group(".Plots", "#0065fe", "black@1");
        for (let p of opt.plot) {
            let g = plots.plot({x: p.x, y: p.y}, ...p.args);
            if (p.css) g.css(...p.css);
        }
    }
    return svg;
}

static vec_diag(sel, vecs, opt) {
/* Draw a vector diagram in an <svg> tag */
    console.warn("SVG2.vec_diag is deprecated!");
    let svg = new SVG2(sel, opt);
    if (!opt) opt = {};
    let g = svg.tip_to_tail(vecs);
    if (opt.shift) g.config({shift: opt.shift});
    if (opt.label) {
        let [space, n, x, y] = opt.label;
        let [l, r, b, t] = svg.lrbt;
        l = space * Math.ceil(l / space);
        b = space * Math.ceil(b / space);
        let tick = {size: ["-6", 0], css: ["mono", 14], label: n, shift: "-8"};
        if (opt.tick) tick = Object.assign(tick, opt.tick);
        svg.ticks({x: [l, r + space / 10, space], ...tick}).shift_by([0, y ? y : 0]);
        svg.ticks({y: [b, t + space / 10, space], ...tick}).shift_by([x ? x : 0, 0]);
    }
    g.$.appendTo(svg.$);
    svg.$.find(".Zero").hide();
    if (opt.cycle == -1) g.$.find(".Component").hide();
    else if (opt.cycle) svg.vec_cycle(g.$, vecs.length > 1);
    return svg;
}

vec_cycle(g, res) {
/* Default 'click_cycle' for vector diagrams */
    g.find(".Component").hide();
    if (res) click_cycle(this.element, 0,
        () => {g.find(".Component").fadeOut()},
        () => {g.find(".Resultant").fadeOut(); g.find(".Component:not(.Resultant)").fadeIn()},
        () => {g.find(".Component:not(.Resultant)").fadeOut(); g.find(".Component.Resultant").fadeIn()},
        () => {g.find(".Resultant").fadeIn()},
    );
    else this.$.on("click", () => g.find(".Component").fadeToggle());
    return this;
}

static ebg(sel, Emax, step, data, options) {
/* Create an animated energy bar graph */
    options = Object.assign({size: [512, 384], width: 0.5, duration: 0, unit: "J", margin: [32, 4, 44, 16]}, options);
    let n = data.length;
    let svg = new SVG2(sel, {size: options.size, lrbt: [0, n, 0, Emax], margin: options.margin});
    svg.grid([0, n], [0, Emax + step / 2, step]).grid([0, 1, 2], [0, Emax]);

    let bars = [];
    let sym = svg.group(".MJax");
    for (let i=0;i<n;i++) {
        let d = data[i];
        let c = d[2] ? d[2] : "#0065fe"
        bars.push(svg.rect([options.width, 1], [i + 0.5, 1]).css({fill: c}));
        let tex = d[0];
        if (SVG2.eq[tex]) tex = SVG2.eq[tex];
        sym.mjax(tex, null, [[i + 0.5, "-8"], [0.5, 0]], c);
    }
    svg.config({data: data, options: options});
    svg.$.find("g.Grid line.Axis").appendTo(svg.$);

    if (options.E) css(svg.line([0, options.E], [n, options.E]), ".TotalEnergy", "black@2");
    if (options.label) {
        let css = ["sans", 16];
        let [dec, x, skip] = options.label;
        svg.ticks({x: x, y: [0, Emax + step/2, skip ? skip * step : step], label: dec, css: css});
        if (options.unit) svg.text(options.unit, ["6", Emax, "l"], 0, css);
    }

    svg.beforeupdate = function() {
        let t = this.time;
        let opt = this.options;
        if (opt.duration && t > opt.duration) {
            this.pause();
            this.time = opt.duration;
        }
        else {
            let E = 0, calc = 0;
            let w = opt.width;
            let n = bars.length;
            if (opt.duration) t /= opt.duration;
            for (let i=0;i<n;i++) {
                let f = this.data[i][1];
                if (f === true) calc += 1;
                else {
                    let Ei = typeof(f) == "number" ? f : f(t);
                    E += Ei;
                    svg.rect([w, Ei], [i + 0.5, Ei / 2], bars[i]);
                }
            }
            let Ei = (opt.E - E) / calc;
            for (let i=0;i<n;i++) {
                let f = this.data[i][1];
                if (f === true) svg.rect([w, Ei], [i + 0.5, Ei / 2], bars[i]);
            }
        }
    }

    svg.$.on("click", () => {
        if (svg.time >= svg.options.duration && !svg.playing) {
            svg.time = 0;
            svg.update(0);
        }
        else svg.toggle();
    });

    return svg.update(0);
}

}


/*** Data ***/

SVG2.nsURI = "http://www.w3.org/2000/svg";
SVG2.url = location.href.split("#")[0];

SVG2.serif = "'Noto Serif', 'Open Serif', 'Droid Serif', serif";
SVG2.sans = "'Noto Sans', 'Open Sans', 'Droid Sans', Oxygen, sans-serif";
SVG2.mono = "'Noto Sans Mono', Inconsolata, 'Droid Sans Mono', monospace";
// SVG2.symbol = SVG2.serif;

SVG2._style = {
    grid: {stroke: "lightgrey", "stroke-width": "0.5px"},
    arrow: {fill: "red", stroke: "black", "stroke-width": "0.5px", "fill-opacity": 0.8},
    ital: {"font-style": "italic"},
    bold: {"font-weight": "bold"},
    sans: {"font-family": SVG2.sans, "font-size": "18px"},
    serif: {"font-family": SVG2.serif, "font-size": "18px"},
    mono: {"font-family": SVG2.mono, "font-size": "18px"},
};

SVG2.eq = {Ek: "E_k", Eg: "E_g"}


function calendar_icon(n, bg) {
    if (!n) n = new Date().getDate();
    let css = SVG2.style;
    let svg = SVG2.create({scale: 64, margin: 6, lrbt: [-1, 1, -1, 1]});
    if (bg) css(svg.rect([2, 2]), bg);
    css(svg.rect([2, 0.4], [0, 0.8]), "#0065fe", "none@");
    css(svg.poly([[-1 , 1], [-1, -1], [1, -1], [1, 1]]), "#0065fe@8", "none");
    for (x of [1, -1]) css(svg.circle("7", [0.48 * x, 0.8]), "white");
    svg.text(n, [0, -0.7, "b"], 0, ["sans", 80, "bold", "red"]);
    return svg.element.outerHTML;
}
