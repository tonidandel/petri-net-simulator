function buttonPointer() {
    cleanVariables();
    buttonPress = 0;
    selectedElement = null;
    if (typeof showToast === 'function') showToast("Modo Seleção ativado", "info", 1000);
}

function buttonAddPlace() {
    cleanVariables()
    if (buttonPress != 1) {
        buttonPress = 1   
    }
    else {
        buttonPress = 0    
    }    
}

function buttonAddTransition() {
    cleanVariables()
    if (buttonPress != 2) {
        buttonPress = 2   
    }
    else {
        buttonPress = 0   
    }  
}

function buttonAddArc() {
    cleanVariables()
    if (buttonPress != 3) {
        buttonPress = 3
        drawArc = true
        arcType = "normal"
    }
    else {
        buttonPress = 0
        arcType = null
    }
}

function buttonAddInhArc() {
    cleanVariables()
    if (buttonPress != 4) {
        buttonPress = 4
        drawArc = true
        arcType = "inhibitor"
    }
    else {
        buttonPress = 0
        arcType = null
    }
}

function buttonDeleteElement() {
    cleanVariables()
    if (buttonPress != 5) {
        buttonPress = 5      
    }
    else {
        buttonPress = 0   
    }
}

function buttonNetSimulation() {
    cleanVariables()
    if (!simulation) {
        buttonPress = 6
        simulation = true
        for (var place of arrayPlaces) {
            if (place.initialTokens === undefined) {
                place.initialTokens = place.nTokens;
            }
        }
        if (typeof showToast === 'function') showToast("Modo de Simulação ativado", "info", 1500);
    }

    else if (simulation) {
        buttonPress = 0
        simulation = false
        if (typeof stopAutoPlay === 'function') stopAutoPlay();
        if (typeof resetFiringStates === 'function') resetFiringStates(true);
        if (typeof showToast === 'function') showToast("Modo de Edição ativado", "info", 1500);
    }
}




