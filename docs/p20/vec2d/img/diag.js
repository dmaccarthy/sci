scripts.cache["p20/vec2d/img/diag"] = {

Ex1: sel => {
    let svg = new SVG2(sel, {lrbt: [-4, 3, -3, 3], scale: 50, margin: 8, grid: 0.5});
    svg.ticks_xy([-4, 3, 1], [-3, 3, 1], {default: true, removeZero: true});
    svg.text("m", [3, 3, "tr"], 0, ["sans", 18]);
    let g = svg.group("#0065fe");
    g.circle("5", [-3, 2]);
    g.circle("5", [2, -2]);
    css(svg.line([-3, 2], [-1, 2]), ".Toggle0", "black@2");
    svg.arrow({tail: [-3, 2], tip: [2, -2]}, {tail: "7"}).css("arrow");
    svg.group(".Toggle0").mjax("\\theta", {scale: 0.8}, [-2.2, 1.75]);
    svg.mjax("\\va{d}_i", null, [-3.6, 2.1], "#0065fe");
    svg.mjax("\\va{d}_f", null, [2.7, -1.9], "#0065fe");
    svg.mjax("\\Delta\\va{d}", null, [0.2, 0.6], "red");
    svg.click_toggle(1);
},

Ex2: (sel) => {
    let svg = SVG2.vec_diag(sel, [vec2d(35, 125)], {lrbt: [-25, 5, -5, 32.5],
        scale: 12, margin: 8, grid: 2.5, label: [5, 0]});
    svg.$.find(".Component").remove();
    svg.gtext("m", "sans", [2.5, 30]);
},

Ex3: (sel) => {
    let F1 = vec2d(25, 62), F2 = vec2d(30, -70);
    let svg = SVG2.vec_diag(sel, [F1, F2], {lrbt: [-3, 24, -9, 24],
        scale: 12, margin: 8, grid: 1.5, label: [3, 0]});
    css(svg.line(F1, F1.plus([4, 0])), ".Toggle1", "black@1");
    svg.$.find(".Component").remove();
    svg.gtext("N", "sans", [1.5, 24]);
    let g = svg.$.find("g.Arrow");
    for (let i=0;i<g.length;i++) $(g[i]).addClass(`Toggle${i}`);
    svg.click_toggle(3);
},

Q1: (sel, comp) => {
    let svg = SVG2.vec_diag(sel, [[-2, 4]], {shift: [3, -2], lrbt: [0, 4.5, -3.5, 3.5],
        scale: 50, margin: [32, 10, 2, 2], grid: 0.5, label: [1, 0]});
    svg.$.find("g.LabelY text.Zero").removeClass("Zero");
    svg.gtext("m", "sans", [0.1, -3, "l"]);
    let diag = svg.$.find(".TipToTail2D");
    let yellow = diag.find(".Component");
    if (!comp) yellow.remove();

    svg.mjax("\\va{d}_i", null, [3.2, -2.7], "#0065fe");
    svg.mjax("\\va{d}_f", null, [1, 2.6], "#0065fe");
    svg.mjax("\\Delta\\va{d}", null, [2.7, 0.5], "red");
    svg.mjax("\\theta", {scale: 0.9}, [3.3, -1.7]);

    let g = svg.group();
    g.line([3, -2], [4, -2]).css({stroke: "black"});
    g.circle("5", [3, -2]);
    g.circle("5", [1, 2]);
    g.$.insertBefore(diag).find("circle").css({fill: "#0065fe"});
    if (comp) svg.$.on("click", () => yellow.fadeToggle());
},

Q2: (sel) => {
    let svg = SVG2.vec_diag(sel, [vec2d(80, 148)], {lrbt: [-80, 0, -10, 50],
        scale: 5, margin: 8, grid: 5, label: [10, 0]});
    svg.$.find(".Component").remove();
    svg.gtext("km/h", "sans", [-75, -10]);
    svg.gtext("32.0°", "sans", [-15, 3]);
},

Q3: (sel) => {
    let svg = SVG2.vec_diag(sel, [vec2d(15, -65)], {lrbt: [-2, 10, -15, 2],
        scale: 24, margin: 8, grid: 1, label: [2, 0]});
    svg.$.find(".Component").remove();
    svg.gtext("kN", "sans", [9, 1]);
    svg.gtext("65.0°", "sans", [2.5, -1.75]);
},

Q4: (sel) => {
    let svg = SVG2.vec_diag(sel, [vec2d(25, 45), vec2d(35, 192)], {lrbt: [-18, 20, -6, 24],
        scale: 10, margin: 8, grid: 2, label: [4, 0]});
    svg.$.find(".Component").remove();
    svg.gtext("m", "sans", [2, 24]);
    svg.mjax("\\Delta\\va{d}_1", null, [11, 6], "red");
    svg.mjax("\\Delta\\va{d}_2", null, [2, 18], "red");
    svg.mjax("\\Delta\\va{d}", null, [-11, 3], "#0065fe");
},

Q5: (sel, args) => {
    let [Fg, a, mu] = args;
    let svg = new SVG2(sel, {lrbt: [-1, 1.5, -4, 0.5], scale: 92, margin: [10, 6, 10, 10], grid: 0.25});
    svg.ticks_xy([-1, 1.5, 1], [-4, 0.5, 1], {default: true, removeZero: true});
    let Fn = Fg * cos(a);
    let vecs = [[0, -Fg], vec2d(Fn, 90-a)];
    if (mu) {
        vecs.push(vec2d(mu * Fn, 180-a));
        svg.mjax("\\va{F}_f", null, [0.7, 0.2, "l"], "red");
    }
    let tip = svg.tip_to_tail(vecs).$;
    tip.find(".Component").remove();
    svg.text("N", [0.1, -4], 0, ["sans", 15]);
    svg.mjax("\\va{F}_g", null, [-0.5, -1.5], "red");
    svg.mjax("\\va{F}_n", null, [0.75, -2], "red");
    svg.mjax("\\va{F}_{net}", null, [0.5, 0.4, "r"], "#0065fe");
    css(svg.line([-1, tan(a)], [1.5, -1.5*tan(a)]), "lightgrey@1").insertBefore(tip);
},

};
