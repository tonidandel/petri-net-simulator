// Redes de Petri Coloridas (CPN simplificada)
// - Existe um conjunto global de cores (colorSet).
// - Cada lugar guarda um multiconjunto de tokens: place.tokens = {idCor: quantidade}.
// - Cada arco guarda um multiconjunto de pesos: arc.weights = {idCor: quantidade}.
// - place.nTokens e arc.weight continuam existindo como TOTAL (compatibilidade com redes antigas).

var DEFAULT_COLOR_ID = "c0";
var colorSet = [{ id: DEFAULT_COLOR_ID, name: "preto", hex: "#000000" }];
var activeColorId = DEFAULT_COLOR_ID;

function getColor(id) {
    return colorSet.find(function (c) { return c.id === id; });
}

function colorHex(id) {
    var c = getColor(id);
    var hex = c ? c.hex : "#000000";
    if (typeof isDarkMode !== 'undefined' && isDarkMode) {
        if (hex.toLowerCase() === "#000000" || (c && c.name === "preto")) {
            return "#f8fafc";
        }
    }
    return hex;
}

function nextColorIdValue() {
    var max = 0;
    for (var c of colorSet) {
        var n = parseInt(String(c.id).replace(/\D/g, ''), 10);
        if (!isNaN(n) && n > max) max = n;
    }
    return "c" + (max + 1);
}

function sumMap(map) {
    var total = 0;
    for (var k in map) total += map[k];
    return total;
}

// ---------- Normalização (inclui redes antigas sem cores) ----------

function normalizePlace(place) {
    if (!place.tokens) {
        place.tokens = {};
        if (place.nTokens > 0) place.tokens[DEFAULT_COLOR_ID] = place.nTokens;
    }
    if (!place.initialColors) {
        place.initialColors = {};
        if (place.initialTokens !== undefined) {
            if (place.initialTokens === place.nTokens) {
                place.initialColors = JSON.parse(JSON.stringify(place.tokens));
            } else if (place.initialTokens > 0) {
                place.initialColors[DEFAULT_COLOR_ID] = place.initialTokens;
            }
        } else {
            place.initialColors = JSON.parse(JSON.stringify(place.tokens));
        }
    }
    syncPlace(place);
}

function normalizeArc(arc) {
    if (!arc.weights) {
        arc.weights = {};
        arc.weights[DEFAULT_COLOR_ID] = arc.weight > 0 ? arc.weight : 1;
    }
    syncArc(arc);
}

function syncPlace(place) {
    for (var k in place.tokens) if (!(place.tokens[k] > 0)) delete place.tokens[k];
    place.nTokens = sumMap(place.tokens);
    place.initialTokens = sumMap(place.initialColors || {});
}

function syncArc(arc) {
    for (var k in arc.weights) if (!(arc.weights[k] > 0)) delete arc.weights[k];
    arc.weight = sumMap(arc.weights);
}

function normalizeNet() {
    if (!colorSet || colorSet.length === 0) {
        colorSet = [{ id: DEFAULT_COLOR_ID, name: "preto", hex: "#000000" }];
    }
    if (!getColor(activeColorId)) activeColorId = colorSet[0].id;
    for (var p of arrayPlaces) normalizePlace(p);
    for (var a of arrayArcs) normalizeArc(a);
}

// ---------- Regras de disparo ----------

// Arco normal: o lugar precisa ter, para cada cor, pelo menos a quantidade do arco.
// Arco inibidor: o lugar precisa ter MENOS que a quantidade do arco em cada cor do arco.
function arcSatisfied(place, arc) {
    if (!place.tokens || !arc.weights) { normalizePlace(place); normalizeArc(arc); }
    for (var c in arc.weights) {
        var have = place.tokens[c] || 0;
        if (arc.type == "inhibitor") {
            if (have >= arc.weights[c]) return false;
        } else {
            if (have < arc.weights[c]) return false;
        }
    }
    return true;
}

function consumeTokens(place, arc) {
    if (!place.tokens || !arc.weights) { normalizePlace(place); normalizeArc(arc); }
    for (var c in arc.weights) {
        place.tokens[c] = Math.max(0, (place.tokens[c] || 0) - arc.weights[c]);
    }
    syncPlace(place);
}

function produceTokens(place, arc) {
    if (!place.tokens || !arc.weights) { normalizePlace(place); normalizeArc(arc); }
    for (var c in arc.weights) {
        place.tokens[c] = (place.tokens[c] || 0) + arc.weights[c];
    }
    syncPlace(place);
}

// ---------- Texto <-> multiconjunto ----------

function mapToString(map) {
    var entries = Object.keys(map).filter(function (k) { return map[k] > 0; });
    if (entries.length === 0) return "0";
    if (colorSet.length === 1) return String(map[entries[0]]);
    return entries.map(function (k) {
        var c = getColor(k);
        return (c ? c.name : k) + ":" + map[k];
    }).join(", ");
}

// Aceita: "3", "vermelho:2, azul:1", "2 vermelho + 1 azul", "2*vermelho"
// Número sem cor usa a cor ativa. Retorna null se for inválido.
function parseColorSpec(text) {
    var result = {};
    var parts = String(text).split(/[,;+]/);
    var any = false;
    for (var raw of parts) {
        var part = raw.trim();
        if (part === "") continue;
        var m, count, colorId;
        if ((m = part.match(/^(\d+)$/))) {
            count = parseInt(m[1], 10);
            colorId = (colorSet.length === 1) ? colorSet[0].id : activeColorId;
        } else if ((m = part.match(/^(.+?)\s*[:=]\s*(\d+)$/))) {
            count = parseInt(m[2], 10);
            colorId = findColorIdByName(m[1]);
        } else if ((m = part.match(/^(\d+)\s*\*?\s*(\S+)$/))) {
            count = parseInt(m[1], 10);
            colorId = findColorIdByName(m[2]);
        } else {
            return null;
        }
        if (!colorId) return null;
        result[colorId] = (result[colorId] || 0) + count;
        any = true;
    }
    return any ? result : null;
}

function findColorIdByName(name) {
    var n = name.trim().toLowerCase();
    var c = colorSet.find(function (x) { return x.name.toLowerCase() === n; });
    return c ? c.id : null;
}

// Rótulo do arco como segmentos coloridos (ex.: "2" vermelho, "+" preto, "1" azul)
function arcLabelSegments(arc) {
    if (!arc.weights) normalizeArc(arc);
    var keys = Object.keys(arc.weights);
    var segs = [];
    var defaultTextColor = (typeof isDarkMode !== 'undefined' && isDarkMode) ? "#f8fafc" : "#000000";
    keys.forEach(function (k, i) {
        if (i > 0) segs.push({ text: "+", color: defaultTextColor });
        segs.push({ text: String(arc.weights[k]), color: colorHex(k) });
    });
    if (segs.length === 0) segs.push({ text: String(arc.weight), color: defaultTextColor });
    return segs;
}

function arcLabel(arc) {
    return arcLabelSegments(arc).map(function (s) { return s.text; }).join("");
}

// ---------- Painel de cores ----------

function removeColor(id) {
    if (colorSet.length <= 1) return;
    saveState();
    dragStarted = false;
    colorSet = colorSet.filter(function (c) { return c.id !== id; });
    for (var p of arrayPlaces) {
        delete p.tokens[id];
        delete p.initialColors[id];
        syncPlace(p);
    }
    for (var a of arrayArcs) {
        delete a.weights[id];
        if (Object.keys(a.weights).length === 0) a.weights[colorSet[0].id] = 1;
        syncArc(a);
    }
    if (activeColorId === id) activeColorId = colorSet[0].id;
    renderColorPanel();
}

function addColor(name, hex) {
    name = name.trim().replace(/[\s:,;+=*]+/g, "_");
    if (name === "" || /^\d+$/.test(name)) {
        alert("Nome de cor inválido (use letras, não apenas números).");
        return;
    }
    if (findColorIdByName(name)) {
        alert("Já existe uma cor com esse nome.");
        return;
    }
    saveState();
    dragStarted = false;
    var id = nextColorIdValue();
    colorSet.push({ id: id, name: name, hex: hex });
    activeColorId = id;
    renderColorPanel();
}

function renderColorPanel() {
    var list = document.getElementById("colorList");
    if (!list) return;
    list.innerHTML = "";
    colorSet.forEach(function (c) {
        var chip = document.createElement("span");
        chip.className = "color-chip" + (c.id === activeColorId ? " active" : "");
        chip.title = "Clique para selecionar como cor ativa";
        var dot = document.createElement("span");
        dot.className = "color-dot";
        dot.style.backgroundColor = c.hex;
        chip.appendChild(dot);
        chip.appendChild(document.createTextNode(c.name));
        chip.addEventListener("click", function () {
            activeColorId = c.id;
            renderColorPanel();
        });
        if (colorSet.length > 1) {
            var del = document.createElement("button");
            del.className = "color-remove";
            del.textContent = "x";
            del.title = "Remover cor";
            del.addEventListener("click", function (e) {
                e.stopPropagation();
                if (simulation) return;
                removeColor(c.id);
            });
            chip.appendChild(del);
        }
        list.appendChild(chip);
    });
}

document.getElementById("buttonAddColor").addEventListener("click", function () {
    if (simulation) return;
    var nameInput = document.getElementById("colorName");
    addColor(nameInput.value, document.getElementById("colorPicker").value);
    nameInput.value = "";
});

renderColorPanel();
