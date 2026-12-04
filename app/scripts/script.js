var isSpacePressed = false;

function loop() {
    window.requestAnimationFrame(loop, canvas);
    render();
    buttonColors();
    if (simulation) {
        netSimulationEnables();
        netSimulationTimedProcess();
    }
}

// Suporte a Pan com Mouse / Barra de Espaço
canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const screenX = event.clientX - rect.left;
    const screenY = event.clientY - rect.top;

    // Pan com botão do meio (1) ou espaço + botão esquerdo (0)
    if (event.button === 1 || (event.button === 0 && isSpacePressed)) {
        isPanning = true;
        panStartX = screenX - panX;
        panStartY = screenY - panY;
        canvas.style.cursor = 'grabbing';
        event.preventDefault();
        return;
    }

    // Coordenadas convertidas para o plano do mundo (compensando zoom e pan)
    const world = (typeof toWorldCoords === 'function') ? toWorldCoords(screenX, screenY) : { x: screenX, y: screenY };
    var mouseX = world.x;
    var mouseY = world.y;

    if (!simulation) {
        if (buttonPress == 1) {
            if (typeof snapCoord === 'function') {
                mouseX = snapCoord(mouseX);
                mouseY = snapCoord(mouseY);
            }
            addPlace(mouseX, mouseY);
            if (typeof showToast === 'function') showToast("Lugar criado", "success", 1000);
            return;
        }

        if (buttonPress == 2) {
            if (typeof snapCoord === 'function') {
                mouseX = snapCoord(mouseX);
                mouseY = snapCoord(mouseY);
            }
            addTransition(mouseX, mouseY);
            if (typeof showToast === 'function') showToast("Transição criada", "success", 1000);
            return;
        }

        if (buttonPress == 3 || buttonPress == 4) {
            addArc(mouseX, mouseY);
            return;
        }   
        
        if (buttonPress == 5) {
            deleteElements(mouseX, mouseY);
            return;
        }

        if (event.button == 0) {
            isPress = true;
            initialDragState = serializeState();
            dragStarted = true;
        }

        // Modo Seleção (Ponteiro)
        var hitAny = false;

        for (var place of arrayPlaces) {
            isInsidePlace = insidePlace(mouseX, mouseY, place.posX, place.posY);
            insideNameElementAux = insideNameElement(place.name, place.namePositionX, place.namePositionY, mouseX, mouseY);      
            isInsideNameElement = insideNameElementAux[0];
            sizeFontWidth = insideNameElementAux[1];
            if (isInsidePlace) {
                idPlace = place.id;
                selectedElement = { type: 'place', item: place };
                hitAny = true;
            }
            else if (isInsideNameElement) {
                namePlace = place.id;
                selectedElement = { type: 'place', item: place };
                hitAny = true;
            }
        }
        
        for (var transition of arrayTransitions) {
            isInsideTransition = insideTransition(mouseX, mouseY, transition.posX, transition.posY);
            insideNameElementAux = insideNameElement(transition.name, transition.namePositionX, transition.namePositionY, mouseX, mouseY);
            isInsideNameElement = insideNameElementAux[0];
            sizeFontWidth = insideNameElementAux[1];
            if (isInsideTransition) {
                idTransition = transition.id;
                selectedElement = { type: 'transition', item: transition };
                hitAny = true;
            }
            else if (isInsideNameElement) {
                nameTransition = transition.id;
                selectedElement = { type: 'transition', item: transition };
                hitAny = true;
            }
        }
        
        for (var arc of arrayArcs) {
            var isInsideWeight = insideNameElement(arcLabel(arc), arc.weightPos.x, arc.weightPos.y, mouseX, mouseY)[0];
            var isInsideTriangleArc = insideTriangle(arc, mouseX, mouseY);
            var isInsideLine = insideArcLine(mouseX, mouseY, arc);

            if (isInsideWeight || isInsideTriangleArc || isInsideLine) {
                selectedElement = { type: 'arc', item: arc };
                hitAny = true;
            }

            nIntermediatePoints = arc.intermediatePoints.length;
            for (var i = 0; i < nIntermediatePoints; i++) {
                isInsidePointArc = insideArc(mouseX, mouseY, arc.intermediatePoints[i][0], arc.intermediatePoints[i][1]);
                if (isInsidePointArc) {
                    idArc = arc.id;
                    pointArc = i;
                    selectedElement = { type: 'arc', item: arc };
                    hitAny = true;
                } 
            }
        }

        // Se clicou no vazio no modo ponteiro, desseleciona
        if (!hitAny && buttonPress === 0 && !drawArc) {
            selectedElement = null;
        }

        updateSelectionStatus();
    }
    else if (simulation) {
        netSimulationMove(mouseX, mouseY);
    }
});

canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const screenX = event.clientX - rect.left;
    const screenY = event.clientY - rect.top;

    if (isPanning) {
        panX = screenX - panStartX;
        panY = screenY - panStartY;
        canvas.style.cursor = 'grabbing';
        return;
    }

    const world = (typeof toWorldCoords === 'function') ? toWorldCoords(screenX, screenY) : { x: screenX, y: screenY };
    var mouseX = world.x;
    var mouseY = world.y;

    mouseMoveX = mouseX;
    mouseMoveY = mouseY;

    updateCoordsDisplay(Math.round(mouseX), Math.round(mouseY));

    if (!simulation) {
        if (drawArc == true && startingPositionArc.length > 0 && endPositionArc.length == 0) {
            startX = startingPositionArc[0][0];
            startY = startingPositionArc[0][1];
            finalX = mouseX;
            finalY = mouseY;
        }
        else {
            startX = null;
            startY = null;
            finalX = null;
            finalY = null;
        }

        for (var place of arrayPlaces) {
            if (isPress && idPlace == place.id) {
                place.namePositionX += (mouseX - place.posX);
                place.namePositionY += (mouseY - place.posY);
                place.posX = mouseX;
                place.posY = mouseY;
            }
            else if (isPress && namePlace == place.id) {
                place.namePositionX = mouseX - sizeFontWidth / 2;
                place.namePositionY = mouseY + sizeFontName / 2;
            }
            for (var arc of place.connections) {
                adjustedPositionArc(arc, mouseX, mouseY, place.posX, place.posY, "place");
            }
        }

        for (var transition of arrayTransitions) {
            if (isPress && idTransition == transition.id) {
                var newPosX = mouseX - transitionWidth / 2;
                var newPosY = mouseY - transitionHeigth / 2;
                transition.namePositionX += (newPosX - transition.posX);
                transition.namePositionY += (newPosY - transition.posY);
                transition.posX = newPosX;
                transition.posY = newPosY;
            }
            else if (isPress && nameTransition == transition.id) {
                transition.namePositionX = mouseX - sizeFontWidth / 2;
                transition.namePositionY = mouseY + sizeFontName / 2;
            }
            for (var arc of transition.connections) {
                adjustedPositionArc(arc, mouseX, mouseY, transition.posX, transition.posY, "transition");
            }
        }
            
        for (var arc of arrayArcs) {
            nIntermediatePoints = arc.intermediatePoints.length;
            for (var i = 0; i < nIntermediatePoints; i++) {
                if (isPress && idArc == arc.id && pointArc == i) {
                    arc.intermediatePoints[i][0] = mouseX;
                    arc.intermediatePoints[i][1] = mouseY;
                }
            }  
        }
        
        buttonPress == 1 ? isMovingPlace = true : isMovingPlace = false;
        buttonPress == 2 ? isMovingTransition = true : isMovingTransition = false;
    }

    if (isSpacePressed) {
        canvas.style.cursor = 'grab';
    } else {
        cursorStyle(mouseMoveX, mouseMoveY);
    }
});

canvas.addEventListener('mouseup', (event) => {
    if (isPanning) {
        isPanning = false;
        canvas.style.cursor = isSpacePressed ? 'grab' : 'default';
        return;
    }

    if (event.button == 0) {
        isPress = false;

        // Se estava movendo elemento e snap está ativo, ajusta a posição final à grade
        if (snapToGrid) {
            if (idPlace) {
                var pl = arrayPlaces.find(p => p.id === idPlace);
                if (pl) {
                    var snappedX = snapCoord(pl.posX);
                    var snappedY = snapCoord(pl.posY);
                    pl.namePositionX += (snappedX - pl.posX);
                    pl.namePositionY += (snappedY - pl.posY);
                    pl.posX = snappedX;
                    pl.posY = snappedY;
                    for (var arc of pl.connections) adjustedPositionArc(arc, pl.posX, pl.posY, pl.posX, pl.posY, "place");
                }
            }
            if (idTransition) {
                var tr = arrayTransitions.find(t => t.id === idTransition);
                if (tr) {
                    var snappedX = snapCoord(tr.posX);
                    var snappedY = snapCoord(tr.posY);
                    tr.namePositionX += (snappedX - tr.posX);
                    tr.namePositionY += (snappedY - tr.posY);
                    tr.posX = snappedX;
                    tr.posY = snappedY;
                    for (var arc of tr.connections) adjustedPositionArc(arc, tr.posX, tr.posY, tr.posX, tr.posY, "transition");
                }
            }
        }

        idPlace = null;
        namePlace = null;
        idTransition = null;
        nameTransition = null;
        idArc = null;
        pointArc = null;

        if (dragStarted && initialDragState) {
            var currentStateStr = JSON.stringify(serializeState());
            var initialStateStr = JSON.stringify(initialDragState);
            if (currentStateStr !== initialStateStr) {
                undoStack.push(initialDragState);
                if (undoStack.length > maxUndoStates) {
                    undoStack.shift();
                }
                redoStack = [];
                updateUndoRedoButtons();
            }
        }
        dragStarted = false;
        initialDragState = null;
    }
});

// Suporte a Zoom com Scroll do Mouse
canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const screenX = event.clientX - rect.left;
    const screenY = event.clientY - rect.top;
    const factor = event.deltaY < 0 ? 1.15 : 0.85;
    if (typeof setZoomLevel === 'function') {
        setZoomLevel(zoom * factor, screenX, screenY);
    }
}, { passive: false });

// Atalhos de Teclado Globais
window.addEventListener('keydown', (event) => {
    if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'SELECT')) {
        if (event.key === 'Escape') {
            document.activeElement.blur();
            if (typeof closePropertyModal === 'function') closePropertyModal();
        }
        return;
    }

    // Barra de Espaço para Pan
    if (event.code === 'Space' && !isSpacePressed) {
        isSpacePressed = true;
        canvas.style.cursor = 'grab';
        event.preventDefault();
        return;
    }

    // Ctrl + Z (Desfazer)
    if (event.ctrlKey && !event.shiftKey && (event.key.toLowerCase() === 'z' || event.code === 'KeyZ')) {
        event.preventDefault();
        undoAction();
        return;
    }

    // Ctrl + Y ou Ctrl + Shift + Z (Refazer)
    if ((event.ctrlKey && (event.key.toLowerCase() === 'y' || event.code === 'KeyY')) ||
        (event.ctrlKey && event.shiftKey && (event.key.toLowerCase() === 'z' || event.code === 'KeyZ'))) {
        event.preventDefault();
        redoAction();
        return;
    }

    // Ctrl + S (Salvar JSON)
    if (event.ctrlKey && (event.key.toLowerCase() === 's' || event.code === 'KeyS')) {
        event.preventDefault();
        if (typeof saveJSON === 'function') saveJSON();
        return;
    }

    // Exclusão rápida (Delete ou Backspace)
    if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        if (typeof deleteSelectedElement === 'function') {
            deleteSelectedElement();
            updateSelectionStatus();
        }
        return;
    }

    // Tecla Escape (Volta ao ponteiro / cancela criação de arco / desseleciona)
    if (event.key === 'Escape') {
        if (typeof closePropertyModal === 'function') closePropertyModal();
        if (typeof closeReachabilityModal === 'function') closeReachabilityModal();
        buttonPointer();
        selectedElement = null;
        updateSelectionStatus();
        return;
    }

    // Atalhos de Ferramentas
    var key = event.key.toLowerCase();
    if (key === 'v') {
        buttonPointer();
    } else if (key === 'p') {
        buttonAddPlace();
    } else if (key === 't') {
        buttonAddTransition();
    } else if (key === 'a') {
        buttonAddArc();
    } else if (key === 'i') {
        buttonAddInhArc();
    } else if (key === 's') {
        buttonNetSimulation();
    } else if (key === 'r') {
        buttonResetTokens();
    } else if (key === 'g') {
        if (typeof openReachabilityModal === 'function') openReachabilityModal();
    } else if (key === '+' || key === '=') {
        if (typeof zoomIn === 'function') zoomIn();
    } else if (key === '-') {
        if (typeof zoomOut === 'function') zoomOut();
    } else if (key === '0') {
        if (typeof resetZoom === 'function') resetZoom();
    }
});

window.addEventListener('keyup', (event) => {
    if (event.code === 'Space') {
        isSpacePressed = false;
        canvas.style.cursor = 'default';
    }
});

function updateCoordsDisplay(x, y) {
    var el = document.getElementById('coordsDisplay');
    if (el) el.textContent = `X: ${x}, Y: ${y}`;
}

function updateSelectionStatus() {
    var el = document.getElementById('selectionDisplay');
    if (!el) return;
    if (selectedElement && selectedElement.item) {
        var name = selectedElement.item.name || selectedElement.item.id;
        var typePt = selectedElement.type === 'place' ? 'Lugar' : (selectedElement.type === 'transition' ? 'Transição' : 'Arco');
        el.textContent = `Selecionado: ${typePt} (${name})`;
    } else {
        el.textContent = "Nenhum elemento selecionado";
    }
}

loop();
