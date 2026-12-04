var colorOn = "#2563eb";
var colorOff = "#f1f5f9";
var buttons = ["buttonAddPlace", "buttonAddTransition", "buttonAddArc", "buttonAddInhibitorArc", 
    "buttonDeleteElement", "buttonNetSimulation", "buttonResetTokens"]

var undoStack = [];
var redoStack = [];
const maxUndoStates = 40;
var initialDragState = null;
var dragStarted = false;

function serializeState() {
    return {
        places: JSON.parse(JSON.stringify(arrayPlaces)),
        transitions: JSON.parse(JSON.stringify(arrayTransitions)),
        arcs: JSON.parse(JSON.stringify(arrayArcs)),
        nPlaces: nPlaces,
        nTransitions: nTransitions,
        nArcs: nArcs,
        colors: JSON.parse(JSON.stringify(colorSet)),
        activeColorId: activeColorId
    };
}

function updateUndoRedoButtons() {
    var btnUndo = document.getElementById('buttonUndo');
    var btnRedo = document.getElementById('buttonRedo');
    if (btnUndo) {
        btnUndo.disabled = (undoStack.length === 0);
        btnUndo.classList.toggle('disabled', undoStack.length === 0);
    }
    if (btnRedo) {
        btnRedo.disabled = (redoStack.length === 0);
        btnRedo.classList.toggle('disabled', redoStack.length === 0);
    }
}

function saveState() {
    undoStack.push(serializeState());
    if (undoStack.length > maxUndoStates) {
        undoStack.shift();
    }
    redoStack = []; // Nova ação invalida o histórico de refazer
    updateUndoRedoButtons();
}

function applyState(state) {
    arrayPlaces = JSON.parse(JSON.stringify(state.places));
    arrayTransitions = JSON.parse(JSON.stringify(state.transitions));
    arrayArcs = JSON.parse(JSON.stringify(state.arcs));
    nPlaces = state.nPlaces;
    nTransitions = state.nTransitions;
    nArcs = state.nArcs;
    if (state.colors) {
        colorSet = JSON.parse(JSON.stringify(state.colors));
        if (!getColor(activeColorId)) activeColorId = colorSet[0].id;
        renderColorPanel();
    }
    if (typeof resetFiringStates === 'function') resetFiringStates(false);
    selectedElement = null;
    if (typeof updateSelectionStatus === 'function') updateSelectionStatus();
}

function undoAction() {
    if (undoStack.length > 0) {
        var currentState = serializeState();
        redoStack.push(currentState);
        var prevState = undoStack.pop();
        applyState(prevState);
        updateUndoRedoButtons();
        if (typeof showToast === 'function') showToast("Ação desfeita (Desfazer)", "info", 1200);
    } else {
        if (typeof showToast === 'function') showToast("Nada a desfazer", "info", 1000);
    }
}

function redoAction() {
    if (redoStack.length > 0) {
        var currentState = serializeState();
        undoStack.push(currentState);
        var nextState = redoStack.pop();
        applyState(nextState);
        updateUndoRedoButtons();
        if (typeof showToast === 'function') showToast("Ação refeita (Refazer)", "info", 1200);
    } else {
        if (typeof showToast === 'function') showToast("Nada a refazer", "info", 1000);
    }
}

function buttonResetTokens() {
    saveState();
    if (typeof resetFiringStates === 'function') resetFiringStates(false);
    for (var place of arrayPlaces) {
        normalizePlace(place);
        place.tokens = JSON.parse(JSON.stringify(place.initialColors));
        syncPlace(place);
    }
    if (typeof showToast === 'function') showToast("Fichas reiniciadas ao estado inicial", "success", 1500);
}

function buttonColors(){
    // Atualiza botão de ponteiro (seleção)
    var btnPointer = document.getElementById('buttonPointer');
    if (btnPointer) {
        btnPointer.classList.toggle('active', buttonPress === 0 && !simulation);
    }

    for (var i = 0; i < buttons.length; i++) {
        var buttonId = buttons[i];
        var element = document.getElementById(buttonId);
        if (!element) continue;
        var isSelected = buttonPress == (i + 1);
        element.classList.toggle('active', isSelected);
    }

    // Atualiza visual do botão Simular (classe .running e texto Simulando / Simular)
    var btnSim = document.getElementById('buttonNetSimulation');
    if (btnSim) {
        btnSim.classList.toggle('running', !!simulation);
        btnSim.classList.toggle('active', !!simulation);
        var simSpan = btnSim.querySelector('span:not(.kbd)');
        if (simSpan) {
            simSpan.textContent = simulation ? 'Simulando' : 'Simular';
        }
    }

    // Atualiza status do modo de simulação
    var simBadge = document.getElementById('modeBadge');
    if (simBadge) {
        if (simulation) {
            simBadge.textContent = "Modo: Simulação Ativa";
            simBadge.className = "mode-badge badge-sim";
        } else {
            simBadge.textContent = "Modo: Edição";
            simBadge.className = "mode-badge badge-edit";
        }
    }
}

