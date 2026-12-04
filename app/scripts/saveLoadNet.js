function saveVariables() {
    var savedPlaces = JSON.parse(JSON.stringify(arrayPlaces));
    var savedTransitions = JSON.parse(JSON.stringify(arrayTransitions));
    var savedArcs = JSON.parse(JSON.stringify(arrayArcs));

    for (var transition of savedTransitions) {
        if (transition.isFiring) {
            for (var connection of transition.connections) {
                var point = connection.substring(0, connection.indexOf(' '));
                if (point == "Finish") {
                    var arcId = `${connection.substring(connection.indexOf(' ') + 1)}`;
                    for (var arc of savedArcs) {
                        if (arc.id == arcId) {
                            var placeStart = arc.startingPositionArc[0][2];
                            for (var place of savedPlaces) {
                                if (place.id == placeStart && arc.type == "normal") {
                                    produceTokens(place, arc);
                                }
                            }
                        }
                    }
                }
            }
        }
        transition.isFiring = false;
        transition.isEnable = false;
        delete transition.fireStartTime;
        delete transition.fireDurationMs;
        delete transition.remainingTime;
    }

    variables = {
        places: savedPlaces,
        transitions: savedTransitions,
        arcs: savedArcs,
        nPlaces: nPlaces,
        nTransitions: nTransitions,
        nArcs: nArcs,   
        colors: JSON.parse(JSON.stringify(colorSet)),
        activeColorId: activeColorId
    };
    return variables;
}

function loadVariables(data) {
    if (typeof stopAutoPlay === 'function') stopAutoPlay();
    cleanVariables();
    arrayPlaces = data.places || [];
    arrayTransitions = data.transitions || [];
    arrayArcs = data.arcs || [];
    nPlaces = Math.max(data.nPlaces || 0, arrayPlaces.length);
    nTransitions = Math.max(data.nTransitions || 0, arrayTransitions.length);
    nArcs = Math.max(data.nArcs || 0, arrayArcs.length);
    colorSet = (data.colors && data.colors.length > 0) ? data.colors : [{ id: DEFAULT_COLOR_ID, name: "preto", hex: "#000000" }];
    activeColorId = data.activeColorId || colorSet[0].id;

    for (var place of arrayPlaces) {
        if (place.initialTokens === undefined) {
            place.initialTokens = place.nTokens;
        }
    }
    normalizeNet();
    renderColorPanel();
    if (typeof resetFiringStates === 'function') {
        resetFiringStates(false);
    }
    if (typeof tokenAnimations !== 'undefined') {
        tokenAnimations = [];
    }
    selectedElement = null;
    if (typeof updateSelectionStatus === 'function') {
        updateSelectionStatus();
    }
}

function saveJSON() {   
    variables = saveVariables();
    const dataStr = JSON.stringify(variables, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rede-petri-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (typeof showToast === 'function') showToast("Rede salva em arquivo JSON!", "success", 2000);
}

function loadJSON(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);       
            saveState();
            loadVariables(data);
            if (typeof centerView === 'function') centerView();
            if (typeof showToast === 'function') showToast("Rede carregada com sucesso!", "success", 2000);
        } catch (err) {
            console.error("Erro ao carregar JSON:", err);
            if (typeof showToast === 'function') showToast("Erro: formato JSON inválido!", "error", 3000);
        }
        event.target.value = ''; // Permite recarregar o mesmo arquivo
    };
    reader.readAsText(file);
}

document.getElementById("buttonSaveNet").addEventListener("click", saveJSON);
document.getElementById("buttonLoadNet").addEventListener("click", () => {document.getElementById("fileInput").click();});
document.getElementById("fileInput").addEventListener("change", loadJSON);

//Salvar e carregar no localStorage f5 da página

window.addEventListener('beforeunload', () => {
    variables = JSON.stringify(saveVariables());
    localStorage.setItem('data', variables);
});

window.addEventListener('load', () => {    
    data = JSON.parse(localStorage.getItem('data'));   
    if (data) {
        loadVariables(data);
    }   
});