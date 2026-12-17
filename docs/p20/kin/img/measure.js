scripts.cache["p20/kin/img/measure"] = {

pencil: sel => {
    let [l, w] = [20, 2];
    let svg = new SVG2(sel, {scale: 20, lrbt: [-1, l + 1, -0.5 - w, w - 0.5], margin: 2});
    let ruler = svg.ruler(l, 1, {width: w, big: 5, offset: 1, tickBig: 0.8});
    ruler.css("#e0e0e0", "black@1").shift_by([l/2, -w/1.5]).config({theta: 180});  // offset, tickSmall, tickBig
    svg.group().shift_by([6.15, 0.5]).image("media/pencil.svg", [14.5, 14.5]);
},

};
