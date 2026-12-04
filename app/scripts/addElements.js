function addPlace(mouseX, mouseY) {
    saveState();
    dragStarted = false;
    var objPlace = {
        id: `place ${nPlaces + 1}`,
        name: `P${nPlaces + 1}`,
        namePositionX: mouseX - 20,
        namePositionY: mouseY - 35,
        posX: mouseX,
        posY: mouseY,
        connections: [],
        nTokens: 0,
        initialTokens: 0,
        tokens: {},
        initialColors: {}
    };
    arrayPlaces.push(objPlace);
    nPlaces += 1;
}

function addTransition(mouseX, mouseY) {
    saveState();
    dragStarted = false;
    var objTransition = {
        id: `transition ${nTransitions + 1}`,
        name: `T${nTransitions + 1}`,
        namePositionX: mouseX - 20,
        namePositionY: mouseY - 35,
        posX: mouseX - transitionWidth / 2,
        posY: mouseY - transitionHeigth / 2,
        time: 0,
        connections: [],
        isEnable: false
    };
    arrayTransitions.push(objTransition);
    nTransitions += 1;
}

function addArc(mouseX, mouseY) {
    var clickedPlace = null;
    var clickedTransition = null;

    for (var place of arrayPlaces) {
        if (insidePlace(mouseX, mouseY, place.posX, place.posY)) {
            clickedPlace = place;
            break;
        }
    }

    if (!clickedPlace) {
        for (var transition of arrayTransitions) {
            if (insideTransition(mouseX, mouseY, transition.posX, transition.posY)) {
                clickedTransition = transition;
                break;
            }
        }
    }

    if (clickedPlace) {
        var posEdge = adjustedPositionArcPlace(mouseX, mouseY, clickedPlace.posX, clickedPlace.posY);
        posEdge.push(clickedPlace.id);
        if (startingPositionArc.length == 0) {
            startingPositionArc.push(posEdge);
            clickedPlace.connections.push(`Start Arc ${nArcs + 1}`);
            start = clickedPlace.id;
            typeElement = "place";
            drawArc = true;
        }
        else if (typeElement == "transition" && arcType == "normal") {
            endPositionArc.push(posEdge);
            clickedPlace.connections.push(`Finish Arc ${nArcs + 1}`);
            end = clickedPlace.id;
            typeElement = null;
        }
        else if (typeElement == "place") {
            if (typeof showToast === 'function') showToast("Arcos devem conectar Lugar → Transição (não Lugar → Lugar)", "warning", 2000);
            return;
        }
        else if (arcType == "inhibitor") {
            if (typeof showToast === 'function') showToast("Arco Inibidor só pode ir de Lugar para Transição", "warning", 2000);
            return;
        }
    }
    else if (clickedTransition) {
        var mouseXY = [mouseX, mouseY, clickedTransition.id];
        if (startingPositionArc.length == 0 && arcType == "normal") {
            startingPositionArc.push(mouseXY);
            clickedTransition.connections.push(`Start Arc ${nArcs + 1}`);
            start = clickedTransition.id;
            typeElement = "transition";
            drawArc = true;
        }
        else if (startingPositionArc.length == 0 && arcType == "inhibitor") {
            if (typeof showToast === 'function') showToast("Arco Inibidor deve iniciar em um Lugar (Lugar → Transição)", "warning", 2000);
            return;
        }
        else if (typeElement == "place") {
            endPositionArc.push(mouseXY);
            clickedTransition.connections.push(`Finish Arc ${nArcs + 1}`);
            end = clickedTransition.id;
            typeElement = null;
        }
        else if (typeElement == "transition") {
            if (typeof showToast === 'function') showToast("Arcos devem conectar Transição → Lugar (não Transição → Transição)", "warning", 2000);
            return;
        }
    }
    else if (startingPositionArc.length > 0 && endPositionArc.length == 0) {
        intermediatePoints.push([mouseX, mouseY]);
    }

    if (startingPositionArc.length > 0 && endPositionArc.length > 0) {
        saveState();
        dragStarted = false;
        var objArc = {
            id: `Arc ${nArcs + 1}`,
            name: `A${nArcs + 1}`,
            type: arcType,
            startingPositionArc: startingPositionArc,
            endPositionArc: endPositionArc,
            start: start,
            end: end,
            intermediatePoints: intermediatePoints,
            isEnable: false,
            weight: 1,
            weights: { [activeColorId]: 1 },
            weightPos: {x: null, y: null}
        };
        arrayArcs.push(objArc);
        nArcs += 1;
        
        var newArc = arrayArcs[arrayArcs.length - 1];
        var sPlace = arrayPlaces.find(function(p) { return p.id === newArc.start; });
        var sTrans = arrayTransitions.find(function(t) { return t.id === newArc.start; });
        if (sPlace) adjustedPositionArc("Start " + newArc.id, 0, 0, sPlace.posX, sPlace.posY, "place");
        if (sTrans) adjustedPositionArc("Start " + newArc.id, 0, 0, sTrans.posX, sTrans.posY, "transition");

        var ePlace = arrayPlaces.find(function(p) { return p.id === newArc.end; });
        var eTrans = arrayTransitions.find(function(t) { return t.id === newArc.end; });
        if (ePlace) adjustedPositionArc("Finish " + newArc.id, 0, 0, ePlace.posX, ePlace.posY, "place");
        if (eTrans) adjustedPositionArc("Finish " + newArc.id, 0, 0, eTrans.posX, eTrans.posY, "transition");

        startingPositionArc = [];
        endPositionArc = [];
        intermediatePoints = [];
        start = null;
        end = null;
        drawArc = (buttonPress == 3 || buttonPress == 4);
    }
}
