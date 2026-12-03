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
    let svg = new SVG2(sel, {lrbt: [-5, 5, -1, 1], scale: 50, margin: [8, 8, 2, 8], grid: 0.5});
    svg.ticks({x: [-5, 5.1, 1], default: true});
    svg.arrow({tail: [-4, 0], tip: [3.2, 0]}, {tail: "7"}).css("arrow");
    svg.$.find(".Zero").remove();
    svg.text("km", [5, 1, "tr"], 0, ["sans", 18]);
    svg.mjax("\\va{d}_i", null, [-4, 0.55], "red");
    svg.mjax("\\va{d}_f", null, [3.2, 0.55], "red");
    svg.mjax("\\Delta\\va{d}", null, [-0.5, 0.55], "red");
},

Q1b: (sel) => {
    let svg = new SVG2(sel, {lrbt: [-5, 5, -1, 1], scale: 50, margin: [8, 8, 2, 8], grid: 0.5});
    svg.ticks({x: [-5, 5.1, 1], default: true});

    let g = svg.tip_to_tail([[7.2, 0], [[-2.2, 0], [0, 0.25]]]);
    SVG2.g(g.shift_by([-4, 0]).$.find("g.Resultant")).shift_by([0, 0.25]);
    svg.$.find(".Component, .Zero").remove();

    svg.text("km", [5, 1, "tr"], 0, ["sans", 18]);
    svg.mjax("\\Delta\\va{d}", null, [-1.5, 0.8], "#0065fe");
},

Q2: (sel) => {
    let svg = new SVG2(sel, {lrbt: [-2, 7, -1, 1], scale: 50, margin: [8, 8, 8, 8], grid: 0.5});
    svg.ticks({x: [-2, 7.1, 1], default: true});
    svg.tip_to_tail([[5, 0], [[-5, 0], [0, 0.25]]]);
    svg.$.find(".Component, .Resultant, .Zero").remove();
    svg.text("km", [7, 1, "tr"], 0, ["sans", 18]);
},

Q3: (sel) => {
    let svg = new SVG2(sel, {lrbt: [-2, 6, -1, 7], scale: 50, margin: [8, 8, 8, 8], grid: 0.5});
    svg.ticks_xy([-2, 6.1, 1], [-1, 7.1, 1], {default: true});
    svg.tip_to_tail([[0, 6], [5, 0]]);
    svg.$.find(".Component, .Zero").remove();
    svg.text("km", [5.5, -0.9, "b"], 0, ["sans", 18]);
},

};
