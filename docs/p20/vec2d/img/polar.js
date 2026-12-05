scripts.cache["p20/vec2d/img/polar"] = {

rev: sel => {
    let svg = new SVG2(sel, {lrbt: [-8, 2, -1, 8], scale: 40, margin: 8, grid: 0.5});
    svg.ticks_xy([-8, 2.1, 1], [-1, 8.1, 1], {default: true, removeZero: true});

    let v = new RArray(-6, 4);
    let mag = v.mag();
    let arc = svg.group(".Toggle1", "none", "black@1");
    arc.path([0.5, 0]).arc_to(vec2d(0.5, 146.3), 0.5).update();
    css(arc.path([0, mag, 0]).arc_to([-mag, 0], mag, 0).update(), ".Toggle2", "grey@0.5");

    svg.group(".Toggle1").mjax("\\theta", {scale: 0.8}, [0.5, 0.65]);
    svg.tip_to_tail([v]);
    svg.$.find("g.TipToTail2D g.Arrow:not(.Component)").addClass("Toggle0");
    svg.text("m", [2, 8, "tr"], 0, ["sans", 18]);
    svg.click_toggle(3);
},

Ex1: sel => {
    let svg = new SVG2(sel, {lrbt: [-1, 9, -3.5, 2], scale: 40, margin: 8, grid: 0.5});
    svg.ticks_xy([-1, 9, 1], [-3, 2, 1], {default: true, removeZero: true});
    svg.tip_to_tail([[8, -2.5]]);
    svg.text("m/s", [9, 2, "tr"], 0, ["sans", 18]);
    svg.mjax("\\theta", {scale: 0.8}, [2.4, -0.36]);
    svg.mjax("\\va{v}_x", null, [4, 0.7], "grey");
    svg.mjax("\\va{v}_y", null, [8.6, -1.2], "grey");
    svg.mjax("\\va{v}", null, [4, -2], "red");
},

Ex2: sel => {
    let svg = new SVG2(sel, {lrbt: [-54, 6, -10, 24], scale: 7, margin: 8, grid: 2});
    svg.ticks_xy([-50, -10, 10], [-10, 20, 10], {default: true, removeZero: true});
    css(svg.path([2.5, 0]).arc([0, 0], 160).update(), "none", "black@1");
    svg.tip_to_tail([vec2d(50, 160)]);
    svg.text("N", [6, 24, "tr"], 0, ["sans", 18]);
    svg.mjax("\\theta", {scale: 0.8}, [3, 4]);
    svg.mjax("\\va{F}_x", null, [-25, -5], "grey");
    svg.mjax("\\va{F}_y", null, [-52, 8], "grey");
    svg.mjax("\\va{F}", null, [-23, 13], "red");
},

};