scripts.cache["p20/kin/img/displ"] = {

RevS10: (sel) => {
    let svg = new SVG2(sel, {lrbt: [-1.6, 1.8, -0.3, 0.3], scale: 150, margin: 2, grid: 0.1});
    svg.ticks({x: [-1.5, 1.9, 0.5], default: true, label: 1});

    let g = svg.tip_to_tail([[-1.8, 0], [[2.7, 0], [0, 0.07]], [[-1.5, 0], [0, 0.14]]]);
    SVG2.g(g.shift_by([0.6, 0]).$.find("g.Resultant")).shift_by([0, -0.07]);
    svg.$.find(".Component, .Zero").remove();

    svg.text("km", [1.62, -0.105, "l"]);
    svg.plot([[0, 0], [-1.2, 0], [0.6, 0], [1.5, 0]], "TLFS", true).css("serif", 24, "bold").shift_by([0, -0.24]);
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
