// 1. Se a simulação estiver habilitada, todas as outras funções não relacionadas devem estar desabilitadas
    //1.1. Criar uma variável para indicar se a simulação está habilitada ou não
    //1.2. Colocar uma condição relacionada a simulação para executar ou não as outras funções
 
// 2. Verificar se existem transições fontes ou sumidouros
    // 2.1. FONTES: terão apenas arcos saindo (Alterar cor para vermelho caso verdadeiro)
    // 2.2. SUMIDOUROS: terão apenas arcos chegando

// 3. Verificar quais transições estão ativadas

    // 3.1. Verificar se o lugar que antecede a transição possui nTokens >= Peso do arco (Alterar cor para vermelho caso verdadeiro)

// 4. Se clicar em uma transição habilitada, executar a simulação

    // 4.1. Retirar do lugar os tokens necessários

function netSimulationEnables() {

    // verificar quais arcos estão chegando
    // verificar o lugar ao qual o arco vem
    // verificar se o ntokens do lugar é >= que o peso do arco
    // se sim, alterar a variável isEnable para true

    for (var transition of arrayTransitions) {

        var arrayIsEnable = [] 

        for (var connection of transition.connections) {

            var point = connection.substring(0, connection.indexOf(' '))

            if (point == "Finish") {

                var arcId = `${connection.substring(connection.indexOf(' ') + 1)}`

                for (var arc of arrayArcs) {
                    if (arc.id == arcId) {
                        
                        var weightArc = arc.weight
                        var placeStart = arc.startingPositionArc[0][2]
                        
                        for (var place of arrayPlaces) {
                            if (place.id == placeStart) {
                               if (arc.type == "normal") { 
                                    if (arcSatisfied(place, arc)) {
                                            arc.isEnable = true        
                                    }
                                    else {
                                            arc.isEnable = false
                                    }
                                }
                                else if (arc.type == "inhibitor") {
                                    if (arcSatisfied(place, arc)) {
                                        arc.isEnable = true        
                                    }
                                    else {
                                        arc.isEnable = false
                                    }
                                }
                               arrayIsEnable.push(arc.isEnable)
                            }
                        }

                    }

                }   
            }
        }

        if (transition.connections.length === 0) {
            transition.isEnable = false;
            continue;
        }

        var allTrue = arrayIsEnable.every(value => value === true);

        if (allTrue) {
            transition.isEnable = true
        }
        else {
            transition.isEnable = false
        }

    }
}

function netSimulationMove(mouseX, mouseY) {

    for (var transition of arrayTransitions) {
        // Transições temporadas (tempo > 0) não precisam ser clicadas pelo usuário
        if (transition.time && transition.time > 0) {
            continue;
        }

        var isInsideTransition = insideTransition(mouseX, mouseY, transition.posX, transition.posY)
        
        if (isInsideTransition && transition.isEnable) {
            if (typeof fireImmediateTransition === 'function') {
                fireImmediateTransition(transition);
                break;
            }
            saveState();
            dragStarted = false;

            for (var connection of transition.connections) {

                var point = connection.substring(0, connection.indexOf(' '))
    
                if (point == "Start") {

                    var arcId = `${connection.substring(connection.indexOf(' ') + 1)}`
                    for (var arc of arrayArcs) {
                        if (arc.id == arcId) {
                            
                            var placeEnd = arc.endPositionArc[0][2]
                            for (var place of arrayPlaces) {
                                if (place.id == placeEnd && arc.type == "normal") {
                                    animateTokens(arc); produceTokens(place, arc);
                                }
                            }
                        }
                    }
                
                }
            }

            for (var connection of transition.connections) {

                var point = connection.substring(0, connection.indexOf(' '))
    
                if (point == "Finish") {  
                    var arcId = `${connection.substring(connection.indexOf(' ') + 1)}`
                    for (var arc of arrayArcs) {
                        if (arc.id == arcId) {
                            
                            var placeStart = arc.startingPositionArc[0][2]
                            
                            for (var place of arrayPlaces) {
                                if (place.id == placeStart && arc.type == "normal") {
                                    animateTokens(arc); consumeTokens(place, arc);
                                }
                            }
                        }   
                    }
                }
            }
            
            break; // Apenas uma transição por clique
        }

    }

}

function netSimulationTimedProcess() {
    if (!simulation) return;

    var now = Date.now();

    // 1. Atualizar transições que já estão em processo de disparo
    for (var transition of arrayTransitions) {
        if (transition.time && transition.time > 0 && transition.isFiring) {
            var elapsed = now - transition.fireStartTime;
            transition.remainingTime = Math.max(0, (transition.fireDurationMs - elapsed) / 1000);

            if (elapsed >= transition.fireDurationMs) {
                var producedLog = [];
                // ETAPA 2: Adicionar os tokens de saída ao final do tempo
                for (var connection of transition.connections) {
                    var point = connection.substring(0, connection.indexOf(' '));
                    if (point == "Start") {
                        var arcId = `${connection.substring(connection.indexOf(' ') + 1)}`;
                        for (var arc of arrayArcs) {
                            if (arc.id == arcId) {
                                var placeEnd = arc.endPositionArc[0][2];
                                for (var place of arrayPlaces) {
                                    if (place.id == placeEnd && arc.type == "normal") {
                                        animateTokens(arc); produceTokens(place, arc);
                                        producedLog.push(`${place.name} (+${mapToString(arc.weights)})`);
                                    }
                                }
                            }
                        }
                    }
                }

                if (typeof addSimulationLog === 'function') {
                    addSimulationLog({
                        time: new Date().toLocaleTimeString(),
                        transition: `${transition.name} (${transition.time}s)`,
                        consumed: transition.consumedLog || [],
                        produced: producedLog
                    });
                }

                // Resetar o estado de firing
                transition.isFiring = false;
                delete transition.fireStartTime;
                delete transition.fireDurationMs;
                delete transition.remainingTime;
                delete transition.consumedLog;

                // Recalcular transições habilitadas após produzir tokens
                netSimulationEnables();
            }
        }
    }

    // 2. Iniciar contagem para transições temporizadas habilitadas que não estão disparando
    for (var transition of arrayTransitions) {
        if (transition.time && transition.time > 0) {
            netSimulationEnables();

            if (transition.isEnable && !transition.isFiring) {
                transition.isFiring = true;
                transition.fireStartTime = now;
                transition.fireDurationMs = transition.time * 1000;
                transition.remainingTime = transition.time;
                transition.consumedLog = [];

                // ETAPA 1: Consumir os tokens de entrada IMEDIATAMENTE
                for (var connection of transition.connections) {
                    var point = connection.substring(0, connection.indexOf(' '));
                    if (point == "Finish") {  
                        var arcId = `${connection.substring(connection.indexOf(' ') + 1)}`;
                        for (var arc of arrayArcs) {
                            if (arc.id == arcId) {
                                var placeStart = arc.startingPositionArc[0][2];
                                for (var place of arrayPlaces) {
                                    if (place.id == placeStart && arc.type == "normal") {
                                        animateTokens(arc); consumeTokens(place, arc);
                                        transition.consumedLog.push(`${place.name} (-${mapToString(arc.weights)})`);
                                    }
                                }
                            }   
                        }
                    }
                }

                // Recalcular habilitações imediatamente para evitar disparo duplo em transições conflitantes
                netSimulationEnables();
            }
        }
    }
}

function resetFiringStates(restoreTokens = true) {
    for (var transition of arrayTransitions) {
        if (transition.isFiring && restoreTokens) {
            for (var connection of transition.connections) {
                var point = connection.substring(0, connection.indexOf(' '));
                if (point == "Finish") {
                    var arcId = `${connection.substring(connection.indexOf(' ') + 1)}`;
                    for (var arc of arrayArcs) {
                        if (arc.id == arcId) {
                            var placeStart = arc.startingPositionArc[0][2];
                            for (var place of arrayPlaces) {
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
        delete transition.consumedLog;
    }
}

