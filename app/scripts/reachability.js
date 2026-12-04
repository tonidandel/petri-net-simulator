// Árvore de Cobertura (Karp-Miller) e Grafo de Alcançabilidade
// Arquitetura Híbrida combinando recursos de TINA (LAAS/CNRS), PIPE2 (Imperial College) e Snoopy/Charlie (BTU).
// Suporta Redes Clássicas, Coloridas (CPN), Temporizadas (análise não-temporizada) e Arcos Inibidores.

var OMEGA = "ω";
var currentTreeData = null;
var reachabilityViewMode = "tree"; // "tree" | "graph" | "table" | "tina"
var reachabilitySourceMode = "initial"; // "initial" | "current"
var reachabilityNotationMode = "tina"; // "tina" | "vector" | "both"
var reachabilitySearchQuery = "";
var selectedTreeNodeId = null;
var reachabilityTraceTimer = null;

// Estado de Pan e Zoom do SVG da Árvore
var treeSvgZoom = 1.0;
var treeSvgPanX = 0;
var treeSvgPanY = 0;
var isTreeSvgPanning = false;
var treeSvgPanStartX = 0;
var treeSvgPanStartY = 0;

function openReachabilityModal() {
    var modal = document.getElementById('reachabilityModal');
    if (!modal) return;
    modal.classList.add('modal-open');
    refreshReachabilityTree(true);
}

function closeReachabilityModal() {
    var modal = document.getElementById('reachabilityModal');
    if (!modal) return;
    modal.classList.remove('modal-open');
}

function setReachabilityViewMode(mode) {
    reachabilityViewMode = mode;
    var btnTree = document.getElementById('btnViewTree');
    var btnGraph = document.getElementById('btnViewGraph');
    var btnTable = document.getElementById('btnViewTable');
    var btnTina = document.getElementById('btnViewTina');
    if (btnTree) btnTree.classList.toggle('active', mode === 'tree');
    if (btnGraph) btnGraph.classList.toggle('active', mode === 'graph');
    if (btnTable) btnTable.classList.toggle('active', mode === 'table');
    if (btnTina) btnTina.classList.toggle('active', mode === 'tina');

    renderReachabilityVisualization(true);
}

function setReachabilitySourceMode(source) {
    reachabilitySourceMode = source;
    refreshReachabilityTree(true);
}

function setReachabilityNotationMode(mode) {
    reachabilityNotationMode = mode;
    renderReachabilityVisualization(false);
    renderReachabilityNodeInspector();
}

function setReachabilitySearchQuery(query) {
    reachabilitySearchQuery = String(query || "").trim().toLowerCase();
    renderReachabilityVisualization(false);
}

function refreshReachabilityTree(resetViewport) {
    if (typeof normalizeNet === 'function') normalizeNet();

    var maxNodesInput = document.getElementById('reachabilityMaxNodes');
    var maxNodes = maxNodesInput ? (parseInt(maxNodesInput.value, 10) || 120) : 120;
    maxNodes = Math.max(15, Math.min(500, maxNodes));

    currentTreeData = generateCoverabilityTree(maxNodes, reachabilitySourceMode);

    if (currentTreeData && currentTreeData.nodes.length > 0) {
        var currentMatch = currentTreeData.nodes.find(function (n) { return n.isCurrentCanvas && n.status !== 'duplicate'; });
        selectedTreeNodeId = currentMatch ? currentMatch.id : currentTreeData.nodes[0].id;
    } else {
        selectedTreeNodeId = null;
    }

    renderReachabilitySummary();
    renderReachabilityVisualization(resetViewport);
    renderReachabilityNodeInspector();
}

// ---------- Formatação de Marcações (Vetor Clássico vs. TINA Multiconjunto Esparso) ----------

function extractPlaceMarking(useInitial) {
    var marking = [];
    for (var i = 0; i < arrayPlaces.length; i++) {
        var p = arrayPlaces[i];
        var tokenMap = {};
        var sourceMap = (useInitial && simulation && p.initialColors) ? p.initialColors : (p.tokens || {});
        for (var c of colorSet) {
            var val = sourceMap[c.id] || 0;
            if (val > 0) tokenMap[c.id] = val;
        }
        marking.push(tokenMap);
    }
    return marking;
}

function cloneMarking(marking) {
    return marking.map(function (placeMap) {
        var copy = {};
        for (var k in placeMap) {
            copy[k] = placeMap[k];
        }
        return copy;
    });
}

function markingToKey(marking) {
    var parts = [];
    for (var i = 0; i < marking.length; i++) {
        var pMap = marking[i];
        var cParts = [];
        for (var c of colorSet) {
            var val = pMap[c.id] || 0;
            if (val !== 0) {
                cParts.push(c.id + ":" + val);
            }
        }
        parts.push(cParts.join(","));
    }
    return parts.join("|");
}

function formatPlaceTokensCompact(pMap) {
    if (!colorSet || colorSet.length <= 1) {
        var cId = (colorSet && colorSet[0]) ? colorSet[0].id : "c0";
        var v = pMap[cId];
        return v !== undefined ? String(v) : "0";
    }
    var activeEntries = [];
    for (var c of colorSet) {
        var val = pMap[c.id];
        if (val !== undefined && val !== 0) {
            activeEntries.push(val + c.name.charAt(0).toUpperCase());
        }
    }
    return activeEntries.length > 0 ? activeEntries.join("+") : "0";
}

function formatMarkingVector(marking) {
    if (marking.length === 0) return "(∅)";
    var items = marking.map(function (pMap) {
        return formatPlaceTokensCompact(pMap);
    });
    return "(" + items.join(", ") + ")";
}

// Notação Multiconjunto Esparsa estilo TINA (ex.: "P1 + 2·P2 + ω·P3")
function formatMarkingTinaSparse(marking) {
    if (marking.length === 0) return "∅";
    var terms = [];
    for (var i = 0; i < arrayPlaces.length; i++) {
        var pName = arrayPlaces[i].name || ("P" + (i + 1));
        var shortLabel = pName.length > 10 ? pName.substring(0, 9) + "…" : pName;
        var pMap = marking[i] || {};

        if (!colorSet || colorSet.length <= 1) {
            var cId = (colorSet && colorSet[0]) ? colorSet[0].id : "c0";
            var v = pMap[cId] || 0;
            if (v === 0) continue;
            if (v === 1) terms.push(shortLabel);
            else if (v === OMEGA) terms.push("ω·" + shortLabel);
            else terms.push(v + "·" + shortLabel);
        } else {
            var cParts = [];
            for (var c of colorSet) {
                var vc = pMap[c.id] || 0;
                if (vc !== 0) {
                    cParts.push(vc + c.name.charAt(0).toUpperCase());
                }
            }
            if (cParts.length > 0) {
                terms.push(shortLabel + "(" + cParts.join("+") + ")");
            }
        }
    }
    return terms.length > 0 ? terms.join(" + ") : "∅ (Vazio)";
}

function formatNodeDisplayLabel(marking) {
    if (reachabilityNotationMode === "tina") {
        return formatMarkingTinaSparse(marking);
    }
    if (reachabilityNotationMode === "vector") {
        return formatMarkingVector(marking);
    }
    return formatMarkingTinaSparse(marking) + " " + formatMarkingVector(marking);
}

function formatMarkingDetailed(marking) {
    if (marking.length === 0) return "Sem lugares";
    var parts = [];
    for (var i = 0; i < arrayPlaces.length; i++) {
        var pName = arrayPlaces[i].name || ("P" + i);
        var pMap = marking[i] || {};
        if (!colorSet || colorSet.length <= 1) {
            var cId = (colorSet && colorSet[0]) ? colorSet[0].id : "c0";
            parts.push(pName + "=" + (pMap[cId] !== undefined ? pMap[cId] : 0));
        } else {
            var cText = [];
            for (var c of colorSet) {
                if (pMap[c.id]) cText.push(pMap[c.id] + " " + c.name);
            }
            parts.push(pName + "=[" + (cText.length ? cText.join(", ") : "0") + "]");
        }
    }
    return parts.join(" · ");
}

function hasOmegaInMarking(marking) {
    for (var i = 0; i < marking.length; i++) {
        for (var k in marking[i]) {
            if (marking[i][k] === OMEGA) return true;
        }
    }
    return false;
}

// ---------- Comparação e Disparo com suporte a ω (Karp-Miller) ----------

function omegaGte(a, b) {
    var va = (a === undefined) ? 0 : a;
    var vb = (b === undefined) ? 0 : b;
    if (va === OMEGA) return true;
    if (vb === OMEGA) return false;
    return va >= vb;
}

function omegaGt(a, b) {
    var va = (a === undefined) ? 0 : a;
    var vb = (b === undefined) ? 0 : b;
    if (va === OMEGA && vb === OMEGA) return false;
    if (va === OMEGA) return true;
    if (vb === OMEGA) return false;
    return va > vb;
}

function omegaLt(a, b) {
    return !omegaGte(a, b);
}

function dominatesMarking(m1, m2) {
    var strictlyGreater = false;
    for (var i = 0; i < m1.length; i++) {
        for (var c of colorSet) {
            var v1 = m1[i][c.id] || 0;
            var v2 = m2[i][c.id] || 0;
            if (!omegaGte(v1, v2)) return false;
            if (omegaGt(v1, v2)) strictlyGreater = true;
        }
    }
    return strictlyGreater;
}

function isTransitionEnabledAtMarking(transition, marking, placeIndexById, arcById) {
    if (!transition.connections || transition.connections.length === 0) {
        return false;
    }

    for (var conn of transition.connections) {
        var spaceIdx = conn.indexOf(' ');
        var point = conn.substring(0, spaceIdx);
        if (point === "Finish") {
            var arcId = conn.substring(spaceIdx + 1);
            var arc = arcById[arcId];
            if (!arc) continue;
            var placeId = arc.startingPositionArc[0][2];
            var pIdx = placeIndexById[placeId];
            if (pIdx === undefined) continue;

            var pMap = marking[pIdx] || {};
            var weights = arc.weights || {};

            for (var cId in weights) {
                var need = weights[cId] || 0;
                if (need <= 0) continue;
                var have = pMap[cId] || 0;
                if (arc.type === "inhibitor") {
                    if (!omegaLt(have, need)) return false;
                } else {
                    if (!omegaGte(have, need)) return false;
                }
            }
        }
    }
    return true;
}

function fireTransitionAtMarking(transition, marking, placeIndexById, arcById) {
    var nextMarking = cloneMarking(marking);

    // 1. Consome dos lugares de entrada
    for (var conn of transition.connections) {
        var spaceIdx = conn.indexOf(' ');
        var point = conn.substring(0, spaceIdx);
        if (point === "Finish") {
            var arcId = conn.substring(spaceIdx + 1);
            var arc = arcById[arcId];
            if (!arc || arc.type !== "normal") continue;
            var placeId = arc.startingPositionArc[0][2];
            var pIdx = placeIndexById[placeId];
            if (pIdx === undefined) continue;

            var weights = arc.weights || {};
            for (var cId in weights) {
                var w = weights[cId] || 0;
                if (w <= 0) continue;
                var currentVal = nextMarking[pIdx][cId] || 0;
                if (currentVal !== OMEGA) {
                    var rem = Math.max(0, currentVal - w);
                    if (rem > 0) {
                        nextMarking[pIdx][cId] = rem;
                    } else {
                        delete nextMarking[pIdx][cId];
                    }
                }
            }
        }
    }

    // 2. Produz nos lugares de saída
    for (var conn of transition.connections) {
        var spaceIdx = conn.indexOf(' ');
        var point = conn.substring(0, spaceIdx);
        if (point === "Start") {
            var arcId = conn.substring(spaceIdx + 1);
            var arc = arcById[arcId];
            if (!arc || arc.type !== "normal") continue;
            var placeId = arc.endPositionArc[0][2];
            var pIdx = placeIndexById[placeId];
            if (pIdx === undefined) continue;

            var weights = arc.weights || {};
            for (var cId in weights) {
                var w = weights[cId] || 0;
                if (w <= 0) continue;
                var currentVal = nextMarking[pIdx][cId] || 0;
                if (currentVal !== OMEGA) {
                    nextMarking[pIdx][cId] = currentVal + w;
                }
            }
        }
    }

    return nextMarking;
}

function generateCoverabilityTree(maxNodes, sourceMode) {
    var placeIndexById = {};
    for (var i = 0; i < arrayPlaces.length; i++) {
        placeIndexById[arrayPlaces[i].id] = i;
    }

    var arcById = {};
    for (var a of arrayArcs) {
        arcById[a.id] = a;
    }

    var useInitial = (sourceMode === "initial");
    var rootMarking = extractPlaceMarking(useInitial);
    var currentCanvasMarking = extractPlaceMarking(false);
    var currentCanvasKey = markingToKey(currentCanvasMarking);

    var nodes = [];
    var edges = [];
    var uniqueStatesMap = {};
    var uniqueStatesList = [];
    var graphEdgesMap = {};

    var rootKey = markingToKey(rootMarking);
    var rootNode = {
        id: "S0",
        stateLabel: "M₀",
        marking: rootMarking,
        key: rootKey,
        depth: 0,
        parentId: null,
        viaTransition: null,
        viaTransitionId: null,
        status: "root",
        duplicateOf: null,
        hasOmega: false,
        isCurrentCanvas: (rootKey === currentCanvasKey),
        enabledTransitions: [],
        childrenIds: [],
        pathTransitions: [],
        pathSteps: [] // [{from, transitionName, transitionId, to}]
    };

    nodes.push(rootNode);
    uniqueStatesMap[rootKey] = rootNode.id;
    uniqueStatesList.push(rootNode);

    var queue = [rootNode];
    var truncated = false;
    var nodeCounter = 1;
    var firedTransitionsSet = {};

    while (queue.length > 0) {
        var curr = queue.shift();

        var enabled = [];
        for (var t of arrayTransitions) {
            if (isTransitionEnabledAtMarking(t, curr.marking, placeIndexById, arcById)) {
                enabled.push(t);
            }
        }
        curr.enabledTransitions = enabled.map(function (t) { return t.name || ("T" + t.id); });

        if (enabled.length === 0) {
            if (curr.status !== "duplicate") {
                curr.status = "deadlock";
            }
            continue;
        }

        var ancestors = [];
        var ptr = curr;
        while (ptr) {
            ancestors.push(ptr.marking);
            if (!ptr.parentId) break;
            var parentId = ptr.parentId;
            ptr = nodes.find(function (n) { return n.id === parentId; });
        }

        for (var t of enabled) {
            var tName = t.name || ("T" + t.id);
            firedTransitionsSet[t.id] = true;

            var nextM = fireTransitionAtMarking(t, curr.marking, placeIndexById, arcById);

            // Regra de Karp-Miller (introdução de ω)
            for (var ancM of ancestors) {
                if (dominatesMarking(nextM, ancM)) {
                    for (var pIdx = 0; pIdx < nextM.length; pIdx++) {
                        for (var c of colorSet) {
                            var vNext = nextM[pIdx][c.id] || 0;
                            var vAnc = ancM[pIdx][c.id] || 0;
                            if (omegaGt(vNext, vAnc)) {
                                nextM[pIdx][c.id] = OMEGA;
                            }
                        }
                    }
                }
            }

            var nextKey = markingToKey(nextM);
            var existingStateNodeId = uniqueStatesMap[nextKey];

            var targetUniqueId = existingStateNodeId || ("S" + nodeCounter);
            var graphEdgeKey = (uniqueStatesMap[curr.key] || curr.id) + "->" + targetUniqueId + ":" + t.id;
            if (!graphEdgesMap[graphEdgeKey]) {
                graphEdgesMap[graphEdgeKey] = {
                    from: uniqueStatesMap[curr.key] || curr.id,
                    to: targetUniqueId,
                    transition: tName,
                    transitionId: t.id
                };
            }

            if (nodes.length >= maxNodes) {
                truncated = true;
                continue;
            }

            var childId = "S" + nodeCounter++;
            var isDup = (existingStateNodeId !== undefined);

            var childNode = {
                id: childId,
                stateLabel: isDup ? existingStateNodeId : childId,
                marking: nextM,
                key: nextKey,
                depth: curr.depth + 1,
                parentId: curr.id,
                viaTransition: tName,
                viaTransitionId: t.id,
                status: isDup ? "duplicate" : "normal",
                duplicateOf: isDup ? existingStateNodeId : null,
                hasOmega: hasOmegaInMarking(nextM),
                isCurrentCanvas: (nextKey === currentCanvasKey),
                enabledTransitions: [],
                childrenIds: [],
                pathTransitions: curr.pathTransitions.concat([tName]),
                pathSteps: curr.pathSteps.concat([{
                    from: curr.id,
                    transitionName: tName,
                    transitionId: t.id,
                    to: childId
                }])
            };

            nodes.push(childNode);
            curr.childrenIds.push(childId);
            edges.push({
                from: curr.id,
                to: childId,
                transition: tName
            });

            if (!isDup) {
                uniqueStatesMap[nextKey] = childId;
                uniqueStatesList.push(childNode);
                queue.push(childNode);
            } else {
                var dupTarget = nodes.find(function (n) { return n.id === existingStateNodeId; });
                if (dupTarget) {
                    childNode.enabledTransitions = dupTarget.enabledTransitions.slice();
                }
            }
        }
    }

    var graphEdges = Object.values(graphEdgesMap);
    var properties = analyzeNetFromTree(nodes, uniqueStatesList, graphEdges, firedTransitionsSet, truncated);

    return {
        nodes: nodes,
        edges: edges,
        uniqueStates: uniqueStatesList,
        graphEdges: graphEdges,
        properties: properties,
        truncated: truncated,
        maxNodes: maxNodes
    };
}

// ---------- Análise Formal Completa (Karp-Miller + PIPE2 + TINA + Tarjan SCC) ----------

function analyzeNetFromTree(nodes, uniqueStates, graphEdges, firedTransitionsSet, truncated) {
    var unboundedPlaces = [];
    var maxTokensPerPlace = arrayPlaces.map(function () { return 0; });
    var globalMaxBound = 0;

    for (var s of uniqueStates) {
        for (var i = 0; i < arrayPlaces.length; i++) {
            var pMap = s.marking[i] || {};
            var placeTotal = 0;
            var placeHasOmega = false;
            for (var k in pMap) {
                if (pMap[k] === OMEGA) {
                    placeHasOmega = true;
                } else {
                    placeTotal += pMap[k];
                }
            }
            if (placeHasOmega) {
                maxTokensPerPlace[i] = OMEGA;
                var pName = arrayPlaces[i].name || ("P" + i);
                if (unboundedPlaces.indexOf(pName) === -1) {
                    unboundedPlaces.push(pName);
                }
            } else if (maxTokensPerPlace[i] !== OMEGA) {
                if (placeTotal > maxTokensPerPlace[i]) {
                    maxTokensPerPlace[i] = placeTotal;
                }
                if (placeTotal > globalMaxBound) {
                    globalMaxBound = placeTotal;
                }
            }
        }
    }

    var isBounded = (unboundedPlaces.length === 0);
    var boundK = isBounded ? globalMaxBound : OMEGA;
    var isSafe = isBounded && globalMaxBound <= 1;

    var deadlockStates = uniqueStates.filter(function (s) {
        return s.status === "deadlock";
    });

    var shortestDeadlockNode = null;
    if (deadlockStates.length > 0) {
        shortestDeadlockNode = deadlockStates.reduce(function (best, cur) {
            return cur.depth < best.depth ? cur : best;
        }, deadlockStates[0]);
    }

    // Algoritmo de Tarjan para Componentes Fortemente Conexas (SCCs)
    var adj = {};
    uniqueStates.forEach(function (s) { adj[s.id] = []; });
    graphEdges.forEach(function (e) {
        if (adj[e.from] && adj[e.to] !== undefined) {
            adj[e.from].push({ to: e.to, transitionId: e.transitionId, transition: e.transition });
        }
    });

    var tarjanIndex = 0;
    var indices = {};
    var lowlink = {};
    var stack = [];
    var onStack = {};
    var sccs = [];
    var nodeToSccIdx = {};

    function strongconnect(vId) {
        indices[vId] = tarjanIndex;
        lowlink[vId] = tarjanIndex;
        tarjanIndex++;
        stack.push(vId);
        onStack[vId] = true;

        var neighbors = adj[vId] || [];
        for (var i = 0; i < neighbors.length; i++) {
            var wId = neighbors[i].to;
            if (indices[wId] === undefined) {
                strongconnect(wId);
                lowlink[vId] = Math.min(lowlink[vId], lowlink[wId]);
            } else if (onStack[wId]) {
                lowlink[vId] = Math.min(lowlink[vId], indices[wId]);
            }
        }

        if (lowlink[vId] === indices[vId]) {
            var scc = [];
            var wIdPop;
            do {
                wIdPop = stack.pop();
                delete onStack[wIdPop];
                nodeToSccIdx[wIdPop] = sccs.length;
                scc.push(wIdPop);
            } while (wIdPop !== vId);
            sccs.push(scc);
        }
    }

    uniqueStates.forEach(function (s) {
        if (indices[s.id] === undefined) strongconnect(s.id);
    });

    // Componentes Fortemente Conexas Terminais (Atratores / Bottom SCCs)
    var terminalSccs = sccs.filter(function (scc, sccIdx) {
        for (var i = 0; i < scc.length; i++) {
            var uId = scc[i];
            var outEdges = adj[uId] || [];
            for (var j = 0; j < outEdges.length; j++) {
                if (nodeToSccIdx[outEdges[j].to] !== sccIdx) {
                    return false;
                }
            }
        }
        return true;
    });

    var isReversible = (sccs.length === 1 && sccs[0].length === uniqueStates.length && graphEdges.length > 0);

    // Vivacidade L4 (toda transição habilita em todas as SCCs terminais) vs L0 (morta)
    var liveTransitionsL4 = [];
    var deadTransitions = [];
    for (var t of arrayTransitions) {
        var tName = t.name || ("T" + t.id);
        if (!firedTransitionsSet[t.id]) {
            deadTransitions.push(tName);
        }
        var inAllTerminalSccs = terminalSccs.length > 0 && terminalSccs.every(function (scc) {
            return scc.some(function (uId) {
                return (adj[uId] || []).some(function (e) { return e.transitionId === t.id; });
            });
        });
        if (inAllTerminalSccs) {
            liveTransitionsL4.push(tName);
        }
    }

    var isFullyLive = (arrayTransitions.length > 0 && liveTransitionsL4.length === arrayTransitions.length);
    var hasInhibitorArcs = arrayArcs.some(function (a) { return a.type === "inhibitor"; });

    return {
        isBounded: isBounded,
        boundK: boundK,
        isSafe: isSafe,
        unboundedPlaces: unboundedPlaces,
        maxTokensPerPlace: maxTokensPerPlace,
        deadlockCount: deadlockStates.length,
        deadlockIds: deadlockStates.map(function (d) { return d.id; }),
        shortestDeadlockNode: shortestDeadlockNode,
        isReversible: isReversible,
        isFullyLive: isFullyLive,
        liveTransitionsL4: liveTransitionsL4,
        totalUniqueStates: uniqueStates.length,
        totalTreeNodes: nodes.length,
        activeTransitionsCount: arrayTransitions.length - deadTransitions.length,
        totalTransitionsCount: arrayTransitions.length,
        deadTransitions: deadTransitions,
        sccsCount: sccs.length,
        terminalSccsCount: terminalSccs.length,
        hasInhibitorArcs: hasInhibitorArcs,
        truncated: truncated
    };
}

// ---------- Renderização dos 6 Cartões de Diagnóstico + Limites por Lugar ----------

function renderReachabilitySummary() {
    var container = document.getElementById('reachabilitySummaryCards');
    if (!container || !currentTreeData) return;

    if (arrayPlaces.length === 0) {
        container.innerHTML = `<div class="reach-banner reach-banner-warn">Adicione lugares e transições à rede (ou carregue um Modelo Pronto) para gerar a Árvore de Cobertura.</div>`;
        return;
    }

    var p = currentTreeData.properties;

    // 1. Limitação (Karp-Miller)
    var boundedBadge = p.isBounded
        ? `<span class="prop-status prop-ok">✔ ${p.boundK}-Limitada</span>`
        : `<span class="prop-status prop-omega">∞ Ilimitada (ω em ${p.unboundedPlaces.join(', ')})</span>`;

    // 2. Segurança (1-Safe - PIPE2)
    var safeBadge = p.isSafe
        ? `<span class="prop-status prop-ok">✔ 1-Segura (Binária)</span>`
        : `<span class="prop-status prop-warn">✖ Não 1-Segura (Máx: ${p.boundK})</span>`;

    // 3. Deadlocks (PIPE2)
    var deadlockBadge = p.deadlockCount === 0
        ? `<span class="prop-status prop-ok">✔ Livre de Deadlock</span>`
        : `<span class="prop-status prop-danger" style="cursor:pointer;" onclick="selectReachabilityNode('${p.shortestDeadlockNode.id}')" title="Clique para saltar até o Deadlock mais próximo">✖ ${p.deadlockCount} Deadlock (${p.shortestDeadlockNode.id}) 🎯</span>`;

    // 4. Vivacidade (TINA)
    var livenessBadge = "";
    if (p.isFullyLive) {
        livenessBadge = `<span class="prop-status prop-ok">✔ Viva (L4 Todas)</span>`;
    } else if (p.deadTransitions.length > 0) {
        livenessBadge = `<span class="prop-status prop-danger">✖ Mortas: ${p.deadTransitions.slice(0, 3).join(', ')}</span>`;
    } else {
        livenessBadge = `<span class="prop-status prop-warn">⚠ Quase-Viva (L1)</span>`;
    }

    // 5. Reversibilidade (TINA / PIPE2)
    var revBadge = p.isReversible
        ? `<span class="prop-status prop-ok">✔ Reversível (M₀)</span>`
        : `<span class="prop-status prop-warn">✖ Não Reversível</span>`;

    // 6. Topologia / SCC (Snoopy / Charlie)
    var sccBadge = `<span class="prop-status prop-ok">${p.totalUniqueStates} Estado(s) · ${p.sccsCount} SCC(s)</span>`;

    // Limites individuais por Lugar (TINA Bounds)
    var boundsChips = arrayPlaces.map(function (pl, idx) {
        var b = p.maxTokensPerPlace[idx];
        var isOm = (b === OMEGA);
        return `<span class="bound-chip ${isOm ? 'bound-chip-omega' : ''}">max(${pl.name}) = ${b}</span>`;
    }).join('');

    var warningsHtml = '';
    if (p.truncated) {
        warningsHtml += `<div class="reach-banner reach-banner-warn">⚠️ Limite de ${currentTreeData.maxNodes} nós atingido. A árvore foi truncada para preservar o desempenho. Você pode aumentar o limite na barra abaixo.</div>`;
    }
    if (p.hasInhibitorArcs && !p.isBounded) {
        warningsHtml += `<div class="reach-banner reach-banner-info">ℹ️ A rede possui <strong>Arcos Inibidores</strong> e estados ilimitados (ω). A abstração de Karp-Miller é aproximada quando ω incide sobre um arco inibidor.</div>`;
    }

    container.innerHTML = `
        <div class="reach-cards-grid-6">
            <div class="reach-card">
                <span class="reach-card-label">Limitação (Karp-Miller)</span>
                <div class="reach-card-value">${boundedBadge}</div>
                <span class="reach-card-sub">${p.isBounded ? 'Capacidade finita garantida' : 'Crescimento infinito detectado'}</span>
            </div>
            <div class="reach-card">
                <span class="reach-card-label">Segurança (1-Safe · PIPE2)</span>
                <div class="reach-card-value">${safeBadge}</div>
                <span class="reach-card-sub">${p.isSafe ? 'Máximo de 1 ficha por lugar' : 'Lugares acumulam > 1 ficha'}</span>
            </div>
            <div class="reach-card">
                <span class="reach-card-label">Deadlocks (PIPE2)</span>
                <div class="reach-card-value">${deadlockBadge}</div>
                <span class="reach-card-sub">${p.shortestDeadlockNode ? 'Menor caminho: ' + p.shortestDeadlockNode.depth + ' disparo(s)' : 'Todo estado possui saída'}</span>
            </div>
            <div class="reach-card">
                <span class="reach-card-label">Vivacidade (TINA)</span>
                <div class="reach-card-value">${livenessBadge}</div>
                <span class="reach-card-sub">Vivas L4: ${p.liveTransitionsL4.length}/${p.totalTransitionsCount} · Ativas L1: ${p.activeTransitionsCount}/${p.totalTransitionsCount}</span>
            </div>
            <div class="reach-card">
                <span class="reach-card-label">Reversibilidade (TINA)</span>
                <div class="reach-card-value">${revBadge}</div>
                <span class="reach-card-sub">${p.isReversible ? 'Sempre pode retornar a M₀' : 'Possui estados sem retorno a M₀'}</span>
            </div>
            <div class="reach-card">
                <span class="reach-card-label">Topologia / SCC (Snoopy)</span>
                <div class="reach-card-value">${sccBadge}</div>
                <span class="reach-card-sub">${p.totalTreeNodes} nós na árvore · ${p.terminalSccsCount} atrator(es)</span>
            </div>
        </div>
        <div class="reach-bounds-strip">
            <span class="bounds-strip-title">Limites por Lugar (Cota Superior):</span>
            <div class="bounds-chips-wrap">${boundsChips}</div>
        </div>
        ${warningsHtml}
    `;
}

// ---------- Filtro de Busca no Espaço de Estados (Snoopy / Charlie) ----------

function nodeMatchesSearchFilter(node) {
    if (!reachabilitySearchQuery) return null;
    var q = reachabilitySearchQuery;
    if (node.id.toLowerCase().indexOf(q) !== -1) return true;
    if (q === "deadlock" && node.status === "deadlock") return true;
    if ((q === "ω" || q === "omega" || q === "ilimitado") && node.hasOmega) return true;
    if ((q === "ciclo" || q === "duplicado") && node.status === "duplicate") return true;
    if (formatMarkingTinaSparse(node.marking).toLowerCase().indexOf(q) !== -1) return true;
    if (formatMarkingVector(node.marking).toLowerCase().indexOf(q) !== -1) return true;
    if (formatMarkingDetailed(node.marking).toLowerCase().indexOf(q) !== -1) return true;
    if (node.viaTransition && node.viaTransition.toLowerCase().indexOf(q) !== -1) return true;
    if (node.enabledTransitions.some(function (t) { return t.toLowerCase().indexOf(q) !== -1; })) return true;
    return false;
}

// ---------- Layout e Renderização Visual (Árvore SVG, Grafo SVG, Tabela e Relatório TINA) ----------

function renderReachabilityVisualization(resetViewport) {
    var viewport = document.getElementById('reachabilityViewport');
    if (!viewport || !currentTreeData) return;

    if (arrayPlaces.length === 0) {
        viewport.innerHTML = `<div class="reach-empty-state">Construa uma Rede de Petri ou carregue um dos <strong>Modelos Prontos</strong> para visualizar a Árvore de Cobertura.</div>`;
        return;
    }

    if (reachabilityViewMode === "tina") {
        renderTinaFormalReport(viewport);
        return;
    }

    if (reachabilityViewMode === "table") {
        renderReachabilityTable(viewport);
        return;
    }

    if (reachabilityViewMode === "graph") {
        renderStateGraphSVG(viewport, resetViewport);
    } else {
        renderCoverabilityTreeSVG(viewport, resetViewport);
    }
}

function getDynamicNodeWidth() {
    if (reachabilityNotationMode === "both") {
        return Math.max(175, Math.min(250, 95 + arrayPlaces.length * 26));
    }
    if (reachabilityNotationMode === "tina") {
        return Math.max(145, Math.min(220, 85 + arrayPlaces.length * 22));
    }
    return Math.max(120, Math.min(200, 68 + arrayPlaces.length * 20));
}

function renderCoverabilityTreeSVG(viewport, resetViewport) {
    var nodes = currentTreeData.nodes;
    var nodeMap = {};
    nodes.forEach(function (n) { nodeMap[n.id] = n; });

    var nodeW = getDynamicNodeWidth();
    var nodeH = 54;
    var hGap = 26;
    var vGap = 92;

    function computeSubtreeWidth(nodeId) {
        var node = nodeMap[nodeId];
        if (!node.childrenIds || node.childrenIds.length === 0) {
            node._subtreeWidth = nodeW;
            return nodeW;
        }
        var total = 0;
        for (var i = 0; i < node.childrenIds.length; i++) {
            total += computeSubtreeWidth(node.childrenIds[i]);
            if (i > 0) total += hGap;
        }
        node._subtreeWidth = Math.max(nodeW, total);
        return node._subtreeWidth;
    }

    computeSubtreeWidth("S0");

    function assignPositions(nodeId, leftX, depth) {
        var node = nodeMap[nodeId];
        node._x = leftX + node._subtreeWidth / 2;
        node._y = 55 + depth * (nodeH + vGap);

        if (!node.childrenIds || node.childrenIds.length === 0) return;

        var childrenTotalW = 0;
        for (var i = 0; i < node.childrenIds.length; i++) {
            childrenTotalW += nodeMap[node.childrenIds[i]]._subtreeWidth;
            if (i > 0) childrenTotalW += hGap;
        }

        var curX = node._x - childrenTotalW / 2;
        for (var j = 0; j < node.childrenIds.length; j++) {
            var childId = node.childrenIds[j];
            var childW = nodeMap[childId]._subtreeWidth;
            assignPositions(childId, curX, depth + 1);
            curX += childW + hGap;
        }
    }

    assignPositions("S0", 40, 0);

    var maxDepth = 0;
    nodes.forEach(function (n) { if (n.depth > maxDepth) maxDepth = n.depth; });
    var totalWidth = Math.max(700, nodeMap["S0"]._subtreeWidth + 80);
    var totalHeight = Math.max(380, 120 + (maxDepth + 1) * (nodeH + vGap));

    buildInteractiveSVG(viewport, nodes, currentTreeData.edges, nodeMap, nodeW, nodeH, totalWidth, totalHeight, false, resetViewport);
}

function renderStateGraphSVG(viewport, resetViewport) {
    var states = currentTreeData.uniqueStates;
    var graphEdges = currentTreeData.graphEdges;
    var nodeMap = {};

    var nodeW = getDynamicNodeWidth();
    var nodeH = 54;
    var hGap = 55;
    var vGap = 105;

    var layers = {};
    var maxDepth = 0;
    states.forEach(function (s) {
        if (!layers[s.depth]) layers[s.depth] = [];
        layers[s.depth].push(s);
        if (s.depth > maxDepth) maxDepth = s.depth;
        nodeMap[s.id] = s;
    });

    var maxLayerWidth = 0;
    for (var d = 0; d <= maxDepth; d++) {
        var layer = layers[d] || [];
        var w = layer.length * nodeW + Math.max(0, layer.length - 1) * hGap;
        if (w > maxLayerWidth) maxLayerWidth = w;
    }

    var totalWidth = Math.max(700, maxLayerWidth + 140);
    var totalHeight = Math.max(380, 120 + (maxDepth + 1) * (nodeH + vGap));

    for (var depth = 0; depth <= maxDepth; depth++) {
        var lNodes = layers[depth] || [];
        var layerW = lNodes.length * nodeW + Math.max(0, lNodes.length - 1) * hGap;
        var startX = (totalWidth - layerW) / 2 + nodeW / 2;
        for (var i = 0; i < lNodes.length; i++) {
            lNodes[i]._x = startX + i * (nodeW + hGap);
            lNodes[i]._y = 60 + depth * (nodeH + vGap);
        }
    }

    buildInteractiveSVG(viewport, states, graphEdges, nodeMap, nodeW, nodeH, totalWidth, totalHeight, true, resetViewport);
}

function buildInteractiveSVG(viewport, nodesList, edgesList, nodeMap, nodeW, nodeH, contentW, contentH, isGraphMode, resetViewport) {
    var dark = (typeof isDarkMode !== 'undefined' && isDarkMode);
    var edgeColor = dark ? "#94a3b8" : "#64748b";
    var backEdgeColor = dark ? "#60a5fa" : "#2563eb";
    var labelBg = dark ? "#1e293b" : "#ffffff";
    var labelBorder = dark ? "#475569" : "#cbd5e1";
    var labelText = dark ? "#f8fafc" : "#0f172a";

    var edgesSvg = "";
    var pairCounts = {};

    edgesList.forEach(function (edge) {
        var u = nodeMap[edge.from];
        var v = nodeMap[edge.to];
        if (!u || !v) return;

        var pairKey = edge.from + "->" + edge.to;
        pairCounts[pairKey] = (pairCounts[pairKey] || 0) + 1;
        var offsetIdx = pairCounts[pairKey] - 1;

        var pathD = "";
        var labelX = 0;
        var labelY = 0;
        var isBackEdge = false;

        if (u.id === v.id) {
            isBackEdge = true;
            var sx = u._x + nodeW / 2 - 12;
            var sy = u._y - nodeH / 2;
            var ex = u._x + nodeW / 2;
            var ey = u._y - 4;
            var loopOffset = 36 + offsetIdx * 16;
            pathD = `M ${sx} ${sy} C ${sx + loopOffset} ${sy - loopOffset}, ${ex + loopOffset + 10} ${ey - 10}, ${ex} ${ey}`;
            labelX = sx + loopOffset - 4;
            labelY = sy - loopOffset / 2;
        } else if (isGraphMode && v._y <= u._y) {
            isBackEdge = true;
            var side = (v._x >= u._x) ? 1 : -1;
            var startX = u._x + side * (nodeW / 2);
            var startY = u._y;
            var endX = v._x + side * (nodeW / 2);
            var endY = v._y;
            var curveOut = (70 + offsetIdx * 24) * side;
            var midY = (startY + endY) / 2;
            pathD = `M ${startX} ${startY} Q ${Math.max(startX, endX) * (side > 0 ? 1 : 0) + Math.min(startX, endX) * (side < 0 ? 1 : 0) + curveOut} ${midY} ${endX} ${endY}`;
            labelX = (startX + endX) / 2 + curveOut * 0.55;
            labelY = midY + (offsetIdx * 14);
        } else {
            var x1 = u._x;
            var y1 = u._y + nodeH / 2;
            var x2 = v._x;
            var y2 = v._y - nodeH / 2 - 4;
            var curveShift = (offsetIdx % 2 === 1 ? 1 : -1) * Math.ceil(offsetIdx / 2) * 26;
            var cy1 = y1 + (y2 - y1) * 0.45;
            var cy2 = y1 + (y2 - y1) * 0.55;
            pathD = `M ${x1} ${y1} C ${x1 + curveShift} ${cy1}, ${x2 + curveShift} ${cy2}, ${x2} ${y2}`;
            labelX = (x1 + x2) / 2 + curveShift * 0.5;
            labelY = (y1 + y2) / 2 + (offsetIdx * 13);
        }

        var strokeCol = isBackEdge ? backEdgeColor : edgeColor;
        var dashAttr = isBackEdge ? `stroke-dasharray="5,4"` : "";
        var markerId = isBackEdge ? "url(#treeArrowBack)" : "url(#treeArrow)";
        var tText = edge.transition;
        var badgeW = Math.max(28, tText.length * 7.2 + 12);

        edgesSvg += `
            <g class="tree-edge-group">
                <path d="${pathD}" fill="none" stroke="${strokeCol}" stroke-width="1.8" ${dashAttr} marker-end="${markerId}" />
                <rect x="${labelX - badgeW / 2}" y="${labelY - 10}" width="${badgeW}" height="19" rx="5" fill="${labelBg}" stroke="${labelBorder}" stroke-width="1"/>
                <text x="${labelX}" y="${labelY + 3.5}" text-anchor="middle" font-size="11" font-weight="600" fill="${labelText}">${tText}</text>
            </g>
        `;
    });

    var nodesSvg = "";
    nodesList.forEach(function (n) {
        var x = n._x - nodeW / 2;
        var y = n._y - nodeH / 2;
        var isSelected = (n.id === selectedTreeNodeId);
        var matchSearch = nodeMatchesSearchFilter(n);
        var filterClass = (matchSearch === true) ? "tree-node-match" : (matchSearch === false ? "tree-node-dim" : "");

        var fillBg = dark ? "#111c38" : "#ffffff";
        var borderCol = dark ? "#475569" : "#94a3b8";
        var headerTextCol = dark ? "#cbd5e1" : "#475569";
        var vecTextCol = dark ? "#f8fafc" : "#0f172a";
        var dashArray = "";
        var statusTag = n.id === "S0" ? "S0 (Raiz M₀)" : n.id;

        if (n.status === "deadlock") {
            fillBg = dark ? "#450a0a" : "#fef2f2";
            borderCol = "#ef4444";
            headerTextCol = dark ? "#fca5a5" : "#b91c1c";
            statusTag = n.id + " · Deadlock";
        } else if (n.status === "duplicate" && !isGraphMode) {
            fillBg = dark ? "#1e293b" : "#f1f5f9";
            borderCol = dark ? "#64748b" : "#94a3b8";
            dashArray = 'stroke-dasharray="5,3"';
            statusTag = `${n.id} (= ${n.duplicateOf})`;
        } else if (n.hasOmega) {
            fillBg = dark ? "#3b0764" : "#faf5ff";
            borderCol = dark ? "#a855f7" : "#9333ea";
            headerTextCol = dark ? "#d8b4fe" : "#7e22ce";
            statusTag = n.id + " · Ilimitado (ω)";
        } else if (n.id === "S0") {
            fillBg = dark ? "#172554" : "#eff6ff";
            borderCol = dark ? "#3b82f6" : "#2563eb";
            headerTextCol = dark ? "#93c5fd" : "#1d4ed8";
        }

        var currentRing = "";
        if (n.isCurrentCanvas) {
            currentRing = `<rect x="${x - 4}" y="${y - 4}" width="${nodeW + 8}" height="${nodeH + 8}" rx="12" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-dasharray="4,2" />`;
        }

        var selectedStrokeWidth = isSelected ? "3" : "1.8";
        var displayStr = formatNodeDisplayLabel(n.marking);
        var maxChars = Math.floor(nodeW / 7.2);
        if (displayStr.length > maxChars) {
            displayStr = displayStr.substring(0, maxChars - 1) + "…";
        }

        nodesSvg += `
            <g class="tree-node-group ${filterClass}" data-node-id="${n.id}" onclick="selectReachabilityNode('${n.id}')" ondblclick="applyTreeStateToNet('${n.id}')" style="cursor: pointer;">
                ${currentRing}
                <rect class="tree-node-box" x="${x}" y="${y}" width="${nodeW}" height="${nodeH}" rx="9" fill="${fillBg}" stroke="${isSelected ? '#2563eb' : borderCol}" stroke-width="${selectedStrokeWidth}" ${dashArray} />
                <text x="${n._x}" y="${y + 18}" text-anchor="middle" font-size="11" font-weight="700" fill="${headerTextCol}">${statusTag}</text>
                <text x="${n._x}" y="${y + 38}" text-anchor="middle" font-size="12" font-family="monospace" font-weight="600" fill="${vecTextCol}">${displayStr}</text>
            </g>
        `;
    });

    if (resetViewport) {
        var vRect = viewport.getBoundingClientRect();
        var vw = vRect.width || 820;
        var vh = vRect.height || 400;
        var scaleX = vw / contentW;
        var scaleY = vh / contentH;
        treeSvgZoom = Math.max(0.45, Math.min(1.15, Math.min(scaleX, scaleY) * 0.92));
        treeSvgPanX = (vw - contentW * treeSvgZoom) / 2;
        treeSvgPanY = Math.max(10, (vh - contentH * treeSvgZoom) / 2);
    }

    viewport.innerHTML = `
        <svg class="reachability-svg" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="cursor: grab; user-select: none;">
            <defs>
                <marker id="treeArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="${edgeColor}" />
                </marker>
                <marker id="treeArrowBack" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="${backEdgeColor}" />
                </marker>
            </defs>
            <g class="reachability-svg-transform" transform="translate(${treeSvgPanX}, ${treeSvgPanY}) scale(${treeSvgZoom})">
                ${edgesSvg}
                ${nodesSvg}
            </g>
        </svg>
    `;

    attachTreeSvgInteractions();
}

function attachTreeSvgInteractions() {
    var svg = document.querySelector('.reachability-svg');
    if (!svg) return;

    svg.addEventListener('mousedown', function (e) {
        if (e.target.closest('.tree-node-group')) return;
        isTreeSvgPanning = true;
        treeSvgPanStartX = e.clientX - treeSvgPanX;
        treeSvgPanStartY = e.clientY - treeSvgPanY;
        svg.style.cursor = 'grabbing';
    });

    svg.addEventListener('mousemove', function (e) {
        if (!isTreeSvgPanning) return;
        treeSvgPanX = e.clientX - treeSvgPanStartX;
        treeSvgPanY = e.clientY - treeSvgPanStartY;
        updateTreeSvgTransform();
    });

    svg.addEventListener('mouseup', function () {
        isTreeSvgPanning = false;
        svg.style.cursor = 'grab';
    });

    svg.addEventListener('mouseleave', function () {
        isTreeSvgPanning = false;
        svg.style.cursor = 'grab';
    });

    svg.addEventListener('wheel', function (e) {
        e.preventDefault();
        var factor = e.deltaY < 0 ? 1.12 : 0.88;
        var rect = svg.getBoundingClientRect();
        var mx = e.clientX - rect.left;
        var my = e.clientY - rect.top;

        var newZoom = Math.max(0.2, Math.min(3.0, treeSvgZoom * factor));
        treeSvgPanX = mx - (mx - treeSvgPanX) * (newZoom / treeSvgZoom);
        treeSvgPanY = my - (my - treeSvgPanY) * (newZoom / treeSvgZoom);
        treeSvgZoom = newZoom;
        updateTreeSvgTransform();
    }, { passive: false });
}

function updateTreeSvgTransform() {
    var g = document.querySelector('.reachability-svg-transform');
    if (g) {
        g.setAttribute('transform', `translate(${treeSvgPanX}, ${treeSvgPanY}) scale(${treeSvgZoom})`);
    }
}

function zoomReachabilityTree(factor) {
    treeSvgZoom = Math.max(0.2, Math.min(3.0, treeSvgZoom * factor));
    updateTreeSvgTransform();
}

function resetReachabilityViewport() {
    renderReachabilityVisualization(true);
}

// ---------- Visualização em Tabela de Estados ----------

function renderReachabilityTable(viewport) {
    var nodes = currentTreeData.nodes;
    var placeHeaders = arrayPlaces.map(function (p) {
        return `<th>${p.name}</th>`;
    }).join('');

    var rowsHtml = nodes.map(function (n) {
        var placeCells = n.marking.map(function (pMap) {
            var val = formatPlaceTokensCompact(pMap);
            var isOm = val.indexOf(OMEGA) !== -1;
            return `<td class="${isOm ? 'cell-omega' : ''}">${val}</td>`;
        }).join('');

        var statusBadge = `<span class="table-badge badge-normal">Normal</span>`;
        if (n.id === "S0" && n.status !== "deadlock") statusBadge = `<span class="table-badge badge-root">Inicial (M₀)</span>`;
        if (n.status === "deadlock") statusBadge = `<span class="table-badge badge-deadlock">Deadlock</span>`;
        else if (n.status === "duplicate") statusBadge = `<span class="table-badge badge-dup">Duplicado (= ${n.duplicateOf})</span>`;
        else if (n.hasOmega) statusBadge = `<span class="table-badge badge-omega">Ilimitado (ω)</span>`;

        var currentTag = n.isCurrentCanvas ? ` <span class="table-badge badge-current">Atual</span>` : '';
        var applyBtn = n.hasOmega
            ? `<span class="text-muted" title="Contém ω (infinito)">—</span>`
            : `<button class="btn-tool btn-sm" onclick="event.stopPropagation(); applyTreeStateToNet('${n.id}')">Aplicar</button>`;

        return `
            <tr class="${n.id === selectedTreeNodeId ? 'row-selected' : ''}" onclick="selectReachabilityNode('${n.id}')">
                <td><strong>${n.id}</strong>${currentTag}</td>
                <td style="font-family:monospace;">${formatMarkingTinaSparse(n.marking)}</td>
                <td>${n.parentId ? `${n.parentId} <span class="text-muted">via</span> <strong>${n.viaTransition}</strong>` : '—'}</td>
                ${placeCells}
                <td>${statusBadge}</td>
                <td>${n.enabledTransitions.length > 0 ? n.enabledTransitions.join(', ') : '<em>Nenhuma</em>'}</td>
                <td>${applyBtn}</td>
            </tr>
        `;
    }).join('');

    viewport.innerHTML = `
        <div class="reach-table-wrapper">
            <table class="reach-table">
                <thead>
                    <tr>
                        <th>Nó</th>
                        <th>Notação TINA</th>
                        <th>Origem</th>
                        ${placeHeaders}
                        <th>Classificação</th>
                        <th>Transições Habilitadas</th>
                        <th>Ação</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                </tbody>
            </table>
        </div>
    `;
}

// ---------- Relatório Formal Estilo TINA (com Copiar / Baixar .TXT) ----------

function generateTinaReportText() {
    if (!currentTreeData) return "";
    var p = currentTreeData.properties;
    var lines = [];
    lines.push("========================================================================");
    lines.push(" RELATÓRIO FORMAL DE ANÁLISE (TINA / PIPE2 / SNOOPY) — REDE DE PETRI");
    lines.push("========================================================================");
    lines.push("Lugares (" + arrayPlaces.length + "):     " + arrayPlaces.map(function (pl) { return pl.name; }).join(", "));
    lines.push("Transições (" + arrayTransitions.length + "): " + arrayTransitions.map(function (tr) { return tr.name; }).join(", "));
    lines.push("Arcos (" + arrayArcs.length + "):      " + arrayArcs.length + (p.hasInhibitorArcs ? " (inclui arcos inibidores)" : " (todos normais)"));
    lines.push("");
    lines.push("1. PROPRIEDADES COMPORTAMENTAIS:");
    lines.push("   • Limitação (Boundedness) .... " + (p.isBounded ? "LIMITADA (" + p.boundK + "-limitada)" : "ILIMITADA (ω alcançado em: " + p.unboundedPlaces.join(", ") + ")"));
    lines.push("   • Segurança (1-Safe) ......... " + (p.isSafe ? "SIM (Rede Binária / 1-Segura)" : "NÃO (Máx fichas = " + p.boundK + ")"));
    lines.push("   • Ausência de Deadlock ....... " + (p.deadlockCount === 0 ? "LIVRE DE DEADLOCK" : "POSSUI " + p.deadlockCount + " DEADLOCK(S): " + p.deadlockIds.join(", ")));
    if (p.shortestDeadlockNode) {
        lines.push("   • Menor Caminho p/ Deadlock .. " + p.shortestDeadlockNode.depth + " disparo(s): M₀ -> " + p.shortestDeadlockNode.pathTransitions.join(" -> ") + " (" + p.shortestDeadlockNode.id + ")");
    }
    lines.push("   • Vivacidade (Liveness) ...... " + (p.isFullyLive ? "VIVA (Todas as transições são L4-Vivas)" : (p.deadTransitions.length > 0 ? "NÃO VIVA (Transições Mortas L0: " + p.deadTransitions.join(", ") + ")" : "QUASE-VIVA (Apenas L1)")));
    lines.push("   • Reversibilidade ............ " + (p.isReversible ? "REVERSÍVEL (Estado inicial M₀ sempre alcançável)" : "NÃO REVERSÍVEL"));
    lines.push("   • Comp. Fortemente Conexas ... " + p.sccsCount + " SCC(s) total, " + p.terminalSccsCount + " atrator(es) terminal(is)");
    lines.push("");
    lines.push("2. LIMITES SUPERIORES POR LUGAR (KARP-MILLER BOUNDS):");
    for (var i = 0; i < arrayPlaces.length; i++) {
        var plName = (arrayPlaces[i].name || ("P" + i)).padEnd(24, " ");
        lines.push("   • " + plName + " : max = " + p.maxTokensPerPlace[i]);
    }
    lines.push("");
    lines.push("3. ESPAÇO DE ESTADOS ALCANÇÁVEIS (" + currentTreeData.uniqueStates.length + " estados únicos):");
    currentTreeData.uniqueStates.forEach(function (s) {
        var tinaStr = formatMarkingTinaSparse(s.marking).padEnd(28, " ");
        var vecStr = formatMarkingVector(s.marking).padEnd(18, " ");
        var outStr = s.enabledTransitions.length > 0
            ? "-> habilita { " + s.enabledTransitions.join(", ") + " }"
            : "-> [DEADLOCK]";
        lines.push("   " + s.id.padEnd(4, " ") + " : " + tinaStr + " " + vecStr + " " + outStr);
    });
    return lines.join("\n");
}

function renderTinaFormalReport(viewport) {
    var reportText = generateTinaReportText();
    viewport.innerHTML = `
        <div class="tina-report-container">
            <div class="tina-report-actions">
                <button class="btn-tool" onclick="copyTinaReport()">📋 Copiar Relatório</button>
                <button class="btn-tool" onclick="downloadTinaReport()">💾 Baixar .TXT</button>
            </div>
            <pre class="tina-report-pre">${reportText}</pre>
        </div>
    `;
}

function copyTinaReport() {
    var text = generateTinaReportText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
            if (typeof showToast === 'function') showToast("Relatório formal copiado para a área de transferência!", "success", 2000);
        });
    }
}

function downloadTinaReport() {
    var text = generateTinaReportText();
    var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-formal-petri-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (typeof showToast === 'function') showToast("Relatório .TXT baixado!", "success", 2000);
}

// ---------- Inspetor de Nó, Aplicação de Marcação e Reprodutor de Caminho (TINA Stepper) ----------

function selectReachabilityNode(nodeId) {
    selectedTreeNodeId = nodeId;
    renderReachabilityVisualization(false);
    renderReachabilityNodeInspector();
}

function renderReachabilityNodeInspector() {
    var inspector = document.getElementById('reachabilityNodeInspector');
    if (!inspector || !currentTreeData) return;

    var node = currentTreeData.nodes.find(function (n) { return n.id === selectedTreeNodeId; });
    if (!node) {
        inspector.innerHTML = `<div class="reach-inspector-empty">Clique em qualquer estado da árvore para inspecionar sua marcação e simular o caminho.</div>`;
        return;
    }

    var traceStepsHtml = `<span class="trace-step-pill">S0 (M₀)</span>`;
    if (node.pathSteps && node.pathSteps.length > 0) {
        node.pathSteps.forEach(function (st) {
            traceStepsHtml += `<span class="trace-step-arrow">─[${st.transitionName}]→</span><span class="trace-step-pill">${st.to}</span>`;
        });
    }

    var enabledText = node.enabledTransitions.length > 0
        ? node.enabledTransitions.join(", ")
        : "Nenhuma (Estado em Deadlock)";

    var applyButtonHtml = node.hasOmega
        ? `<button class="btn-secondary" disabled title="Estados com ω representam limite infinito">Contém ω (Infinito)</button>`
        : `<button class="btn-secondary" onclick="applyTreeStateToNet('${node.id}')">⚡ Aplicar Estado</button>`;

    var tracePlayButtonHtml = (node.pathSteps && node.pathSteps.length > 0)
        ? `<button class="btn-primary" onclick="playReachabilityTraceToNode('${node.id}')" title="Reproduzir passo a passo na Rede de Petri do Canvas a sequência de disparos desde a raiz">▶ Simular Caminho na Rede (${node.pathSteps.length} passo${node.pathSteps.length === 1 ? '' : 's'})</button>`
        : `<button class="btn-primary" disabled>Na Raiz (0 passos)</button>`;

    inspector.innerHTML = `
        <div class="reach-inspector-content">
            <div class="reach-inspector-main">
                <div class="reach-inspector-title">
                    <strong>Estado Selecionado: ${node.id}</strong>
                    <span class="inspector-tag">${formatMarkingTinaSparse(node.marking)}</span>
                    <span class="inspector-tag">${formatMarkingVector(node.marking)}</span>
                    ${node.duplicateOf ? `<span class="inspector-tag">Ciclo = ${node.duplicateOf}</span>` : ''}
                    ${node.isCurrentCanvas ? `<span class="inspector-tag tag-green">Marcação Atual no Simulador</span>` : ''}
                </div>
                <div class="reach-inspector-places">
                    ${formatMarkingDetailed(node.marking)}
                </div>
                <div class="reach-inspector-meta">
                    <div class="trace-chain-row"><strong>Caminho (Trace):</strong> ${traceStepsHtml}</div>
                    <div><strong>Habilitadas neste estado:</strong> ${enabledText}</div>
                </div>
            </div>
            <div class="reach-inspector-actions" style="display:flex; gap:8px; align-items:center;">
                ${applyButtonHtml}
                ${tracePlayButtonHtml}
            </div>
        </div>
    `;
}

function applyTreeStateToNet(nodeId) {
    if (!currentTreeData) return;
    var node = currentTreeData.nodes.find(function (n) { return n.id === nodeId; });
    if (!node) return;

    if (node.hasOmega) {
        if (typeof showToast === 'function') {
            showToast("Não é possível aplicar uma marcação com ω (infinitas fichas) diretamente no canvas", "warning", 2500);
        }
        return;
    }

    if (typeof saveState === 'function') saveState();
    if (typeof resetFiringStates === 'function') resetFiringStates(false);

    for (var i = 0; i < arrayPlaces.length; i++) {
        var place = arrayPlaces[i];
        var pMap = node.marking[i] || {};
        place.tokens = {};
        for (var c of colorSet) {
            if (pMap[c.id] && pMap[c.id] > 0 && pMap[c.id] !== OMEGA) {
                place.tokens[c.id] = pMap[c.id];
            }
        }
        if (typeof syncPlace === 'function') syncPlace(place);
    }

    if (simulation && typeof netSimulationEnables === 'function') {
        netSimulationEnables();
    }

    var appliedKey = markingToKey(node.marking);
    currentTreeData.nodes.forEach(function (n) {
        n.isCurrentCanvas = (n.key === appliedKey);
    });
    selectedTreeNodeId = node.id;

    renderReachabilityVisualization(false);
    renderReachabilityNodeInspector();

    if (typeof showToast === 'function') {
        showToast(`Marcação do estado ${node.id} ${formatMarkingVector(node.marking)} aplicada à rede!`, "success", 2000);
    }
}

// Reproduz animadamente a sequência de disparos M0 -> ... -> nodeId no Canvas Principal
function playReachabilityTraceToNode(nodeId) {
    if (!currentTreeData) return;
    var targetNode = currentTreeData.nodes.find(function (n) { return n.id === nodeId; });
    var rootNode = currentTreeData.nodes[0];
    if (!targetNode || !rootNode || !targetNode.pathSteps || targetNode.pathSteps.length === 0) return;

    if (reachabilityTraceTimer) {
        clearInterval(reachabilityTraceTimer);
        reachabilityTraceTimer = null;
    }

    // 1. Fechar modal para o usuário assistir à simulação na rede
    closeReachabilityModal();

    // 2. Aplicar marcação raiz (M0) e garantir modo Simulação ativo
    if (typeof stopAutoPlay === 'function') stopAutoPlay();
    if (!simulation && typeof buttonNetSimulation === 'function') {
        buttonNetSimulation();
    }
    applyTreeStateToNet(rootNode.id);

    var steps = targetNode.pathSteps.slice();
    var stepIdx = 0;

    if (typeof showToast === 'function') {
        showToast(`▶ Reproduzindo caminho até ${targetNode.id} (${steps.length} disparo(s))...`, "info", 2200);
    }

    reachabilityTraceTimer = setInterval(function () {
        if (stepIdx >= steps.length) {
            clearInterval(reachabilityTraceTimer);
            reachabilityTraceTimer = null;
            if (typeof showToast === 'function') {
                showToast(`✅ Sequência concluída no estado ${targetNode.id}!`, "success", 2500);
            }
            return;
        }

        var step = steps[stepIdx];
        var tr = arrayTransitions.find(function (t) { return t.id === step.transitionId; });
        if (tr && typeof netSimulationEnables === 'function') {
            netSimulationEnables();
            if (tr.isEnable && typeof fireImmediateTransition === 'function') {
                fireImmediateTransition(tr);
            }
        }
        stepIdx++;
    }, 800);
}

function exportReachabilitySVG() {
    var svgEl = document.querySelector('.reachability-svg');
    if (!svgEl) {
        if (typeof showToast === 'function') showToast("Mude para o modo Árvore ou Grafo para exportar o SVG", "warning", 2000);
        return;
    }

    var clone = svgEl.cloneNode(true);
    var dark = (typeof isDarkMode !== 'undefined' && isDarkMode);
    clone.style.backgroundColor = dark ? "#090e1f" : "#f8fafc";

    var serializer = new XMLSerializer();
    var svgString = '<?xml version="1.0" standalone="no"?>\r\n' + serializer.serializeToString(clone);
    var blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    var url = URL.createObjectURL(blob);

    var a = document.createElement('a');
    a.href = url;
    a.download = `arvore-cobertura-${Date.now()}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    if (typeof showToast === 'function') showToast("Árvore exportada em SVG!", "success", 2000);
}
