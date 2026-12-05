scripts.cache["p20/kin/img/algebra"] = {

cyclist: sel => {
    let svg = SVG2.graph(sel, {
        ticks: [[0, 18, 2], [0, 9000, 1500]],
        grid: [1, 500], scale: [28, 0.04], margin: [88, 12, 60, 12],
        titles: [["Speed / (m/s)", "-36"], ["Energy / J", "-64"]],
        loci: [
            {points: x => 8000, css: ["red@"]},
            {func: x => 32.5 * x * x, param: [0, root(18000/65)]},
        ]
    });
    let v = [15.69, 8000];
    css(svg.line([v[0], 0], v), "#0065fe@1", {"stroke-dasharray": "6,4"});
    let sz = {scale: 0.7};
    svg.mjax("E_k = \\rm 8000\\ J", sz, [6, 7450], "red");
    svg.mjax("E_k = \\frac{1}{2}{\\rm (65.0\\ kg)}\\,v^2", sz, [7, 1000, "l"], "#0065fe");
},

pend: sel => {
    let opt = [{default: true, label: 2}, {default: true, label: 1}];
    let svg = SVG2.graph(sel, {
        ticks: [[0, 0.28, 0.04], [0, 1, 0.2], opt],
        grid: [0.02, 0.05], scale: [1600, 400], margin: [68, 20, 60, 12],
        titles: [["Length / m", "-36"], ["Time / s", "-44"]],
        loci: [
            {points: x => 0.75, css: ["red@"]},
            {func: x => 2 * pi * root(x/9.81), param: [0, 9.81 / sq(2 * pi)]},
        ]
    });
    let v = [0.14, 0.75];
    css(svg.line([v[0], 0], v), "#0065fe@1", {"stroke-dasharray": "6,4"});
    let sz = {scale: 0.7};
    svg.mjax("T = \\rm 0.750\\ s", sz, [0.22, 0.72, "t"], "red");
    svg.mjax("T = 2\\pi\\sqrt\\frac{L}{\\rm 9.81\\ m/s^2}", sz, [0.16, 0.9, "r"], "#0065fe");
},

};
