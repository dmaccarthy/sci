scripts.cache["p20/kin/img/acc"] = {

vt: sel => {
    let pt = [2.5, -9.81 * 2.5];
    let svg = new SVG2(sel, {size: [480, 360], lrbt: [0, 4, -45, 0], grid: [0.5, 5], margin: [62, 12, 12, 28]});
    let tick = {size: ["-6", 0], css: 15, label: 0, shift: "-8"};
    svg.ticks({x: [1, 4.1, 1], ...tick});
    svg.ticks({y: [-45, 1, 5], ...tick});
    let g = svg.group("sans", 18);
    g.text("Time / s", [3.8, "8", "br"]);
    g.text("Velocity / (m/s)", ["-40", -22.5, "b"], 90);
    g = svg.group("#0065fe", "black@1", ".Toggle0");
    css(g.poly([[0, 0], pt, [pt[0], 0]], 1), "none@", {"fill-opacity": 0.2});
    g.circle("5", pt);
    css(svg.line([0, 0], [4, -9.81 * 4]), "#0065fe@2");
    svg.click_toggle(1, 1);
},

dt: sel => {
    let t = 2.5, v = -9.81 * t, d = v * t / 2;
    let pt = new RArray(t, v * t / 2);
    let svg = new SVG2(sel, {size: [480, 360], lrbt: [0, 4, -80, 0], grid: [0.5, 10], margin: [62, 12, 12, 28]});
    let tick = {size: ["-6", 0], css: 15, label: 0, shift: "-8"};
    svg.ticks({x: [1, 4.1, 1], ...tick});
    svg.ticks({y: [-80, 1, 10], ...tick});
    let g = svg.group("sans", 18);
    g.text("Time / s", [3.8, "8", "br"]);
    g.text("Position / m", ["-40", -40, "b"], 90);
    svg.locus(t => -9.81 / 2 * t * t, [0, 4]).css("none", "#0065fe@2");
    g = svg.group("red", "black@1", ".Toggle0");
    css(g.line([d/v, 0], pt.plus([1.5, 1.5*v])), "red@");
    g.circle("5", pt);
    svg.click_toggle(1, 1);
},

vt_radar: sel => {
    let svg = new SVG2(sel, {size: [480, 360], lrbt: [0, 8, 0, 140], grid: [0.5, 10], margin: [62, 12, 52, 12]});
    let tick = {size: ["-6", 0], css: 15, label: 0, shift: "-8"};
    svg.ticks({x: [0, 8.1, 1], ...tick});
    svg.ticks({y: [0, 141, 20], ...tick});
    let g = svg.group("sans", 18);
    g.text("Time / s", [4, "-28", "t"]);
    g.text("Velocity / (km/h)", ["-40", 70, "b"], 90);
    css(svg.poly([[0, 125], [3, 125], [8, 0]]), "none", "#0065fe@2");
    g = svg.group("#0065fe40", "none@");
    g.poly([[0, 0], [0, 125], [3, 125], [3, 0]], 1).addClass("Toggle0").hide();
    g.poly([[3, 125], [3, 0], [8, 0]], 1).addClass("Toggle1").hide();

    let t = click_cycle.toggle;
    click_cycle(svg.element, 0,
        () => {t(svg, false, 0, 1)},
        () => {t(svg, true, 0)},
        () => {t(svg, false, 0); t(svg, true, 1)},
    );

},

car54: sel => {
    let svg = SVG2.graph(sel, {
        ticks: [[0, 4, 1], [0, 27, 3]],
        grid: [0.25, 1], size: [480, 360], margin: [60, 12, 56, 12],
        titles: [["Time / s", "-32"], ["Velocity / (m/s)", "-36"]],
        plot: [{x: [0, 1, 2, 3, 4], y: [15, 17, 19, 21, 23], args: ["4"]}],
        loci: [{points: [[0, 15], [4, 23]]}],
    });
    let p = css(svg.poly([[0, 0], [0, 15], [4, 23], [4, 0]], 1), "#0065fe40").hide();
    svg.$.on("click", () => p.fadeToggle());
},

soccer: sel => {
    let svg = SVG2.graph(sel, {
        ticks: [[0, 2.5, 0.5], [0, 27, 3], [{default: true, label: 1}, {default: true}]],
        grid: [0.25, 1], size: [480, 360], margin: [60, 12, 56, 12],
        titles: [["Time / s", "-32"], ["Velocity / (m/s)", "-36"]],
        plot: [{x: [0, 0.5, 1, 1.5, 2, 2.5], y: [24.5, 19.6, 14.7, 9.79, 4.88, 0], args: ["4"]}],
        loci: [{points: [[0, 24.5], [2.5, 0]]}],
    });
    let p = css(svg.poly([[0, 0], [0, 24.5], [2.5, 0]], 1), "#0065fe40").hide();
    svg.$.on("click", () => p.fadeToggle());
},

apple: sel => {
    let t = 5 / 9.81;
    let svg = SVG2.graph(sel, {
        ticks: [[0, 0.6, 0.1], [-6, 0, 1], [{default: true, label: 1, shift: "12", size: ["6", 0]}, {default: true}]],
        grid: [0.1, 0.5], size: [480, 360], margin: [60, 14, 12, 28],
        titles: [["Time / s", [0.6, "-6", "tr"]], ["Velocity / (m/s)", "-36"]],
        plot: [{x: [0, t], y: [0, -5], args: ["4"]}],
        loci: [{points: [[0, 0], [t, -5]]}],
    });
    let p = css(svg.poly([[0, 0], [t, -5], [t, 0]], 1), "#0065fe40").hide();
    svg.$.on("click", () => p.fadeToggle());
},

cycle: sel => {
    let t = 9.2 / 1.2;
    let svg = SVG2.graph(sel, {
        ticks: [[0, 8, 1], [0, 10, 1]],
        grid: [0.5, 1], size: [480, 360], margin: [60, 12, 56, 12],
        titles: [["Time / s", "-32"], ["Velocity / (m/s)", "-36"]],
        plot: [{x: [0, t], y: [9.2, 0], args: ["4"]}],
        loci: [{points: [[0, 9.2], [t, 0]]}],
    });
    // let p = css(svg.poly([[0, 0], [0, 24.5], [2.5, 0]], 1), "#0065fe40").hide();
    // svg.$.on("click", () => p.fadeToggle());
},

};
