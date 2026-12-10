page.cal.s10 = [ // Calendar items
    ["2026.9.1", "Lab Safety (<i>continued</i>)", {attr: {"data-feed": "s10/chem/chem1/whmis@post=group"}}],
    ["2026.9.9", "Lab: Metals & Non-Metals", {attr: {"data-feed": "s10/chem/chem1/dot@post=handouts"}}],
    ["2026.9.15", "Quiz: Matter", {attr: {class: "Bold"}}],
    ["2026.9.17", "Lab: Ionic & Molecular Substances", {attr: {"data-feed": "s10/chem/chem2/ionic@post=handouts"}}],
    ["2026.9.22", "Lab: Acids & Bases", {attr: {"data-feed": "s10/chem/chem2/acid@post=handouts"}}],
    ["2026.9.24", "Quiz: Compounds", {attr: {class: "Bold"}}],
    ["2026.9.25", "Lab: Evidence of Chemical Reactions", {attr: {"data-feed": "s10/chem/chem3/rxn@post=handouts"}}],
    ["2026.10.7", "Project: Antacids (Planning)", {attr: {"data-feed": "s10/chem@post=gdrv"}}],
    ["2026.10.8", "Project: Antacids (Lab)", {attr: {"data-feed": "s10/chem@post=gdrv"}}],
    ["2026.10.13", "Lab: Motion of a Cart", {attr: {"data-feed": "s10/phys/phys1/displ@post=handouts"}}],
    ["2026.10.16", "Quiz: Reactions", {attr: {class: "Bold"}}],
    ["2026.10.19", "Chemistry Review", {attr: {"data-feed": "s10/chem"}}],
    ["2026.10.20", "Unit Exam: Chemistry", {attr: {class: "Bold"}}],
    ["2026.10.27", "Acceleration (continued)", {attr: {"data-feed": "s10/phys/phys1/acc"}}],
    ["2026.10.28", "Kinematics (Motion) Review", {attr: {"data-feed": "s10/phys/phys1"}}],
    ["2026.10.29", "Quiz: Kinematics", {attr: {class: "Bold"}}],
    ["2026.11.4", "Lab: Energy of a Pendulum", {attr: {"data-feed": "s10/phys/phys2/work@post=handouts"}}],
    ["2026.11.20", "Quiz: Energy", {attr: {class: "Bold"}}],
    ["2026.11.16", "Project: Energy Transforming Device (Planning)", {attr: {"data-feed": "s10/phys@post=gdoc"}}],
    ["2026.11.17", "Project: Energy Transforming Device (Building)", {attr: {"data-feed": "s10/phys@post=gdoc"}}],
    ["2026.11.18", "Project: Energy Transforming Device (Testing)", {attr: {"data-feed": "s10/phys@post=gdoc"}}],
    ["2026.11.19", "Energy Transforming Technologies", {attr: {"data-feed": "s10/phys@post=gdoc"}}],
    ["2026.11.23", "Lab: The Letter 'e'", {attr: {"data-feed": "s10/bio/bio1/micro@post=handouts"}}],
    ["2026.11.24", "Unit Exam: Physics", {attr: {class: "Bold"}}],
    ["2026.11.26", "Lab: Onion Cells", {attr: {"data-feed": "s10/bio/bio1/org@post=handouts"}}],
    ["2026.12.7", "Lab: Photosynthesis in Aquatic Plants", {attr: {"data-feed": "s10/bio/bio3/photo@post=handouts"}}],
    ["2026.12.9", "Lab: Leaf Tissues", {attr: {"data-feed": "s10/bio/bio3/spec@post=handouts"}}],
    ["2026.12.4", "Quiz: Cells & Transport", {attr: {class: "Bold"}}],
    ["2026.12.11", "Quiz: Plant Systems", {attr: {class: "Bold"}}],
    ["2026.12.14", "Project: Stem Cells", {attr: {"data-feed": "s10/bio"}}],
    ["2026.12.17", "Lab: Food Energy", {attr: {"data-feed": "s10/clim/clim1/heatcap@post=handouts"}}],
    ["2026.12.18", "Unit Exam: Biology", {attr: {class: "Bold"}}],
    ["2027.1.13", "Unit Exam: Climate", {attr: {class: "Bold"}}],
    ["2027.1.28", "Final Exam", {attr: {class: "Bold"}}],
];

{ // Units
home.item("home", {page: "s10", icon: "microscope", title: "Science 10", data: {cal: false}});
_ = d => home.item("s10", d);
_({page: "chem", icon: "testtube.webp", title: "Chemistry", data: {cal: false, s: "2026.10.7"}});
_({page: "phys", icon: "soccer", title: "Physics", data: {cal: false, s: "2026.11.16"}});
_({page: "bio", icon: "microscope", title: "Biology", data: {cal: false, s: "2026.12.10"}});
_({page: "clim", icon: "earth", title: "Climate", data: {cal: false, s: "9999.1.1"}});
}

{ // Matter
home.item("s10/chem", {page: "chem1", icon: "atom", title: "Part 1: #Matter", data: {cal: false}});
_ = d => home.item("s10/chem/chem1", d);
_({page: "whmis", title: "WHMIS & Lab Safety", data: {s: "2026.8.31", a: "2026.9.2"}});

/* Reversed order so 'classify' is on a Wednesday */
_({page: "expDes", title: "Experiment Design", data: {s: "2026.9.3", a: "2026.9.4"}});
_({page: "classify", title: "Classifying Matter", data: {s: "2026.9.2", a: "2026.9.3"}});

_({page: "atomic", title: "Atomic Models", data: {s: "2026.9.4", a: "2026.9.8"}});
_({page: "isotope", title: "Isotopes & Ions", data: {s: "2026.9.8", a: "2026.9.10"}});
_({page: "bohr", title: "Bohr Model (Energy Levels)", data: {s: "2026.9.10", a: "2026.9.11"}});
_({page: "dot", title: "Periodic Table & Dot Diagrams", data: {s: "2026.9.11", a: "2026.9.14"}});
}

{ // Compounds
home.item("s10/chem", {page: "chem2", icon: "salt", title: "Part 2: #Compounds", data: {cal: false}});
_ = d => home.item("s10/chem/chem2", d);
_({page: "ionic", title: "Binary Ionic Compounds", data: {s: "2026.9.14", a: "2026.9.16"}});
_({page: "molec", title: "Molecular Compounds", data: {s: "2026.9.16", a: "2026.9.18"}});
_({page: "poly", title: "Polyatomic Ions & Solubility", data: {s: "2026.9.18", a: "2026.9.21"}});
_({page: "acid", title: "Acids & Bases", data: {s: "2026.9.21", a: "12026.9.23"}});
_({page: "water", title: "Properties of Water", data: {s: "2026.9.23", a: "2026.9.23 16:00"}});
}

{ // Reactions
home.item("s10/chem", {page: "chem3", icon: "testtube.webp", title: "Part 3: #Reactions", data: {cal: false}});
_ = d => home.item("s10/chem/chem3", d);
_({page: "rxn", title: "Chemical Reactions", data: {s: "2026.9.28", a: "2026.9.29"}});
_({page: "rxn_fd", title: "Formation & Decomposition", data: {s: "2026.9.29", a: "2026.10.1"}});
_({page: "rxn_c", title: "Hydrocarbon Combustion", data: {s: "2026.10.1", a: "2026.10.5"}});
_({page: "rxn_sr", title: "Single Replacement", data: {s: "2026.10.5", a: "2026.10.6"}});
_({page: "rxn_dr", title: "Double Replacement", data: {s: "2026.10.6", a: "2026.10.7"}});
_({page: "scinot", title: "Scientific Notation", data: {s: "2026.10.9", a: "2026.10.13"}});
_({page: "mole", title: "Molar Mass", data: {s: "2026.10.14", a: "2026.10.15"}});
}

{ // Motion
home.item("s10/phys", {page: "phys1", icon: "train", title: "Part 1: #Motion", data: {cal: false}});
_ = d => home.item("s10/phys/phys1", d);
_({page: "si", title: "SI Units", data: {s: "2026.10.15", a: "2026.10.21"}});
_({page: "graph", title: "Graphing Data", data: {s: "2026.10.21", a: "2026.10.22"}});
_({page: "displ", title: "Position & Displacement", data: {s: "2026.10.22", a: "2026.10.23"}});
_({page: "vel", title: "Velocity & Speed", data: {s: "2026.10.23", a: "2026.10.26"}});
_({page: "acc", title: "Acceleration", data: {s: "2026.10.26", a: "2026.10.28"}});
}

{ // Energy
home.item("s10/phys", {page: "phys2", title: "Part 2: #Energy", data: {cal: false}});
_ = d => home.item("s10/phys/phys2", d);
_({page: "mech", title: "Mechanical Energy", data: {s: "2026.10.30", a: "2026.11.2"}});
_({page: "work", title: "Energy Transformations", data: {s: "2026.11.2", a: "2026.11.3"}});
_({page: "we", title: "Work-Energy Theorem", data: {s: "2026.11.3", a: "2026.11.5"}});
_({page: "eff", title: "Efficiency", data: {cal: "2026.11.5", s: "2026.11.4", a: "2026.11.6"}});
_({page: "heat", title: "Theories of Heat", data: {s: "2026.11.6", a: "2026.11.16"}});
}

{ // Cells
home.item("s10/bio", {page: "bio1", title: "Part 1: #Cells", data: {cal: false}});
_ = d => home.item("s10/bio/bio1", d);
_({page: "micro", title: "Microscopes", data: {s: "2026.11.25", a: "2026.11.25"}});
_({page: "cell", title: "Cell Theory", data: {s: "2026.11.26", a: "2026.11.27"}});
_({page: "org", title: "Organelles", data: {cal: "2026.11.27", s: "2026.11.26", a: "2026.11.30"}});
}

{ // Transport
home.item("s10/bio", {page: "bio2", title: "Part 2: #Membranes & Transport", data: {cal: false}});
_ = d => home.item("s10/bio/bio2", d);
_({page: "memb", title: "Biological Membranes", data: {s: "2026.11.30", a: "2026.12.1"}});
_({page: "pass", title: "Passive Transport", data: {s: "2026.12.1", a: "2026.12.2"}});
_({page: "act", title: "Active Transport", data: {s: "2026.12.2", a: "2026.12.3"}});
}

{ // Plants
home.item("s10/bio", {page: "bio3", title: "Part 3: #Plant Systems", data: {cal: false}});
_ = d => home.item("s10/bio/bio3", d);
_({page: "photo", title: "Photosynthesis & Cellular Respiration", data: {s: "2026.12.3", a: "2026.12.7"}});
_({page: "spec", title: "Cell Specialization", data: {s: "2026.12.7", a: "2026.12.8"}});
_({page: "gas", title: "Gas Exchange", data: {s: "2026.12.8", a: "2026.12.9"}});
_({page: "water", title: "Water Transport", data: {s: "2026.12.8", a: "2026.12.9"}});
_({page: "sys", title: "Plant Control Systems", data: {s: "2026.12.10", a: "2026.12.11"}});
}

{ // Heat & Climate
home.item("s10/clim", {page: "clim1", icon: "earth", title: "Part 1: #Heat & Climate", data: {cal: false}});
_ = d => home.item("s10/clim/clim1", d);
_({page: "heatcap", title: "Heat Capacity", data: {s: "2026.12.15", a: "2026.12.16"}});
_({page: "latent", title: "Latent Heat", data: {s: "2026.12.16", a: "2026.12.17"}});
_({page: "transfer", title: "Heat Transfer", data: {s: "2027.1.4", a: "2027.1.5"}});
_({page: "budget", title: "Earth’s Energy Budget", data: {s: "2027.1.5", a: "2027.1.6"}});
}

{ // Climate & Biomes
home.item("s10/clim", {page: "clim2", icon: "earth", title: "Part 2: #Climate & Biomes", data: {cal: false}});
_ = d => home.item("s10/clim/clim2", d);
_({page: "graph", title: "Climatographs", data: {s: "2027.1.6", a: "2027.1.7"}});
_({page: "biome", title: "Biomes", data: {s: "2027.1.8", a: "2027.1.11"}});
_({page: "ncc", title: "Natural Climate Change", data: {s: "2027.1.11", a: "2027.1.12"}});
}
