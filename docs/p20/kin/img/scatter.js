scripts.cache["p20/kin/img/scatter"] = {

wtLoss: (sel, tog) => {
    // Data
    let x = new RArray(...range(3, 28, 3));
    let y = new RArray(80.8, 80.8, 80, 79.8, 80, 79.7, 79.1, 79.3, 78.5);
    let eq = lin_reg_xy(x, y).fn;

    // Graph
    let svg = SVG2.graph(sel, {
        ticks: [[0, 30, 3], [78, 82, 1] /* options */],
        grid: [1, 0.25], scaleX: 20, margin: [56, 12, 60, 12],
        titles: [["Time / days", 77.6], ["Mass / kg", "-36"]], // Accepts 'theta' and 'css' arguments
        plot: [{x: x, y: y, args: ["5"]}],                     // Accepts 'css'
        loci: [{points: eq}],                                  // Accepts 'css' and 'func'/'param'/'args'
    });

    // Shift x-axis
    svg.find("g.TicksX").shift_by([0, 78]);
    let g = svg.$.find("g.Grid");
    css(g.children("line")[30], ".Axis", "black@1").appendTo(g);

    // Interaction
    if (tog) {
        svg.set_toggles(0, "g.TicksX", "g.Titles > g:nth-child(1)");
        svg.set_toggles(1, "g.TicksY", "g.Titles > g:nth-child(2)");
        svg.set_toggles(2, "g.Plot");
        svg.asterisk(6, "6").shift_by([x.mean(), y.mean()]).css(".Toggle3", "red@2");
        svg.set_toggles(4, "g.Loci");
        svg.click_toggle(5);
    }
},

};
