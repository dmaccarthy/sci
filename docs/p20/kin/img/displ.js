scripts.cache["p20/kin/img/displ"] = {

RevS10: (sel) => {
    let svg = SVG2.vec_diag(sel, [[0, 0.1], [-1.8, 0], [0, 0.1], [2.7, 0], [0, 0.1], [-1.5, 0], [0, -0.3]], {shift: [0.6, 0],
        lrbt: [-1.5, 1.8, -0.3, 0.3], scale: 150, margin: [20, 1, 1, 24], grid: 0.1, label: [0.5, 1]});
    svg.$.find(".Component, .LabelY, .TickY").remove();
    let g = svg.$.find("g.Arrow");
    $([g[0], g[2], g[4], g[6]]).remove();
    svg.text("km", [1.62, -0.105, "l"]);
    g = svg.group("serif", 24, "bold", "#0065fe");
    for (let [letter, x] of [["T", 0], ["L", -1.2], ["F", 0.6], ["S", 1.5]])
        g.text(letter, [x, -0.05, "t"]);
},

Q1a: (sel) => {
    let svg = SVG2.vec_diag(sel, [[7.2, 0]], {shift: [-4, 0],
        lrbt: [-5, 5, -1, 1], scale: 50, margin: 8, grid: 0.5, label: [1, 0]});
    svg.$.find(".Component, .LabelY, .TickY").remove();
    svg.gtext("km", 18, [4.5, -0.85]);
    svg.mjax("\\va{d}_i", null, [-4, 0.55], "red");
    svg.mjax("\\va{d}_f", null, [3.2, 0.55], "red");
    svg.mjax("\\Delta\\va{d}", null, [-0.5, 0.55], "red");
},

Q1b: (sel) => {
    let svg = SVG2.vec_diag(sel, [[0, -0.25], [7.2, 0], [0, 0.25], [-2.2, 0]], {shift: [-4, 0.25],
        lrbt: [-5, 5, -1, 1], scale: 50, margin: 8, grid: 0.5, label: [1, 0]});
    svg.$.find(".Component, .LabelY, .TickY").remove();
    let g = svg.$.find("g.Arrow");
    $([g[0], g[2]]).remove();
    svg.gtext("km", 18, [4.5, -0.85]);
    svg.mjax("\\Delta\\va{d}", null, [-1.5, 0.8], "#0065fe");
},

Q2: (sel) => {
    let svg = SVG2.vec_diag(sel, [[5, 0], [0, 0.25], [-5, 0], [0, -0.25]], {lrbt: [-2, 7, -1, 1],
        scale: 50, margin: 8, grid: 0.5, label: [1, 0]});
    svg.$.find(".Component, .Resultant, .LabelY, .TickY").remove();
    let g = svg.$.find("g.Arrow");
    $([g[1], g[3]]).remove();
    svg.gtext("km", 18, [6.5, -0.85]);
},

Q3: (sel) => {
    let svg = SVG2.vec_diag(sel, [[0, 6], [5, 0]], {lrbt: [-2, 6, -1, 7],
        scale: 50, margin: 8, grid: 0.5, label: [1, 0]});
    svg.$.find(".Component").remove();
    svg.gtext("km", 18, [5.5, -0.85]);
},

};
