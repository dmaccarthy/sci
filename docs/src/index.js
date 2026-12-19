/*** Miscellaneous functions ***/

// Date.prototype.days_since = function(d0) {
//     d0 = d0 == null ? new Date() : new Date(d0);
//     let t = this - d0;
//     return t / (24000 * 3600);
// }

let fix_date = d => typeof(d) == "string" ? d.replaceAll('.', '-') : d;

function teacher() {
    return btoa(localStorage.getItem("teacher_code")) == teacher.code &&
        parseInt(localStorage.getItem("teacher_mode")) > 0;
}

teacher.code = 'Qnpya1I0cDd3bFFITThIbA==';

function msg(html, time) {
    /* Display a message to the user */
    if (!html) html = "Unable to load page."
    let b = $("body"), w = $(window);
    let e = $("<div>").addClass("Message").html(html).appendTo(b);
    let x = (w.width() - e.outerWidth()) / 2;
    e.css({left: `${x}px`}).on("click", () => e.remove()).fadeIn(500);
    setTimeout(() => {
        e.fadeOut(1500);
        setTimeout(() => {e.remove()}, 1600);
    }, time ? time : 2500);
    return e;
}

function svg_aspect() {
    let svg = $("[data-aspect]:is(svg, iframe)");
    for (let e of svg) {
        e = $(e);
        let h = Math.round(parseFloat(e.css("width")) / jeval_frac(e.attr("data-aspect")));
        if (h) e.css({height: `${Math.round(h)}px`});
    }
}

function font_size(s) {
    /* Adjust the font size */
    let b = $("body");
    if (s === false) {
        b.css("font-size", "");
        localStorage.removeItem("font-size");
    }
    else {
        let f;
        if (s === true) f = parseFloat(localStorage.getItem("font-size"));
        if (f == null || isNaN(f)) f = round(s * parseFloat(b.css("font-size")), 1);
        f = Math.min(64, Math.max(7, f));
        localStorage.setItem("font-size", f);
        b.css("font-size", f + "px");
    }
    page.metrics();
}

function scroll_mjax() {
    for (let e of $("section.Post:visible p[data-latex]:visible").removeClass("AutoScroll")) {
        if (e.scrollWidth > e.clientWidth) $(e).addClass("AutoScroll");        
    }
}

async function cs_projects(prj) {
    // Generate CS summative project pages
    return fetch(`${prj}?_${new Date().getTime()}`).then(r => {
        return r.ok ? r.text() : "";
    }).then(t => {
        let div = $("main div.Projects").html(base64_to_unicode(t));
        let dates = page.get("project_dates");
        let none = true;
        let h3 = div.find("h3").addClass("Link");
        for (let h of h3) {
            h = $(h);
            let s = h.attr("data-name");
            if (s) s = new Date(fix_date(dates[s])) < new Date();
            if (s) {
                none = false;
                h.next("div").hide();
                h.on("click", ev => {
                    let h = $(ev.currentTarget);
                    for (let d of div.children("div")) {
                        d = $(d);
                        if (d[0] == h.next("div")[0]) d.slideToggle();
                        else if (d.is(":visible")) d.slideUp();
                    }
                });
            }
            else {
                h.next("div").remove();
                h.remove();
            }
        }
        if (none) $("<p>").addClass("Center Bold").html("There are no projects currently available.").appendTo("#Project");
    });
}


/*** SVG2 animations ***/

const css = SVG2.style;

let _eval = (t) => {
    let s = $("<script>").attr({type: "text/javascript"}).html(t);
    s.appendTo("head").remove();
}

async function scripts(args) {
    let p = [];
    let url = x => `./${x}.js?_${new Date().getTime()}`;
    for (let a of args) if (!scripts.cache[a[1]]) {
    a = a[1];
        scripts.cache[a] = true;
        console.log(`Fetching: ${a}.js`);
        p.push(fetch(url(a)).then(r => r.ok ? r.text() : null).then(t => t ? _eval(t) : null));
    }
    for (let a of p) await a;
    for (let [s, js, key, a] of args) {
        try {scripts.cache[js][key](s, a)}
        catch(err) {console.warn(err)}
    }
}

scripts.cache = {};


/*** Navigation tree ***/

let _, home = {page: "home", title: "Mr. Mac’s Website", data: {}};

home.find = id => {
    if (id == "home") return home;
    let node = home;
    let path = id.split("/");
    for (let p of path) {
        let next;
        for (let item of node.items) if (item.page == p) next = item;
        if (next) node = next;
        else return;
    }
    return node;
}

home.item = (id, item) => {
    let node = home.find(id);
    if (node) {
        if (item.data == null) item.data = {s: "9999.1.1", a: "9999.1.1"};
        if (node.items == null) node.items = [];
        node.items.push(item);
    }
    else console.warn("Cannot find node: " + id);
}

home.crumbs = id => {
    let p = $("<p>").html($("<a>").html("Home").attr("href", "#home")).addClass("Crumbs");
    if (id == "home") p.hide();
    else {
        let path = "";
        for (let item of id.split("/")) {
            path = path.length ? `${path}/${item}` : item;
            let pg = home.find(path);
            p.append(" / ");
            let title = pg.title.split('#');
            let a = $("<a>").html(title[title.length - 1].trim()).appendTo(p);
            a.attr("href", "#" + path);
        }
    }
    $("#Top").html(p).append($("<p>").addClass("Icons"));
}

home.go = (id) => {
    let args;
    id = id.split('@');
    [id, args] = id;
    args = args == null ? {} : qs_args(null, args);
    if (page._cache[id]) {
        page.onload(id, args);
        return;
    }
    console.log("Fetching page:", id);
    fetch("./" + id + ".htm?_" + (new Date().getTime())).then(r => {
        if (r.ok) r.text().then(t => {
            page._cache[id] = t;
            page.onload(id, args);
        });
        else {
            if (page.onload._current) page.onload(...page.onload._current);
            else home.go("home");
            msg(`Unable to load page:<br/>${id}`).addClass("NoFade");
        }
    });
}

home.path = node => {
    if (typeof(node) == "string") node = home.find(node);
    if (node.page == "home") return "home";
    let p = "";
    while (node != home) {
        p = p.length ? `${node.page}/${p}` : node.page;
        node = node._parent;
    }
    return p;
}

home.sequence = () => {
    /* Link and sequence the tree of page nodes */

    let link = (node) => {
        if (node.items) for (let item of node.items) {
            item._parent = node;
            link(item);
        }
    }

    let next = (node) => {
        if (typeof(node) == "string") node = home.find(node);
        let items = node.items;
        if (items && items.length) return items[0];
        return next_sib(node);
    }

    let next_sib = (node) => {
        let p = node._parent;
        if (p) {
            let items = p.items;
            let i = items.indexOf(node);
            return i < items.length - 1 ? items[i + 1] : next_sib(p);
        }
    }

    link(home);
    home._seq = [];
    node = home;
    while (node) {
        home._seq.push(home.path(node));
        node = next(node);
    }
};


/*** Page rendering ***/

function page(data) {Object.assign(page._data, data)}

page._cache = {};
page.cal = {};

page.get = k => {
    let v = page._data[k];
    return v ? v : home.find(page.onload._current[0])[k];
}

page.run = (...args) => {for (let a of args) page._run.push(a)}
page.final = (...args) => {for (let a of args) page._final.push(a)}

page.echo = ei => {
    // Enable copy/open operation on [data-echo] elements
    if (ei.hasClass("Echoed")) return;
    let echo = ei.addClass("Echoed").attr("data-echo");
    let p = $("<p>").addClass("EchoControl").insertBefore(ei);
    let title  = ei.attr("data-title");
    if (title == "1") title = echo;
    echo = echo.split(".");
    echo = echo[echo.length - 1];
    if (!title) title = {
        html: "HTML Code",
        htm: "HTML Code",
        xml: "XML Code",
        py: "Python Code",
        text: "Plain Text",
        css: "CSS Code",
        js: "Javascript Code",
        json: "JSON Data",
        svg: "SVG Code",
        csv: "CSV Data",
        io: "Program Output",
    }[echo];
    if (!title) title = "Plain Text";
    p.html($("<span>").html(title).addClass("CodeTitle"));

    let svg = {
        copy: `<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><g style="stroke: #0065fe; stroke-width: 3; stroke-linejoin: round"><rect style="fill: #0065fe; fill-opacity: 0.2" x="2" y="2" width="60" height="80"></rect><polyline style="fill: white" points="77,98 37,98 37,18 97,18 97,78 77,98 77,78"></polyline><line x1="42" y1="50" x2="90" y2="50"></line><line x1="42" y1="35" x2="90" y2="35"></line><line x1="42" y1="65" x2="90" y2="65"></line><line x1="42" y1="80" x2="77" y2="80"></line><polyline style="fill: #0065fe; fill-opacity: 0.2" points="77,98 77,78 97,78 77,98"></polyline></g></svg>`,
        new_tab: `<svg width="108" height="108" viewBox="-4 -4 108 108" xmlns="http://www.w3.org/2000/svg"><g style="fill: none; stroke: #0065fe; stroke-width: 6; stroke-linejoin: round"><polyline points="40,8 0,8 0,100 92,100 92,60"></polyline><polyline points="60,0 100,0 100,40"></polyline><line x1="100" y1="0" x2="50" y2="50"></line></g></svg>`,
        download: `<svg width="108" height="108" viewBox="-4 -4 108 108" xmlns="http://www.w3.org/2000/svg"><g style="fill: none; stroke: #0065fe; stroke-width: 6; stroke-linejoin: round"><line x1="50" y1="0" x2="50" y2="75"></line><polyline points="20,50 50,75 80,50"></polyline><polyline points="0,80 0,100 100,100 100,80"></polyline></g></svg>`,
    };

    let span = $("<span>").addClass("Buttons").appendTo(p);
    title = {copy: "Copy to clipboard", new_tab: "Open in new browser tab", download: "Download"};
    for (let b of ["copy", "new_tab", "download"])
        $("<span>").html(svg[b]).attr({title: title[b]}).appendTo(span);
}

page.svg2 = (svg, mod) => {
    /* Create and open an HTML blob displaying the image */
    svg = svg.closest("svg:not(.NoOpen)");
    if (svg.length) {
        let opt = mod & 4 ? {type: "png"} : {};
        if (mod == 6) {
            let s = parseFloat(prompt("Scale factor?", 3));
            if (!isNaN(s)) opt.scale = s;
        }
        SVG2.open(svg[0], opt).then(console.log);
    }
}

page.clear = () => {
    /* Get ready to draw a new page */

    // Finalization scripts
    for (let e of $("main > article svg")) {
        if (e.svg2 instanceof SVG2) e.svg2.pause();
    }
    if (page._final) for (let f of page._final) {
        try {f()} catch(err) {console.warn(err)};
    }

    // Reset page data and content
    delete page.init;
    page._run = [];
    page._final = [];
    page._data = {};
    $("main *:is(article, #MainTitle)").html("");

    // Message to user
    $("div.Message").remove();
    msg("Drawing graphics...<br/>This shouldn’t take long!", 99999);
}

page.unpublish = art => {
    /* Remove posts with future publication date */
    let t = new Date();
    for (let post of art.find("[data-show]")) { // "section.Post[data-show]"
        post = $(post);
        let s = post.attr("data-show");
        if (new Date(fix_date(s == '1' ? page._data.s : s)) > t) post.remove();
    }
    let a = fix_date(page._data.a);
    if (a && new Date(a) > t) art.find(".Answer").remove();
    else for (let e of art.find("[data-answers]")) {
        e = $(e);
        let a = e.attr("data-answers");
        if (a != "1") {
            a = new Date(a);
            if (a > t) e.find(".Answer").remove();
        }
    }
}

page.current = () => page.onload._current;

page.onload = (id, args) => {
    /* Initialize a page when HTML content is loaded */
    
    // Update browser history
    page.onload._current = [id, args];
    let hash = location.hash.substring(1);
    if (hash != id) {
        let url = "./#" + id;
        if (args.post) url += `@post=${args.post}`;
        if (hash) history.pushState({}, "", url);
        else history.replaceState({}, "", url);
    }

    // Clear old page and get new page data
    page.clear();
    let data = page._data;
    let feed = home.find(id);
    if (feed.data) Object.assign(data, feed.data);

    // Show location
    document.title = $("#MainTitle").html(feed.title.replace('#', '')).text();
    home.crumbs(id);

    // Add HTML content to DOM
    let hide = {visibility: "hidden"};
    $("#MainTitle").css(hide);
    let art = $("main > article").css(hide).html(page._cache[id]);

    // Textbook reference
    let text_ref = {"@PP": "Pearson Physics", "@SF": "ScienceFocus 10"};
    for (let e of art.find("[data-text-ref]")) {
        e = $(e);
        let h = e.attr("data-text-ref");
        for (let k in text_ref) h = h.replace(k, text_ref[k]);
        if (e.hasClass("NoSpan")) 
            e.addClass("Ital PrintOnly NoBold Center").html(`[${h}]`);
        
        else $("<span>").addClass("Ital PrintOnly NoBold").css({float: "right"}).html(`[${h}]`).appendTo(e);
    }

    // Run initialization function
    if (page.init) {
        try {page.init()} catch(err) {console.warn(err)};
    }

    // Handouts
    for (let e of art.find("[data-action='handouts']"))
        page.handouts($(e));

    if (!teacher()) page.unpublish(art);
    page.posts(art);

    // YouTube videos, images, calendar, variables
    page.video("main > article *[data-yt]");
    for (let e of art.find("[data-icon]"))
        $(e).prepend("<br/>").prepend(page.icon($(e).attr("data-icon")));
    for (let e of art.find("[data-cal]"))
        page.calendar($(e));
    page.vars();

    // Activate echo actions
    $(".IO").removeClass("IO").addClass("Code");
    $("pre.Code, pre.CodeScroll").attr({spellcheck: false});
    for (let e of $("[data-echo]")) page.echo($(e));

    // td.Reveal
    for (let e of $("td.Reveal")) {
        e = $(e);
        let h = e.html();
        e.html("&nbsp;").append($("<span>").html(h)).append("&nbsp;");
    }

    // Render SVG2 and TeX then show the page
    mjax_wait().then(() => {
        page.svg_tex(art, data).then(() => {
            let vis = {visibility: "visible"};
            $("#MainTitle").css(vis);
            art.css(vis);
            let a = $(`#Top p.Icons button[data-action='${args.post}']`);
            a = a.length ? args.post : 0;
            page.show_post(a);
            $("div.Message:not(.NoFade)").remove();
            for (let f of page._run) {
                try {f()} catch(err) {console.warn(err)};
            }
        });
    });

}

page.handouts = e => {
    let div = e.find(".json");
    let info = JSON.parse(div.text());
    div.remove();
    let p = $("<p>").addClass("BtnGrid").appendTo(e);
    for (let item of info) {
        if (typeof(item) == "string") item = ["Assignment", item];
        if (typeof(item[1]) == "string") item[1] = {"data-gdrv": item[1], "data-icon": "gdrv"};
        // console.log(item);
        $("<button>").attr(item[1]).html(item[0]).appendTo(p);
    }
}

page.svg_tex = async(art, data) => {
    /* Render TeX and SVG2 asnychronously */
    let p2 = data.svg2 ? scripts(data.svg2) : null;
    let p1 = mjax_render(art.find(".TeX"), 0, "3px");
    if (p2) await p2;
    await p1;
}

page.calendar = e => {
    /* Render the course calendar*/

    let crse = e.attr("data-cal");
    let cal = [];
    let i = 0;
    for (let item of page.cal[crse]) { // Non-lesson items
        let a = [...item];
        if (a.length == 2) a.push({});
        a[0] = new Date(fix_date(a[0]));
        a.push(i++);
        cal.push(a);
    }
    for (let item of home._seq) if (item.split("/")[0] == crse) { // Lessons
        let node = home.find(item);
        let data = node.data;
        let t = data ? fix_date(data.cal ? data.cal : data.s) : null;
        if (t && data.cal != false) {
            let a = [new Date(t), node.title, {f: "./#" + item}, i++];
            if (node.data) Object.assign(a[2], node.data);
            cal.push(a);
        }
    }
    cal.sort((a, b) => {
        let a0 = a[0];
        let b0 = b[0];
        return a0.getTime() == b0.getTime() ? (a[3] < b[3] ? -1 : 1) : (a0 < b0 ? -1 : 1);
    });

    // Create the table
    let tbl = $("<table>").addClass("Calendar").appendTo(e);
    let tr = $("<tr>").appendTo($("<thead>").appendTo(tbl));
    tr.append($("<th>").html("Date"));
    tr.append($("<th>").html("Description"));
    tbl = $("<tbody>").appendTo(tbl);

    let old = x => (new Date(fix_date(x[0])) - new Date())/3600000 < -18;
    let show = teacher() ? x => 1 : x => new Date(fix_date(x[0])) < new Date("9000");
    let date = d => {
        let day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];
        let mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()];
        return `${day}, ${mon} ${d.getDate()}`;
    }

    for (let item of cal) if (show(item)) {
        tr = $("<tr>").appendTo(tbl);
        if (old(item)) tr.addClass("Old").hide();
        $("<td>").html(date(item[0])).appendTo(tr);
        let t = item[1];
        if (t.charAt(0) == '@') t = "Lesson: " + t.substring(1);
        let data = item[2];
        let link = data.f;
        t = (link ? $("<a>").attr({href: link}) : $("<span>")).html(t);
        $("<td>").html(t).appendTo(tr);
        if (data.class) t.addClass(data.class);
        if (data.css) t.css(data.css);
        if (data.attr) t.attr(data.attr);
    }
    let a = $("<a>").addClass("Link").html("Show / Hide Past Events").on("click", () => tbl.find("tr.Old").toggle());
    $("<p>").addClass("Center").append(a).appendTo(e);
}

page.icon = k => {
    k = k.toLowerCase();
    if (k == "calendar") return calendar_icon();
    let img = {notes: "slides", assignment: "assign"}[k];
    if (!img) img = page.icon.map[k] ? page.icon.map[k] : k;
    if (img.indexOf('.') == -1) img += ".svg";
    if (img.indexOf("://") == -1) img = `./media/${img}`;
    return $("<img>").attr({src: img});
}

page.icon.map = {
    bs: "https://s.brightspace.com/lib/branding/1.0.0/brightspace/favicon.svg",
    ps: "https://powerschool.eips.ca/favicon-196x196.png",
    python: "https://www.python.org/static/favicon.ico",
    code: "vscode.svg",
    sal: "sal.webp",
    desmos: "https://www.desmos.com/assets/img/apps/graphing/favicon.ico",
    gdrv: "https://upload.wikimedia.org/wikipedia/commons/1/16/Google_Drive_Logo_05.2026.png",
    handouts: "https://upload.wikimedia.org/wikipedia/commons/1/16/Google_Drive_Logo_05.2026.png",
    gdoc: "https://upload.wikimedia.org/wikipedia/commons/8/84/Google_Docs_Logo_05.2026.png",
    gsheet: "https://upload.wikimedia.org/wikipedia/commons/5/50/Google_Sheets_Logo_05.2026.png",
};

page.posts = (art) => {
    /* Create links to individual posts */
    let e = $("#Top > p.Icons");
    let posts = page._posts = art.children("section.Post");
    if (posts.length < 2) {
        e.hide();
        return;
    }
    for (let p of posts) {
        p = $(p);
        let title = p.attr("data-title");
        let a0 = p.attr("data-action");
        let map = {anim: "animation", practice: ["assign", "Practice"],
            correct: "assign", summary: ["list", "Summary"]};
        for (let k in map) if (a0 == k) {
            a0 = map[k];
            if (a0 instanceof Array) {
                if (!title) title = a0[1];
                a0 = a0[0];
            }
            p.attr("data-action", a0);
        }
        if (!title) title = page.posts._titles[a0];
        if (!title) title = a0.charAt(0).toUpperCase() + a0.substring(1);
        let btn = $("<button>").attr("data-action", a0).appendTo(e);
        btn.html(page.icon(a0)).append(title);
    }
    e.show();
}

page.posts._titles = {
    slides: "Notes", assign: "Assignment", link: "Links", graph: "Data Analysis", group: "Activity", gdrv: "Handouts", web: "Web Activity", code: "Coding Practice"
};

page.video = s => {
    /* Embed a <video> or YouTube <iframe> */
    for (s of $(s)) {
        s = $(s);
        let opt = s.attr("data-opt");
        opt = opt ? JSON.parse(opt.replaceAll("'", '"')) : {};
        let border = opt.border? opt.border : 0;

        let w = opt.width;
        let r = opt.aspect;
        if (!r) r = 16 / 9;
        let ar = typeof(r) == "number" ? r : jeval_frac(r);
        if (!w) w = 405 * ar;
        let id = s.attr("data-yt"), v;
        if (id) {
            let c = id.charAt(0);
            if (c == "#") id = "videoseries?list=" + id.slice(1);
            v = $("<iframe>").attr({frameborder: border, allowfullscreen:1,
                src:"https://www.youtube.com/embed/" + id});
        }
        else {
            id = s.attr("data-video");
            v = $("<video>").attr({controls: 1, src: id});
        }
        v.attr({width: w, "data-aspect": r});
        $("<p>").addClass("Center").html(v).appendTo(s);
    }
    // aspect();
}

page.metrics = () => {
    clearTimeout(page.metrics.timeout);
    let h = $("#Top").height();
    console.log(h, page.metrics.timeout);
    $("body").css("margin-top", `${h + 24}px`);
    svg_aspect();
    scroll_mjax();
    page.metrics.timeout = setTimeout(page.metrics, 2000);
}

page.show_post = n => {
    let i = 0;
    $("#MainTitle").html(page.get("title").replace('#', ''));
    for (let p of page._posts.hide()) {
        p = $(p);
        if (i == n || p.attr("data-action") == n) {
            let title = p.attr("data-maintitle");
            if (title) $("#MainTitle").html(title);
            p.fadeIn();
            $($("#Top > p.Icons > button").removeClass("Selected")[i]).addClass("Selected");
        }
        i++;
    }
    page.metrics();
    $(window).scrollTop(0);
}

page._get_icon = item => {
    let icon = item.icon;
    return icon ? page.icon(icon) : page._get_icon(item._parent);
}

page.menu = (u, menu) => {
    /* Create a menu in a <table> or <ul> */
    let ul = $("main > article").find(menu ? menu : ".Menu");
    let feed = p => (u == "home" ? '' : `${u}/`) + p.page;
    let table = ul[0].tagName.toUpperCase() == "TABLE";
    if (table) ul = $("<tbody>").appendTo(ul);
    let add = table ? item => {
        let tr = $("<tr>").appendTo(ul).attr("data-feed", feed(item));
        $("<td>").appendTo(tr).html(page._get_icon(item));
        tr.append($("<td>").html(item.title.replace('#', '')));
    } : item => {
        let a = $("<a>").html(item.title).attr({href: '#' + feed(item)});
        let li = $("<li>").html(a).appendTo(ul);
    }
    for (let item of home.find(u).items)
        if (!item.data.hide) add(item);
}

page.copy = () => {
    let post = $($("main section.Post:visible").html());
    let eqns = post.find("p[data-latex]");
    for (let eq of eqns) {
        eq = $(eq);
        eq.html(eq.attr("data-latex"));
    }
    let data = new ClipboardItem({
      'text/html': new Blob([post[0].innerHTML], {type: 'text/html'})
    });
    navigator.clipboard.write([data]);
}

page.jump = n => {
    n += home._seq.indexOf(home.path(page.onload._current[0]));
    if (n >= 0 && n < home._seq.length) home.go(home._seq[n]);
}

page.bottom = t => {
    let h = $("html");
    let y = h[0].scrollHeight - $(window).height();
    h.animate({scrollTop: y < 0 ? 0 : y}, t ? t : 350);
}

page.vars = () => {
    for (let e of $(".Var")) {
        e = $(e);
        e.html(page.vars.map[e.html()]);
    }
}

page.vars.map = {
    email: "david.maccarthy@eips.ca",
    currentYear: (new Date().getFullYear()),
}


/*** ***/

function pysh() {
    let text = "";
    let pre = $("pre.Code");
    for (let e of pre) {
        e = $(e);
        text += "\n***" + e.attr("data-echo") + "\n" + e.text() + "\n";
    }
    console.log(text);
    return "$end$";
}


/*** Slideshow functions ***/

function slideshow() {
    $("#Top, #MainTitle, section.Post:not(:visible), .NoPresent, .PrintOnly").remove();
    $("body").addClass("Present").css({margin: "8px", "font-size": ""});
    let all_cues = slideshow.cues = [];
    let cues = $("main").css({"max-width": "100%"}).find("section.Post:visible").find(slideshow.select).hide();
    for (let c of cues) {
        if ($(c).attr("data-cue") == "prev") all_cues[all_cues.length - 1].push(c);
        else all_cues.push([c]);
    }
    let sections = slideshow.sections = [-1];
    $("section.Post[data-action='assign'] > ol").addClass("SlideBreak");
    for (let i=0;i<all_cues.length;i++) {
        let e = all_cues[i][0];
        if (e.tagName == "SECTION" || $(e).filter("li").parent().hasClass("SlideBreak")) sections.push(i);
    }
    sections.push(all_cues.length);
    slideshow.next_cue = 0;
    for (let i of sections) {
        try {$(all_cues[i][0]).css("margin-top", "4em")}
        catch(err) {}
    }
    svg_aspect();
}

slideshow.select = "[data-cue=true], *:is(p, h2, h3, h4, table, ol, ul, li, div, section):not([data-cue=none], :first-child)";

slideshow.scroll = (s) => {
    svg_aspect();
    scroll_mjax();
    if (s) page.bottom();
}

slideshow.next = (prev, t) => {
    if (t == null) t = 500;
    let i = slideshow.next_cue;
    let scroll = true;
    if (prev && i > 0) {
        let cues = slideshow.cues[--slideshow.next_cue];
        for (let c of cues) $(c).fadeOut(t);
    }
    else if (!prev && i < slideshow.cues.length) {
        let cues = slideshow.cues[slideshow.next_cue++];
        for (let c of cues) $(c).fadeIn(t);
    }
    else scroll = false;
    if (t) slideshow.scroll(scroll);
    console.log(`Cue: ${slideshow.next_cue - 1}`);
}

slideshow.goto = (n) => {
    n = Math.min(Math.max(0, n), slideshow.cues.length - 1);
    while (slideshow.next_cue > n+1) slideshow.next(1, 0);
    while (slideshow.next_cue <= n) slideshow.next(0, 0);
    slideshow.scroll(1);
}

slideshow.key = (key, mod) => {
    if (!mod) {
        let down = 1 + ["PageDown", "ArrowDown"].indexOf(key);
        let up = 1 + ["PageUp", "ArrowUp"].indexOf(key);
        let n = down ? 0 : (up ? 1 : -1);
        let sections = slideshow.sections;
        if (n > -1) {
            let i = slideshow.next_cue - 1;
            let s = 0;
            while (s < sections.length && i >= sections[s]) s++;
            if (s && up == 1) s -= 1;
            s = sections[n ? s - 1 : s];
            if (down == 2) s -= 1;
            slideshow.goto(s);
        }
        else if (key == "ArrowRight") slideshow.next();
        else if (key == "ArrowLeft") slideshow.next(1);
    }
}


/*** Swipe handlers ***/

function swipe(delta) {
    /* Go to next or previous page on horizontal swipe */
    let r = delta.mag(), a = delta.dir(), w = $(window).width();
    if (r > Math.min(150, 0.6 * w) && Math.abs(sin(a)) < 0.5) {
        let left = Math.abs(a) > 90;
        page.jump(left ? 1 : -1);
    }
}

swipe.event = ev => {
    /* Record touchstart and dispatch touchend events */
    let coords = e => {
        e = e.changedTouches[0];
        return new RArray(e.clientX, e.clientY);
    }
    if (ev.type == "touchstart") {
        // console.log(ev);
        if ($(ev.target).closest("pre.Code, p.AutoScroll").length) return;
        swipe.xy = coords(ev);
    }
    else if (ev.type == "touchend" && swipe.xy) {
        // let [x, y] = coords(ev);
        swipe(coords(ev).minus(swipe.xy));
        delete swipe.xy;
    }
}


/*** DOM-ready actions ***/

$(() => {
    console.log("Teacher:", teacher());
    home.sequence();
    home.go(location.hash.substring(1));
    $("#Top").on("click", ev => {
        let a = $(ev.target).closest("[data-action]").attr("data-action");
        if (a) page.show_post(a);
    })
});

$(() => {
    let w = $(window).on("popstate", () => home.go(location.hash.substring(1)));
    w.on("resize", page.metrics).on("touchstart", swipe.event).on("touchend", swipe.event);
    w.on("beforeprint", () => {
        $("body").addClass("Print").css("margin-top", "");
        $("#Top, .NoPrint").remove();
        $("main").css("max-width", "100vw");
    }).on("afterprint", () => {
        let h2 = $("<h2>").attr({id: "ExitPrint"}).addClass("NoPrint").html("Exit Print View");
        h2.prependTo("body").on("click", () => location.reload());
    });
    w.on("keydown", ev => {
        ev = ev.originalEvent;
        let [key, code] = [ev.key, ev.code];
        let mod = (ev.shiftKey ? 1 : 0) + (ev.ctrlKey ? 2 : 0) + (ev.altKey ? 4 : 0);
        if ($("body").hasClass("Present")) slideshow.key(code, mod);
        else if (ev.ctrlKey) {
            if (ev.altKey) {
                if (key == 'n') window.open("http://localhost:8000/#" + location.href.split("#")[1]);
                else if (key == 'g') window.open("https://dmaccarthy.github.io/sci/#" + location.href.split("#")[1]);
                else if (key == 's') {for (let i of "34") window.open(`seating.html?b=${i}`)}
                else if (key == 'p') slideshow();
                else if (key == 'c') page.copy();
                else if (key == 'a') $("main .Answer").toggle();
                else if (key == 't') {
                    let mode = 2 - parseInt(localStorage.getItem("teacher_mode"));
                    localStorage.setItem("teacher_mode", mode);
                    location.reload();
                };
            }
            else {
                if (code == "ArrowLeft") page.jump(-1);
                else if (code == "ArrowRight") page.jump(1);
            }
        }
    });
    w.on("click", ev => {
        let mod = (ev.shiftKey ? 1 : 0) + (ev.ctrlKey ? 2 : 0) + (ev.altKey ? 4 : 0);
        let target = $(ev.target);
        if (mod & 6) {
            page.svg2(target, mod);
            return;
        }

        target.closest(".Reveal").children("span").fadeToggle();

        // Open feed or link
        let info = {}
        for (let k of ["feed", "open", "gdrv", "gdoc"]) {
            let i = target.closest(`[data-${k}]`).attr("data-" + k);
            if (i) info[k] = i;
        }
        if (info.feed) home.go(info.feed);
        if (info.gdrv) window.open("https://drive.google.com/file/d/" + info.gdrv);
        if (info.gdoc) window.open("https://docs.google.com/document/d/" + info.gdoc);
        if (info.open) window.open(info.open);

        // Echo controls
        let svg = target.closest("svg");
        let i = 0, action;
        for (let a of svg.closest("p.EchoControl > span.Buttons").find("svg")) {
            if (a == svg[0]) action = i;
            i++;
        }
        if (action != null) code_echo(target.closest("p.EchoControl").next("pre[data-echo]"), action);
    });

});
