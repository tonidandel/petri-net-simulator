var currentText = null;
var editBox = document.getElementById('editBox');

// Remove cores com quantidade zero de um multiconjunto
function cleanSpec(spec) {
    var out = {};
    for (var k in spec) if (spec[k] > 0) out[k] = spec[k];
    return out;
}

editBox.addEventListener('blur', () => {
    if (currentText) {
        var changed = false;
        var val = editBox.value;
        var isNotEmpty = val.trim() !== "";
        var parsedSpec = null;
        if (currentText.type == "placeToken" || currentText.type == "arcWeight") {
            parsedSpec = isNotEmpty ? parseColorSpec(val) : null;
            if (parsedSpec && currentText.type == "arcWeight" && sumMap(parsedSpec) < 1) parsedSpec = null;
        }
        if (currentText.type == "placeToken" && parsedSpec) {
            if (JSON.stringify(arrayPlaces[currentText.index].tokens) !== JSON.stringify(cleanSpec(parsedSpec))) changed = true;
        }
        else if (currentText.type == "placeDescription" && isNotEmpty) {
            if (arrayPlaces[currentText.index].name !== val) changed = true;
        }
        else if (currentText.type == "transitionDescription" && isNotEmpty) {
            if (arrayTransitions[currentText.index].name !== val) changed = true;
        }
        else if (currentText.type == "transitionTime" && isNotEmpty && !isNaN(Number(val)) && Number(val) >= 0) {
            if (arrayTransitions[currentText.index].time !== Number(val)) changed = true;
        }
        else if (currentText.type == "arcWeight" && parsedSpec) {
            if (JSON.stringify(arrayArcs[currentText.index].weights) !== JSON.stringify(cleanSpec(parsedSpec))) changed = true;
        }

        if (changed) {
            saveState();
            dragStarted = false;
        }

        if (currentText.type == "placeToken" && parsedSpec) {
            var pl = arrayPlaces[currentText.index];
            pl.tokens = cleanSpec(parsedSpec);
            pl.initialColors = cleanSpec(parsedSpec);
            syncPlace(pl);
        }
        else if (currentText.type == "placeDescription" && isNotEmpty) {
            arrayPlaces[currentText.index].name = val;
        }
        else if (currentText.type == "transitionDescription" && isNotEmpty) {
            arrayTransitions[currentText.index].name = val;
        }
        else if (currentText.type == "transitionTime" && isNotEmpty && !isNaN(Number(val)) && Number(val) >= 0) {
            arrayTransitions[currentText.index].time = Number(val);
        }
        else if (currentText.type == "arcWeight" && parsedSpec) {
            var ar = arrayArcs[currentText.index];
            ar.weights = cleanSpec(parsedSpec);
            syncArc(ar);
        }
        
        currentText = null;
        editBox.style.display = 'none';
    }
});

editBox.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        editBox.blur();
    }
});

canvas.addEventListener('dblclick', (e) => {
    var rect = canvas.getBoundingClientRect();
    var screenX = e.clientX - rect.left;
    var screenY = e.clientY - rect.top;
    var world = (typeof toWorldCoords === 'function') ? toWorldCoords(screenX, screenY) : { x: screenX, y: screenY };
    var mouseX = world.x;
    var mouseY = world.y;
    
    if (!simulation) {
        // Verifica se clicou em um Lugar
        for (var place of arrayPlaces) {
            var isInsidePlace = insidePlace(mouseX, mouseY, place.posX, place.posY);
            var insideNameElementAux = insideNameElement(place.name, place.namePositionX, place.namePositionY, mouseX, mouseY);
            if (isInsidePlace || insideNameElementAux[0]) {
                if (typeof openPropertyModal === 'function') {
                    openPropertyModal('place', place);
                    return;
                }
            }
        }
        
        // Verifica se clicou em uma Transição
        for (var transition of arrayTransitions) {
            var isInsideTransition = insideTransition(mouseX, mouseY, transition.posX, transition.posY);
            var insideNameElementAux = insideNameElement(transition.name, transition.namePositionX, transition.namePositionY, mouseX, mouseY);
            var timeVal = `${transition.time || 0}s`;
            var timeX = transition.timePos ? transition.timePos.x : (transition.posX + transitionWidth / 2 - 10);
            var timeY = transition.timePos ? transition.timePos.y : (transition.posY + transitionHeigth + 18);
            var insideTimeElementAux = insideNameElement(timeVal, timeX, timeY, mouseX, mouseY);
            if (isInsideTransition || insideNameElementAux[0] || insideTimeElementAux[0]) {
                if (typeof openPropertyModal === 'function') {
                    openPropertyModal('transition', transition);
                    return;
                }
            }
        }
        
        // Verifica se clicou em um Arco
        for (var arc of arrayArcs) {
            var isInsideWeight = insideNameElement(arcLabel(arc), arc.weightPos.x, arc.weightPos.y, mouseX, mouseY)[0];
            var isInsideTriangleArc = insideTriangle(arc, mouseX, mouseY);
            var isInsideLine = insideArcLine(mouseX, mouseY, arc);
            if (isInsideWeight || isInsideTriangleArc || isInsideLine) {
                if (typeof openPropertyModal === 'function') {
                    openPropertyModal('arc', arc);
                    return;
                }
            }
        }
    }
});

   

    
    