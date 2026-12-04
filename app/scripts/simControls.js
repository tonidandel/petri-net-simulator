// Controles Avançados de Simulação: Auto-Play, Passo a Passo, Velocidade e Histórico de Eventos

var autoPlayInterval = null;
var isAutoPlaying = false;
var autoPlaySpeed = 1.0;
var simulationLog = [];
const maxLogEntries = 100;

function toggleAutoPlay() {
    if (isAutoPlaying) {
        stopAutoPlay();
    } else {
        startAutoPlay();
    }
}

function startAutoPlay() {
    if (!simulation) {
        buttonNetSimulation();
    }

    isAutoPlaying = true;
    var btn = document.getElementById('buttonAutoPlay');
    if (btn) {
        btn.classList.add('playing');
        btn.title = "Pausar Auto Play";
        btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
    }

    scheduleNextAutoPlayStep();
    if (typeof showToast === 'function') showToast("Execução automática iniciada", "info", 1500);
}

function scheduleNextAutoPlayStep() {
    if (!isAutoPlaying) return;
    if (autoPlayInterval) {
        clearTimeout(autoPlayInterval);
        autoPlayInterval = null;
    }
    var delay = Math.max(100, Math.round(1000 / autoPlaySpeed));
    autoPlayInterval = setTimeout(() => {
        if (!simulation || !isAutoPlaying) {
            stopAutoPlay();
            return;
        }

        netSimulationEnables();
        var enabledTransitions = arrayTransitions.filter(t => t.isEnable && (!t.time || t.time === 0) && !t.isFiring);

        if (enabledTransitions.length > 0) {
            // Escolhe aleatoriamente uma das transições imediatas habilitadas
            var chosen = enabledTransitions[Math.floor(Math.random() * enabledTransitions.length)];
            fireImmediateTransition(chosen);
        }
        // Continua agendando enquanto o Auto-Play estiver ativo
        scheduleNextAutoPlayStep();
    }, delay);
}

function stopAutoPlay() {
    isAutoPlaying = false;
    if (autoPlayInterval) {
        clearTimeout(autoPlayInterval);
        autoPlayInterval = null;
    }
    var btn = document.getElementById('buttonAutoPlay');
    if (btn) {
        btn.classList.remove('playing');
        btn.title = "Auto Play contínuo";
        btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"/></svg>`;
    }
}

function stepSimulation() {
    if (!simulation) {
        buttonNetSimulation();
    }

    netSimulationEnables();
    var enabledTransitions = arrayTransitions.filter(t => t.isEnable && (!t.time || t.time === 0) && !t.isFiring);

    if (enabledTransitions.length === 0) {
        var timedActive = arrayTransitions.some(t => (t.isEnable || t.isFiring) && t.time && t.time > 0);
        if (timedActive) {
            if (typeof showToast === 'function') showToast("Aguardando disparo automático de transição temporizada...", "info", 2000);
        } else {
            if (typeof showToast === 'function') showToast("Nenhuma transição imediata habilitada para disparo", "warning", 2000);
        }
        return false;
    }

    var chosen = enabledTransitions[Math.floor(Math.random() * enabledTransitions.length)];
    fireImmediateTransition(chosen);
    if (typeof showToast === 'function') showToast(`Transição ${chosen.name} disparada (Passo)`, "info", 1500);
    return true;
}

function setSimulationSpeed(speed) {
    autoPlaySpeed = parseFloat(speed) || 1.0;
    var selectSpeed = document.getElementById('selectSpeed');
    if (selectSpeed && selectSpeed.value !== String(speed)) {
        selectSpeed.value = String(speed);
    }
    if (isAutoPlaying) {
        scheduleNextAutoPlayStep();
    }
    if (typeof showToast === 'function') showToast(`Velocidade: ${autoPlaySpeed}x`, "info", 1200);
}

function fireImmediateTransition(transition) {
    if (!transition || !transition.isEnable) return;
    saveState();
    dragStarted = false;

    var logEntry = {
        time: new Date().toLocaleTimeString(),
        transition: transition.name,
        consumed: [],
        produced: []
    };

    // Produz tokens nos lugares de saída
    for (var connection of transition.connections) {
        var point = connection.substring(0, connection.indexOf(' '));
        if (point == "Start") {
            var arcId = `${connection.substring(connection.indexOf(' ') + 1)}`;
            for (var arc of arrayArcs) {
                if (arc.id == arcId) {
                    var placeEnd = arc.endPositionArc[0][2];
                    for (var place of arrayPlaces) {
                        if (place.id == placeEnd && arc.type == "normal") {
                            animateTokens(arc);
                            produceTokens(place, arc);
                            logEntry.produced.push(`${place.name} (+${mapToString(arc.weights)})`);
                        }
                    }
                }
            }
        }
    }

    // Consome tokens dos lugares de entrada
    for (var connection of transition.connections) {
        var point = connection.substring(0, connection.indexOf(' '));
        if (point == "Finish") {
            var arcId = `${connection.substring(connection.indexOf(' ') + 1)}`;
            for (var arc of arrayArcs) {
                if (arc.id == arcId) {
                    var placeStart = arc.startingPositionArc[0][2];
                    for (var place of arrayPlaces) {
                        if (place.id == placeStart && arc.type == "normal") {
                            animateTokens(arc);
                            consumeTokens(place, arc);
                            logEntry.consumed.push(`${place.name} (-${mapToString(arc.weights)})`);
                        }
                    }
                }
            }
        }
    }

    netSimulationEnables();
    addSimulationLog(logEntry);
}

function addSimulationLog(entry) {
    simulationLog.unshift(entry);
    if (simulationLog.length > maxLogEntries) {
        simulationLog.pop();
    }
    renderSimulationLog();
}

function clearSimulationLog() {
    simulationLog = [];
    renderSimulationLog();
    if (typeof showToast === 'function') showToast("Histórico de simulação limpo", "info", 1500);
}

function renderSimulationLog() {
    var container = document.getElementById('logList');
    if (!container) return;

    if (simulationLog.length === 0) {
        container.innerHTML = '<div class="log-empty">Nenhum evento registrado ainda.</div>';
        return;
    }

    container.innerHTML = simulationLog.map(item => `
        <div class="log-entry">
            <span class="log-time">${item.time}</span>
            <span class="log-trans">Disparo: <strong>${item.transition}</strong></span>
            <span class="log-detail">Consumo: ${item.consumed.join(', ') || 'Nenhum'} | Produção: ${item.produced.join(', ') || 'Nenhum'}</span>
        </div>
    `).join('');
}

function toggleLogDrawer() {
    var drawer = document.getElementById('logDrawer');
    if (drawer) {
        drawer.classList.toggle('drawer-open');
    }
}
