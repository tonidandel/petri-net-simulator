function deletePlaceItem(place) {
    if (!place) return;
    if (place.connections.length > 0) {
        for (var j = place.connections.length - 1; j >= 0; j--) {
            var connectionPlace = place.connections[j];
            var arcIdPlace = `${connectionPlace.substring(connectionPlace.indexOf(' ') + 1)}`;
            
            // Remove from transitions
            for (var t = 0; t < arrayTransitions.length; t++) {
                var transition = arrayTransitions[t];
                for (var c = transition.connections.length - 1; c >= 0; c--) {
                    var connectionTransition = transition.connections[c];
                    var arcIdTransition = `${connectionTransition.substring(connectionTransition.indexOf(' ') + 1)}`;
                    if (arcIdTransition == arcIdPlace) {
                        transition.connections.splice(c, 1);
                    }
                }
            }
            // Remove from arcs array
            for (var a = arrayArcs.length - 1; a >= 0; a--) {
                if (arrayArcs[a].id == arcIdPlace) {
                    arrayArcs.splice(a, 1);
                }
            }
        }
    }
    var idx = arrayPlaces.indexOf(place);
    if (idx !== -1) arrayPlaces.splice(idx, 1);
}

function deleteTransitionItem(transition) {
    if (!transition) return;
    if (transition.connections.length > 0) {
        for (var j = transition.connections.length - 1; j >= 0; j--) {
            var connectionTransition = transition.connections[j];
            var arcIdTransition = `${connectionTransition.substring(connectionTransition.indexOf(' ') + 1)}`;
            
            // Remove from places
            for (var p = 0; p < arrayPlaces.length; p++) {
                var place = arrayPlaces[p];
                for (var c = place.connections.length - 1; c >= 0; c--) {
                    var connectionPlace = place.connections[c];
                    var arcIdPlace = `${connectionPlace.substring(connectionPlace.indexOf(' ') + 1)}`;
                    if (arcIdPlace == arcIdTransition) {
                        place.connections.splice(c, 1);
                    }
                }
            }
            // Remove from arcs array
            for (var a = arrayArcs.length - 1; a >= 0; a--) {
                if (arrayArcs[a].id == arcIdTransition) {
                    arrayArcs.splice(a, 1);
                }
            }
        }
    }
    var idx = arrayTransitions.indexOf(transition);
    if (idx !== -1) arrayTransitions.splice(idx, 1);
}

function deleteSelectedElement() {
    if (!selectedElement || !selectedElement.item) return;
    saveState();
    dragStarted = false;
    var item = selectedElement.item;

    if (selectedElement.type === 'place') {
        deletePlaceItem(item);
        if (typeof showToast === 'function') showToast(`Lugar ${item.name} excluído`, "info", 1500);
    } else if (selectedElement.type === 'transition') {
        deleteTransitionItem(item);
        if (typeof showToast === 'function') showToast(`Transição ${item.name} excluída`, "info", 1500);
    } else if (selectedElement.type === 'arc') {
        var idx = arrayArcs.indexOf(item);
        if (idx !== -1) {
            deleteArc(item, idx);
            if (typeof showToast === 'function') showToast(`Arco excluído`, "info", 1500);
        }
    }
    selectedElement = null;
    if (typeof updateSelectionStatus === 'function') updateSelectionStatus();
}

function deleteElements(mouseX, mouseY) { 
    // Delete Place
    for (var i = arrayPlaces.length - 1; i >= 0; i--) {
        var place = arrayPlaces[i];
        var isInsidePlace = insidePlace(mouseX, mouseY, place.posX, place.posY);
        if (isInsidePlace) {
            saveState();
            dragStarted = false;
            deletePlaceItem(place);
            selectedElement = null;
            if (typeof updateSelectionStatus === 'function') updateSelectionStatus();
            if (typeof showToast === 'function') showToast(`Lugar ${place.name} excluído`, "info", 1500);
            buttonPress = 0;
            return true; // Only delete one element per click
        }
    }
    
    // Delete Transition
    for (var i = arrayTransitions.length - 1; i >= 0; i--) {
        var transition = arrayTransitions[i];
        var isInsideTransition = insideTransition(mouseX, mouseY, transition.posX, transition.posY);
        if (isInsideTransition) {
            saveState();
            dragStarted = false;
            deleteTransitionItem(transition);
            selectedElement = null;
            if (typeof updateSelectionStatus === 'function') updateSelectionStatus();
            if (typeof showToast === 'function') showToast(`Transição ${transition.name} excluída`, "info", 1500);
            buttonPress = 0;
            return true; // Only delete one element per click
        }
    }

    // Delete Arc directly
    for (var i = arrayArcs.length - 1; i >= 0; i--) {
        var arc = arrayArcs[i];
        
        var isInsideWholeArc = insideArcLine(mouseX, mouseY, arc) || insideTriangle(arc, mouseX, mouseY);
        
        var nIntermediatePoints = arc.intermediatePoints.length;
        if (nIntermediatePoints > 0 && !isInsideWholeArc) {
            for (var j = 0; j < nIntermediatePoints; j++) {
                if (insideArc(mouseX, mouseY, arc.intermediatePoints[j][0], arc.intermediatePoints[j][1])) {
                    isInsideWholeArc = true;
                    break;
                }
            }
        }
        
        if (isInsideWholeArc) {
            saveState();
            dragStarted = false;
            deleteArc(arc, i);
            selectedElement = null;
            if (typeof updateSelectionStatus === 'function') updateSelectionStatus();
            if (typeof showToast === 'function') showToast(`Arco excluído`, "info", 1500);
            return true; // Only delete one element per click
        }
    }
    return false;
}

function deleteArc(arc, index) {
    for (var place of arrayPlaces) {
        if (place.id == arc.start || place.id == arc.end) {
            for (var c = place.connections.length - 1; c >= 0; c--) {
                var connectionPlace = place.connections[c];
                var arcIdPlace = `${connectionPlace.substring(connectionPlace.indexOf(' ') + 1)}`;
                if (arcIdPlace == arc.id) {
                    place.connections.splice(c, 1);
                }
            }
        }
    }

    for (var transition of arrayTransitions) {
        if (transition.id == arc.start || transition.id == arc.end) {
            for (var c = transition.connections.length - 1; c >= 0; c--) {
                var connectionTransition = transition.connections[c];
                var arcIdTransition = `${connectionTransition.substring(connectionTransition.indexOf(' ') + 1)}`;
                if (arcIdTransition == arc.id) {
                    transition.connections.splice(c, 1);
                }
            }
        }
    }
    arrayArcs.splice(index, 1);
    buttonPress = 0;
}

function deleteNet() { 
    saveState();
    dragStarted = false;
    if (typeof stopAutoPlay === 'function') stopAutoPlay();
    simulation = false;
    localStorage.removeItem('data');
    cleanVariables();
    arrayPlaces = [];
    arrayTransitions = [];
    arrayArcs = [];
    if (typeof tokenAnimations !== 'undefined') tokenAnimations = [];
    selectedElement = null;
    buttonPress = 0;
    nPlaces = 0;
    nTransitions = 0;
    nArcs = 0;
    drawArc = false;
    if (typeof updateSelectionStatus === 'function') updateSelectionStatus();
    if (typeof showToast === 'function') showToast("Rede limpa com sucesso", "info", 1500);
}

document.getElementById('buttonDeleteNet').addEventListener('click', function() {
    var confirmation = confirm("Deseja realmente limpar toda a Rede de Petri?");
    if (confirmation) {
        deleteNet();
    } else {
        buttonPress = 0;      
    }
});

function cleanVariables () { 
    if (start != null && end == null) {
        if (typeElement == 'place') {
            for (var place of arrayPlaces) {
                if (place.id == start) {
                    place.connections.pop();
                }
            }      
        }
        else if (typeElement == 'transition') {
            for (var transition of arrayTransitions) {
                if (transition.id == start) {
                    transition.connections.pop();
                }
            }
        }
    }
    
    startingPositionArc = [];
    endPositionArc = [];
    intermediatePoints = [];
    start = null;
    end = null;
    drawArc = false;
    typeElement = null;
}
