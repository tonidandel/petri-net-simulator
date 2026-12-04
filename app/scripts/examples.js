// Modelos Didáticos Clássicos e Estruturas Fundamentais de Redes de Petri

const PETRI_EXAMPLES = {
    sequenceBasic: {
        name: "Sequência Linear (Pipeline de 3 Estágios)",
        data: {
            nPlaces: 3,
            nTransitions: 2,
            nArcs: 4,
            colors: [{ id: "c0", name: "preto", hex: "#000000" }],
            activeColorId: "c0",
            places: [
                {
                    id: "place 1", name: "P1 (Início)", posX: 220, posY: 240,
                    namePositionX: 185, namePositionY: 195, nTokens: 1, initialTokens: 1,
                    tokens: { "c0": 1 }, initialColors: { "c0": 1 },
                    connections: ["Start Arc 1"]
                },
                {
                    id: "place 2", name: "P2 (Processando)", posX: 500, posY: 240,
                    namePositionX: 445, namePositionY: 195, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 2", "Start Arc 3"]
                },
                {
                    id: "place 3", name: "P3 (Concluído)", posX: 780, posY: 240,
                    namePositionX: 735, namePositionY: 195, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 4"]
                }
            ],
            transitions: [
                {
                    id: "transition 1", name: "T1 (Iniciar)", posX: 350, posY: 215,
                    namePositionX: 330, namePositionY: 180, time: 0,
                    connections: ["Finish Arc 1", "Start Arc 2"], isEnable: false
                },
                {
                    id: "transition 2", name: "T2 (Finalizar)", posX: 630, posY: 215,
                    namePositionX: 605, namePositionY: 180, time: 0,
                    connections: ["Finish Arc 3", "Start Arc 4"], isEnable: false
                }
            ],
            arcs: [
                {
                    id: "Arc 1", name: "A1", type: "normal", start: "place 1", end: "transition 1",
                    startingPositionArc: [[245, 240, "place 1"]], endPositionArc: [[350, 240, "transition 1"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 295, y: 230 }, isEnable: false
                },
                {
                    id: "Arc 2", name: "A2", type: "normal", start: "transition 1", end: "place 2",
                    startingPositionArc: [[375, 240, "transition 1"]], endPositionArc: [[475, 240, "place 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 425, y: 230 }, isEnable: false
                },
                {
                    id: "Arc 3", name: "A3", type: "normal", start: "place 2", end: "transition 2",
                    startingPositionArc: [[525, 240, "place 2"]], endPositionArc: [[630, 240, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 575, y: 230 }, isEnable: false
                },
                {
                    id: "Arc 4", name: "A4", type: "normal", start: "transition 2", end: "place 3",
                    startingPositionArc: [[655, 240, "transition 2"]], endPositionArc: [[755, 240, "place 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 705, y: 230 }, isEnable: false
                }
            ]
        }
    },

    forkJoinNet: {
        name: "Paralelismo e Sincronização (Fork / Join)",
        data: {
            nPlaces: 6,
            nTransitions: 4,
            nArcs: 10,
            colors: [{ id: "c0", name: "preto", hex: "#000000" }],
            activeColorId: "c0",
            places: [
                {
                    id: "place 1", name: "P1_Pronto", posX: 160, posY: 250,
                    namePositionX: 125, namePositionY: 210, nTokens: 1, initialTokens: 1,
                    tokens: { "c0": 1 }, initialColors: { "c0": 1 },
                    connections: ["Start Arc 1", "Finish Arc 10"]
                },
                {
                    id: "place 2", name: "P2_RamoA_In", posX: 400, posY: 140,
                    namePositionX: 360, namePositionY: 100, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 2", "Start Arc 4"]
                },
                {
                    id: "place 3", name: "P3_RamoB_In", posX: 400, posY: 360,
                    namePositionX: 360, namePositionY: 410, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 3", "Start Arc 5"]
                },
                {
                    id: "place 4", name: "P4_RamoA_Fim", posX: 640, posY: 140,
                    namePositionX: 600, namePositionY: 100, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 6", "Start Arc 8"]
                },
                {
                    id: "place 5", name: "P5_RamoB_Fim", posX: 640, posY: 360,
                    namePositionX: 600, namePositionY: 410, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 7", "Start Arc 9"]
                },
                {
                    id: "place 6", name: "P6_Sincronizado", posX: 880, posY: 250,
                    namePositionX: 830, namePositionY: 210, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: []
                }
            ],
            transitions: [
                {
                    id: "transition 1", name: "T1_Fork", posX: 270, posY: 225,
                    namePositionX: 255, namePositionY: 195, time: 0,
                    connections: ["Finish Arc 1", "Start Arc 2", "Start Arc 3"], isEnable: false
                },
                {
                    id: "transition 2", name: "T2_TarefaA", posX: 510, posY: 115,
                    namePositionX: 490, namePositionY: 85, time: 0,
                    connections: ["Finish Arc 4", "Start Arc 6"], isEnable: false
                },
                {
                    id: "transition 3", name: "T3_TarefaB", posX: 510, posY: 335,
                    namePositionX: 490, namePositionY: 395, time: 0,
                    connections: ["Finish Arc 5", "Start Arc 7"], isEnable: false
                },
                {
                    id: "transition 4", name: "T4_Join", posX: 755, posY: 225,
                    namePositionX: 745, namePositionY: 195, time: 0,
                    connections: ["Finish Arc 8", "Finish Arc 9", "Start Arc 10"], isEnable: false
                }
            ],
            arcs: [
                {
                    id: "Arc 1", name: "A1", type: "normal", start: "place 1", end: "transition 1",
                    startingPositionArc: [[185, 250, "place 1"]], endPositionArc: [[270, 250, "transition 1"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 225, y: 240 }, isEnable: false
                },
                {
                    id: "Arc 2", name: "A2", type: "normal", start: "transition 1", end: "place 2",
                    startingPositionArc: [[295, 235, "transition 1"]], endPositionArc: [[380, 155, "place 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 335, y: 185 }, isEnable: false
                },
                {
                    id: "Arc 3", name: "A3", type: "normal", start: "transition 1", end: "place 3",
                    startingPositionArc: [[295, 265, "transition 1"]], endPositionArc: [[380, 345, "place 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 335, y: 315 }, isEnable: false
                },
                {
                    id: "Arc 4", name: "A4", type: "normal", start: "place 2", end: "transition 2",
                    startingPositionArc: [[425, 140, "place 2"]], endPositionArc: [[510, 140, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 465, y: 130 }, isEnable: false
                },
                {
                    id: "Arc 5", name: "A5", type: "normal", start: "place 3", end: "transition 3",
                    startingPositionArc: [[425, 360, "place 3"]], endPositionArc: [[510, 360, "transition 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 465, y: 350 }, isEnable: false
                },
                {
                    id: "Arc 6", name: "A6", type: "normal", start: "transition 2", end: "place 4",
                    startingPositionArc: [[535, 140, "transition 2"]], endPositionArc: [[615, 140, "place 4"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 575, y: 130 }, isEnable: false
                },
                {
                    id: "Arc 7", name: "A7", type: "normal", start: "transition 3", end: "place 5",
                    startingPositionArc: [[535, 360, "transition 3"]], endPositionArc: [[615, 360, "place 5"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 575, y: 350 }, isEnable: false
                },
                {
                    id: "Arc 8", name: "A8", type: "normal", start: "place 4", end: "transition 4",
                    startingPositionArc: [[660, 155, "place 4"]], endPositionArc: [[755, 235, "transition 4"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 710, y: 185 }, isEnable: false
                },
                {
                    id: "Arc 9", name: "A9", type: "normal", start: "place 5", end: "transition 4",
                    startingPositionArc: [[660, 345, "place 5"]], endPositionArc: [[755, 265, "transition 4"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 710, y: 315 }, isEnable: false
                },
                {
                    id: "Arc 10", name: "A10", type: "normal", start: "transition 4", end: "place 1",
                    startingPositionArc: [[765, 275, "transition 4"]], endPositionArc: [[160, 275, "place 1"]],
                    intermediatePoints: [[765, 445], [160, 445]], weight: 1, weights: { "c0": 1 }, weightPos: { x: 460, y: 440 }, isEnable: false
                }
            ]
        }
    },

    conflictChoice: {
        name: "Conflito / Decisão Não-Determinística (Escolha Livre)",
        data: {
            nPlaces: 3,
            nTransitions: 4,
            nArcs: 8,
            colors: [{ id: "c0", name: "preto", hex: "#000000" }],
            activeColorId: "c0",
            places: [
                {
                    id: "place 1", name: "P1_Pedido", posX: 250, posY: 240,
                    namePositionX: 215, namePositionY: 195, nTokens: 1, initialTokens: 1,
                    tokens: { "c0": 1 }, initialColors: { "c0": 1 },
                    connections: ["Start Arc 1", "Start Arc 2", "Finish Arc 7", "Finish Arc 8"]
                },
                {
                    id: "place 2", name: "P2_Rota_A", posX: 560, posY: 130,
                    namePositionX: 525, namePositionY: 90, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 3", "Start Arc 5"]
                },
                {
                    id: "place 3", name: "P3_Rota_B", posX: 560, posY: 350,
                    namePositionX: 525, namePositionY: 400, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 4", "Start Arc 6"]
                }
            ],
            transitions: [
                {
                    id: "transition 1", name: "T1_EscolherA", posX: 390, posY: 135,
                    namePositionX: 365, namePositionY: 100, time: 0,
                    connections: ["Finish Arc 1", "Start Arc 3"], isEnable: false
                },
                {
                    id: "transition 2", name: "T2_EscolherB", posX: 390, posY: 295,
                    namePositionX: 365, namePositionY: 360, time: 0,
                    connections: ["Finish Arc 2", "Start Arc 4"], isEnable: false
                },
                {
                    id: "transition 3", name: "T3_RetornarA", posX: 720, posY: 105,
                    namePositionX: 700, namePositionY: 75, time: 0,
                    connections: ["Finish Arc 5", "Start Arc 7"], isEnable: false
                },
                {
                    id: "transition 4", name: "T4_RetornarB", posX: 720, posY: 325,
                    namePositionX: 700, namePositionY: 390, time: 0,
                    connections: ["Finish Arc 6", "Start Arc 8"], isEnable: false
                }
            ],
            arcs: [
                {
                    id: "Arc 1", name: "A1", type: "normal", start: "place 1", end: "transition 1",
                    startingPositionArc: [[270, 225, "place 1"]], endPositionArc: [[390, 160, "transition 1"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 325, y: 185 }, isEnable: false
                },
                {
                    id: "Arc 2", name: "A2", type: "normal", start: "place 1", end: "transition 2",
                    startingPositionArc: [[270, 255, "place 1"]], endPositionArc: [[390, 320, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 325, y: 295 }, isEnable: false
                },
                {
                    id: "Arc 3", name: "A3", type: "normal", start: "transition 1", end: "place 2",
                    startingPositionArc: [[415, 155, "transition 1"]], endPositionArc: [[535, 135, "place 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 475, y: 135 }, isEnable: false
                },
                {
                    id: "Arc 4", name: "A4", type: "normal", start: "transition 2", end: "place 3",
                    startingPositionArc: [[415, 325, "transition 2"]], endPositionArc: [[535, 345, "place 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 475, y: 345 }, isEnable: false
                },
                {
                    id: "Arc 5", name: "A5", type: "normal", start: "place 2", end: "transition 3",
                    startingPositionArc: [[585, 130, "place 2"]], endPositionArc: [[720, 130, "transition 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 650, y: 120 }, isEnable: false
                },
                {
                    id: "Arc 6", name: "A6", type: "normal", start: "place 3", end: "transition 4",
                    startingPositionArc: [[585, 350, "place 3"]], endPositionArc: [[720, 350, "transition 4"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 650, y: 340 }, isEnable: false
                },
                {
                    id: "Arc 7", name: "A7", type: "normal", start: "transition 3", end: "place 1",
                    startingPositionArc: [[730, 105, "transition 3"]], endPositionArc: [[250, 215, "place 1"]],
                    intermediatePoints: [[730, 55], [250, 55]], weight: 1, weights: { "c0": 1 }, weightPos: { x: 490, y: 50 }, isEnable: false
                },
                {
                    id: "Arc 8", name: "A8", type: "normal", start: "transition 4", end: "place 1",
                    startingPositionArc: [[730, 375, "transition 4"]], endPositionArc: [[250, 265, "place 1"]],
                    intermediatePoints: [[730, 435], [250, 435]], weight: 1, weights: { "c0": 1 }, weightPos: { x: 490, y: 430 }, isEnable: false
                }
            ]
        }
    },

    inhibitorPriority: {
        name: "Prioridade com Arco Inibidor (Fila Alta vs. Baixa Prioridade)",
        data: {
            nPlaces: 3,
            nTransitions: 2,
            nArcs: 5,
            colors: [{ id: "c0", name: "preto", hex: "#000000" }],
            activeColorId: "c0",
            places: [
                {
                    id: "place 1", name: "P1_Alta_Prioridade", posX: 250, posY: 140,
                    namePositionX: 190, namePositionY: 100, nTokens: 2, initialTokens: 2,
                    tokens: { "c0": 2 }, initialColors: { "c0": 2 },
                    connections: ["Start Arc 1", "Start Arc 3"]
                },
                {
                    id: "place 2", name: "P2_Baixa_Prioridade", posX: 250, posY: 340,
                    namePositionX: 190, namePositionY: 390, nTokens: 2, initialTokens: 2,
                    tokens: { "c0": 2 }, initialColors: { "c0": 2 },
                    connections: ["Start Arc 2"]
                },
                {
                    id: "place 3", name: "P3_Atendidos", posX: 680, posY: 240,
                    namePositionX: 640, namePositionY: 195, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 4", "Finish Arc 5"]
                }
            ],
            transitions: [
                {
                    id: "transition 1", name: "T1_Atender_Alta", posX: 460, posY: 115,
                    namePositionX: 430, namePositionY: 85, time: 0,
                    connections: ["Finish Arc 1", "Start Arc 4"], isEnable: false
                },
                {
                    id: "transition 2", name: "T2_Atender_Baixa", posX: 460, posY: 315,
                    namePositionX: 430, namePositionY: 380, time: 0,
                    connections: ["Finish Arc 2", "Finish Arc 3", "Start Arc 5"], isEnable: false
                }
            ],
            arcs: [
                {
                    id: "Arc 1", name: "A1", type: "normal", start: "place 1", end: "transition 1",
                    startingPositionArc: [[275, 140, "place 1"]], endPositionArc: [[460, 140, "transition 1"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 365, y: 130 }, isEnable: false
                },
                {
                    id: "Arc 2", name: "A2", type: "normal", start: "place 2", end: "transition 2",
                    startingPositionArc: [[275, 340, "place 2"]], endPositionArc: [[460, 340, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 365, y: 330 }, isEnable: false
                },
                {
                    id: "Arc 3", name: "A3", type: "inhibitor", start: "place 1", end: "transition 2",
                    startingPositionArc: [[270, 155, "place 1"]], endPositionArc: [[460, 325, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 375, y: 235 }, isEnable: false
                },
                {
                    id: "Arc 4", name: "A4", type: "normal", start: "transition 1", end: "place 3",
                    startingPositionArc: [[485, 140, "transition 1"]], endPositionArc: [[660, 225, "place 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 575, y: 175 }, isEnable: false
                },
                {
                    id: "Arc 5", name: "A5", type: "normal", start: "transition 2", end: "place 3",
                    startingPositionArc: [[485, 340, "transition 2"]], endPositionArc: [[660, 255, "place 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 575, y: 305 }, isEnable: false
                }
            ]
        }
    },

    producerConsumer: {
        name: "Produtor - Consumidor (Buffer Limitado = 3)",
        data: {
            nPlaces: 4,
            nTransitions: 2,
            nArcs: 8,
            colors: [{ id: "c0", name: "preto", hex: "#000000" }],
            activeColorId: "c0",
            places: [
                {
                    id: "place 1",
                    name: "Produtor Pronto",
                    posX: 250,
                    posY: 200,
                    namePositionX: 200,
                    namePositionY: 160,
                    nTokens: 1,
                    initialTokens: 1,
                    tokens: { "c0": 1 },
                    initialColors: { "c0": 1 },
                    connections: ["Start Arc 1", "Finish Arc 2"]
                },
                {
                    id: "place 2",
                    name: "Espaço Livre (Buffer)",
                    posX: 500,
                    posY: 130,
                    namePositionX: 430,
                    namePositionY: 90,
                    nTokens: 3,
                    initialTokens: 3,
                    tokens: { "c0": 3 },
                    initialColors: { "c0": 3 },
                    connections: ["Start Arc 3", "Finish Arc 6"]
                },
                {
                    id: "place 3",
                    name: "Itens no Buffer",
                    posX: 500,
                    posY: 350,
                    namePositionX: 450,
                    namePositionY: 400,
                    nTokens: 0,
                    initialTokens: 0,
                    tokens: {},
                    initialColors: {},
                    connections: ["Finish Arc 4", "Start Arc 5"]
                },
                {
                    id: "place 4",
                    name: "Consumidor Pronto",
                    posX: 750,
                    posY: 200,
                    namePositionX: 700,
                    namePositionY: 160,
                    nTokens: 1,
                    initialTokens: 1,
                    tokens: { "c0": 1 },
                    initialColors: { "c0": 1 },
                    connections: ["Start Arc 7", "Finish Arc 8"]
                }
            ],
            transitions: [
                {
                    id: "transition 1",
                    name: "Produzir",
                    posX: 360,
                    posY: 220,
                    namePositionX: 350,
                    namePositionY: 185,
                    time: 0,
                    connections: ["Finish Arc 1", "Start Arc 2", "Finish Arc 3", "Start Arc 4"],
                    isEnable: false
                },
                {
                    id: "transition 2",
                    name: "Consumir",
                    posX: 620,
                    posY: 220,
                    namePositionX: 615,
                    namePositionY: 185,
                    time: 0,
                    connections: ["Finish Arc 5", "Start Arc 6", "Finish Arc 7", "Start Arc 8"],
                    isEnable: false
                }
            ],
            arcs: [
                {
                    id: "Arc 1", name: "A1", type: "normal",
                    start: "place 1", end: "transition 1",
                    startingPositionArc: [[273, 210, "place 1"]], endPositionArc: [[360, 235, "transition 1"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 310, y: 215 }, isEnable: false
                },
                {
                    id: "Arc 2", name: "A2", type: "normal",
                    start: "transition 1", end: "place 1",
                    startingPositionArc: [[360, 260, "transition 1"]], endPositionArc: [[265, 220, "place 1"]],
                    intermediatePoints: [[310, 280]], weight: 1, weights: { "c0": 1 }, weightPos: { x: 300, y: 260 }, isEnable: false
                },
                {
                    id: "Arc 3", name: "A3", type: "normal",
                    start: "place 2", end: "transition 1",
                    startingPositionArc: [[480, 145, "place 2"]], endPositionArc: [[375, 220, "transition 1"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 420, y: 175 }, isEnable: false
                },
                {
                    id: "Arc 4", name: "A4", type: "normal",
                    start: "transition 1", end: "place 3",
                    startingPositionArc: [[385, 255, "transition 1"]], endPositionArc: [[480, 340, "place 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 425, y: 310 }, isEnable: false
                },
                {
                    id: "Arc 5", name: "A5", type: "normal",
                    start: "place 3", end: "transition 2",
                    startingPositionArc: [[520, 340, "place 3"]], endPositionArc: [[620, 255, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 575, y: 310 }, isEnable: false
                },
                {
                    id: "Arc 6", name: "A6", type: "normal",
                    start: "transition 2", end: "place 2",
                    startingPositionArc: [[630, 220, "transition 2"]], endPositionArc: [[520, 145, "place 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 580, y: 175 }, isEnable: false
                },
                {
                    id: "Arc 7", name: "A7", type: "normal",
                    start: "place 4", end: "transition 2",
                    startingPositionArc: [[727, 210, "place 4"]], endPositionArc: [[645, 235, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 685, y: 215 }, isEnable: false
                },
                {
                    id: "Arc 8", name: "A8", type: "normal",
                    start: "transition 2", end: "place 4",
                    startingPositionArc: [[645, 260, "transition 2"]], endPositionArc: [[735, 220, "place 4"]],
                    intermediatePoints: [[690, 280]], weight: 1, weights: { "c0": 1 }, weightPos: { x: 700, y: 260 }, isEnable: false
                }
            ]
        }
    },

    unboundedProducer: {
        name: "Produtor - Consumidor Ilimitado (Gera ω em Karp-Miller)",
        data: {
            nPlaces: 3,
            nTransitions: 2,
            nArcs: 6,
            colors: [{ id: "c0", name: "preto", hex: "#000000" }],
            activeColorId: "c0",
            places: [
                {
                    id: "place 1", name: "P1_Produtor", posX: 230, posY: 220,
                    namePositionX: 190, namePositionY: 175, nTokens: 1, initialTokens: 1,
                    tokens: { "c0": 1 }, initialColors: { "c0": 1 },
                    connections: ["Start Arc 1", "Finish Arc 2"]
                },
                {
                    id: "place 2", name: "P2_Buffer_Infinito", posX: 500, posY: 220,
                    namePositionX: 445, namePositionY: 175, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 3", "Start Arc 4"]
                },
                {
                    id: "place 3", name: "P3_Consumidor", posX: 770, posY: 220,
                    namePositionX: 725, namePositionY: 175, nTokens: 1, initialTokens: 1,
                    tokens: { "c0": 1 }, initialColors: { "c0": 1 },
                    connections: ["Start Arc 5", "Finish Arc 6"]
                }
            ],
            transitions: [
                {
                    id: "transition 1", name: "T1_Produzir", posX: 355, posY: 195,
                    namePositionX: 330, namePositionY: 165, time: 0,
                    connections: ["Finish Arc 1", "Start Arc 2", "Start Arc 3"], isEnable: false
                },
                {
                    id: "transition 2", name: "T2_Consumir", posX: 625, posY: 195,
                    namePositionX: 600, namePositionY: 165, time: 0,
                    connections: ["Finish Arc 4", "Finish Arc 5", "Start Arc 6"], isEnable: false
                }
            ],
            arcs: [
                {
                    id: "Arc 1", name: "A1", type: "normal", start: "place 1", end: "transition 1",
                    startingPositionArc: [[255, 210, "place 1"]], endPositionArc: [[355, 210, "transition 1"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 305, y: 200 }, isEnable: false
                },
                {
                    id: "Arc 2", name: "A2", type: "normal", start: "transition 1", end: "place 1",
                    startingPositionArc: [[355, 240, "transition 1"]], endPositionArc: [[250, 235, "place 1"]],
                    intermediatePoints: [[305, 285]], weight: 1, weights: { "c0": 1 }, weightPos: { x: 300, y: 275 }, isEnable: false
                },
                {
                    id: "Arc 3", name: "A3", type: "normal", start: "transition 1", end: "place 2",
                    startingPositionArc: [[380, 220, "transition 1"]], endPositionArc: [[475, 220, "place 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 425, y: 210 }, isEnable: false
                },
                {
                    id: "Arc 4", name: "A4", type: "normal", start: "place 2", end: "transition 2",
                    startingPositionArc: [[525, 220, "place 2"]], endPositionArc: [[625, 220, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 575, y: 210 }, isEnable: false
                },
                {
                    id: "Arc 5", name: "A5", type: "normal", start: "place 3", end: "transition 2",
                    startingPositionArc: [[745, 210, "place 3"]], endPositionArc: [[650, 210, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 695, y: 200 }, isEnable: false
                },
                {
                    id: "Arc 6", name: "A6", type: "normal", start: "transition 2", end: "place 3",
                    startingPositionArc: [[650, 240, "transition 2"]], endPositionArc: [[750, 235, "place 3"]],
                    intermediatePoints: [[700, 285]], weight: 1, weights: { "c0": 1 }, weightPos: { x: 700, y: 275 }, isEnable: false
                }
            ]
        }
    },

    mutualExclusion: {
        name: "Exclusão Mútua (Semáforo Binário)",
        data: {
            nPlaces: 5,
            nTransitions: 4,
            nArcs: 12,
            colors: [{ id: "c0", name: "preto", hex: "#000000" }],
            activeColorId: "c0",
            places: [
                {
                    id: "place 1", name: "P1 Ocioso", posX: 200, posY: 140,
                    namePositionX: 165, namePositionY: 100, nTokens: 1, initialTokens: 1,
                    tokens: { "c0": 1 }, initialColors: { "c0": 1 },
                    connections: ["Start Arc 1", "Finish Arc 4"]
                },
                {
                    id: "place 2", name: "P1 na Seção Crítica", posX: 200, posY: 360,
                    namePositionX: 130, namePositionY: 410, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 2", "Start Arc 3"]
                },
                {
                    id: "place 3", name: "Semáforo (Livre)", posX: 450, posY: 250,
                    namePositionX: 400, namePositionY: 210, nTokens: 1, initialTokens: 1,
                    tokens: { "c0": 1 }, initialColors: { "c0": 1 },
                    connections: ["Start Arc 5", "Finish Arc 6", "Start Arc 7", "Finish Arc 8"]
                },
                {
                    id: "place 4", name: "P2 Ocioso", posX: 700, posY: 140,
                    namePositionX: 665, namePositionY: 100, nTokens: 1, initialTokens: 1,
                    tokens: { "c0": 1 }, initialColors: { "c0": 1 },
                    connections: ["Start Arc 9", "Finish Arc 12"]
                },
                {
                    id: "place 5", name: "P2 na Seção Crítica", posX: 700, posY: 360,
                    namePositionX: 630, namePositionY: 410, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 10", "Start Arc 11"]
                }
            ],
            transitions: [
                {
                    id: "transition 1", name: "P1 Entra", posX: 110, posY: 235,
                    namePositionX: 95, namePositionY: 200, time: 0,
                    connections: ["Finish Arc 1", "Start Arc 2", "Finish Arc 5"], isEnable: false
                },
                {
                    id: "transition 2", name: "P1 Sai", posX: 280, posY: 235,
                    namePositionX: 275, namePositionY: 200, time: 0,
                    connections: ["Finish Arc 3", "Start Arc 4", "Start Arc 6"], isEnable: false
                },
                {
                    id: "transition 3", name: "P2 Entra", posX: 610, posY: 235,
                    namePositionX: 595, namePositionY: 200, time: 0,
                    connections: ["Finish Arc 9", "Start Arc 10", "Finish Arc 7"], isEnable: false
                },
                {
                    id: "transition 4", name: "P2 Sai", posX: 780, posY: 235,
                    namePositionX: 775, namePositionY: 200, time: 0,
                    connections: ["Finish Arc 11", "Start Arc 12", "Start Arc 8"], isEnable: false
                }
            ],
            arcs: [
                {
                    id: "Arc 1", name: "A1", type: "normal", start: "place 1", end: "transition 1",
                    startingPositionArc: [[180, 155, "place 1"]], endPositionArc: [[125, 235, "transition 1"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 140, y: 190 }, isEnable: false
                },
                {
                    id: "Arc 2", name: "A2", type: "normal", start: "transition 1", end: "place 2",
                    startingPositionArc: [[125, 285, "transition 1"]], endPositionArc: [[180, 345, "place 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 140, y: 320 }, isEnable: false
                },
                {
                    id: "Arc 3", name: "A3", type: "normal", start: "place 2", end: "transition 2",
                    startingPositionArc: [[220, 345, "place 2"]], endPositionArc: [[290, 285, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 260, y: 320 }, isEnable: false
                },
                {
                    id: "Arc 4", name: "A4", type: "normal", start: "transition 2", end: "place 1",
                    startingPositionArc: [[290, 235, "transition 2"]], endPositionArc: [[220, 155, "place 1"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 260, y: 190 }, isEnable: false
                },
                {
                    id: "Arc 5", name: "A5", type: "normal", start: "place 3", end: "transition 1",
                    startingPositionArc: [[425, 250, "place 3"]], endPositionArc: [[135, 250, "transition 1"]],
                    intermediatePoints: [[280, 210]], weight: 1, weights: { "c0": 1 }, weightPos: { x: 270, y: 195 }, isEnable: false
                },
                {
                    id: "Arc 6", name: "A6", type: "normal", start: "transition 2", end: "place 3",
                    startingPositionArc: [[305, 255, "transition 2"]], endPositionArc: [[425, 255, "place 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 360, y: 265 }, isEnable: false
                },
                {
                    id: "Arc 7", name: "A7", type: "normal", start: "place 3", end: "transition 3",
                    startingPositionArc: [[475, 255, "place 3"]], endPositionArc: [[610, 255, "transition 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 540, y: 265 }, isEnable: false
                },
                {
                    id: "Arc 8", name: "A8", type: "normal", start: "transition 4", end: "place 3",
                    startingPositionArc: [[780, 250, "transition 4"]], endPositionArc: [[475, 250, "place 3"]],
                    intermediatePoints: [[630, 210]], weight: 1, weights: { "c0": 1 }, weightPos: { x: 625, y: 195 }, isEnable: false
                },
                {
                    id: "Arc 9", name: "A9", type: "normal", start: "place 4", end: "transition 3",
                    startingPositionArc: [[680, 155, "place 4"]], endPositionArc: [[625, 235, "transition 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 645, y: 190 }, isEnable: false
                },
                {
                    id: "Arc 10", name: "A10", type: "normal", start: "transition 3", end: "place 5",
                    startingPositionArc: [[625, 285, "transition 3"]], endPositionArc: [[680, 345, "place 5"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 645, y: 320 }, isEnable: false
                },
                {
                    id: "Arc 11", name: "A11", type: "normal", start: "place 5", end: "transition 4",
                    startingPositionArc: [[720, 345, "place 5"]], endPositionArc: [[790, 285, "transition 4"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 760, y: 320 }, isEnable: false
                },
                {
                    id: "Arc 12", name: "A12", type: "normal", start: "transition 4", end: "place 4",
                    startingPositionArc: [[790, 235, "transition 4"]], endPositionArc: [[720, 155, "place 4"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 760, y: 190 }, isEnable: false
                }
            ]
        }
    },

    deadlockResource: {
        name: "Impasse de Recursos / Deadlock (Alocação Circular)",
        data: {
            nPlaces: 4,
            nTransitions: 4,
            nArcs: 9,
            colors: [{ id: "c0", name: "preto", hex: "#000000" }],
            activeColorId: "c0",
            places: [
                {
                    id: "place 1", name: "P1_Início", posX: 460, posY: 95,
                    namePositionX: 430, namePositionY: 55, nTokens: 1, initialTokens: 1,
                    tokens: { "c0": 1 }, initialColors: { "c0": 1 },
                    connections: ["Start Arc 1", "Start Arc 3"]
                },
                {
                    id: "place 2", name: "P2_Possui_RecA", posX: 280, posY: 245,
                    namePositionX: 220, namePositionY: 205, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 2", "Start Arc 5", "Finish Arc 6", "Start Arc 7"]
                },
                {
                    id: "place 3", name: "P3_Possui_RecB", posX: 640, posY: 245,
                    namePositionX: 590, namePositionY: 205, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 4", "Start Arc 8"]
                },
                {
                    id: "place 4", name: "P4_Concluído", posX: 460, posY: 410,
                    namePositionX: 415, namePositionY: 455, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 9"]
                }
            ],
            transitions: [
                {
                    id: "transition 1", name: "T1_AlocaA", posX: 335, posY: 140,
                    namePositionX: 305, namePositionY: 110, time: 0,
                    connections: ["Finish Arc 1", "Start Arc 2"], isEnable: false
                },
                {
                    id: "transition 2", name: "T2_AlocaB", posX: 565, posY: 140,
                    namePositionX: 545, namePositionY: 110, time: 0,
                    connections: ["Finish Arc 3", "Start Arc 4"], isEnable: false
                },
                {
                    id: "transition 3", name: "T3_UsaA", posX: 170, posY: 315,
                    namePositionX: 150, namePositionY: 380, time: 0,
                    connections: ["Finish Arc 5", "Start Arc 6"], isEnable: false
                },
                {
                    id: "transition 4", name: "T4_SincronizaAB", posX: 450, posY: 305,
                    namePositionX: 410, namePositionY: 275, time: 0,
                    connections: ["Finish Arc 7", "Finish Arc 8", "Start Arc 9"], isEnable: false
                }
            ],
            arcs: [
                {
                    id: "Arc 1", name: "A1", type: "normal", start: "place 1", end: "transition 1",
                    startingPositionArc: [[438, 105, "place 1"]], endPositionArc: [[360, 155, "transition 1"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 390, y: 120 }, isEnable: false
                },
                {
                    id: "Arc 2", name: "A2", type: "normal", start: "transition 1", end: "place 2",
                    startingPositionArc: [[335, 185, "transition 1"]], endPositionArc: [[295, 225, "place 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 305, y: 205 }, isEnable: false
                },
                {
                    id: "Arc 3", name: "A3", type: "normal", start: "place 1", end: "transition 2",
                    startingPositionArc: [[482, 105, "place 1"]], endPositionArc: [[565, 155, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 530, y: 120 }, isEnable: false
                },
                {
                    id: "Arc 4", name: "A4", type: "normal", start: "transition 2", end: "place 3",
                    startingPositionArc: [[590, 185, "transition 2"]], endPositionArc: [[625, 225, "place 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 615, y: 205 }, isEnable: false
                },
                {
                    id: "Arc 5", name: "A5", type: "normal", start: "place 2", end: "transition 3",
                    startingPositionArc: [[260, 260, "place 2"]], endPositionArc: [[195, 325, "transition 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 220, y: 285 }, isEnable: false
                },
                {
                    id: "Arc 6", name: "A6", type: "normal", start: "transition 3", end: "place 2",
                    startingPositionArc: [[195, 355, "transition 3"]], endPositionArc: [[275, 270, "place 2"]],
                    intermediatePoints: [[255, 350]], weight: 1, weights: { "c0": 1 }, weightPos: { x: 255, y: 340 }, isEnable: false
                },
                {
                    id: "Arc 7", name: "A7", type: "normal", start: "place 2", end: "transition 4",
                    startingPositionArc: [[305, 255, "place 2"]], endPositionArc: [[450, 325, "transition 4"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 375, y: 285 }, isEnable: false
                },
                {
                    id: "Arc 8", name: "A8", type: "normal", start: "place 3", end: "transition 4",
                    startingPositionArc: [[615, 255, "place 3"]], endPositionArc: [[475, 325, "transition 4"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 545, y: 285 }, isEnable: false
                },
                {
                    id: "Arc 9", name: "A9", type: "normal", start: "transition 4", end: "place 4",
                    startingPositionArc: [[462, 355, "transition 4"]], endPositionArc: [[460, 385, "place 4"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 472, y: 370 }, isEnable: false
                }
            ]
        }
    },

    trafficLight: {
        name: "Semáforo Temporizado (Verde 5s, Amarelo 2s, Vermelho 4s)",
        data: {
            nPlaces: 3,
            nTransitions: 3,
            nArcs: 6,
            colors: [{ id: "c0", name: "preto", hex: "#000000" }],
            activeColorId: "c0",
            places: [
                {
                    id: "place 1", name: "Sinal Verde", posX: 250, posY: 200,
                    namePositionX: 215, namePositionY: 160, nTokens: 1, initialTokens: 1,
                    tokens: { "c0": 1 }, initialColors: { "c0": 1 },
                    connections: ["Start Arc 1", "Finish Arc 6"]
                },
                {
                    id: "place 2", name: "Sinal Amarelo", posX: 500, posY: 200,
                    namePositionX: 460, namePositionY: 160, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 2", "Start Arc 3"]
                },
                {
                    id: "place 3", name: "Sinal Vermelho", posX: 750, posY: 200,
                    namePositionX: 705, namePositionY: 160, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 4", "Start Arc 5"]
                }
            ],
            transitions: [
                {
                    id: "transition 1", name: "Tempo Verde", posX: 360, posY: 175,
                    namePositionX: 340, namePositionY: 140, time: 5,
                    connections: ["Finish Arc 1", "Start Arc 2"], isEnable: false
                },
                {
                    id: "transition 2", name: "Tempo Amarelo", posX: 615, posY: 175,
                    namePositionX: 595, namePositionY: 140, time: 2,
                    connections: ["Finish Arc 3", "Start Arc 4"], isEnable: false
                },
                {
                    id: "transition 3", name: "Tempo Vermelho", posX: 500, posY: 320,
                    namePositionX: 470, namePositionY: 380, time: 4,
                    connections: ["Finish Arc 5", "Start Arc 6"], isEnable: false
                }
            ],
            arcs: [
                {
                    id: "Arc 1", name: "A1", type: "normal", start: "place 1", end: "transition 1",
                    startingPositionArc: [[275, 200, "place 1"]], endPositionArc: [[360, 200, "transition 1"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 315, y: 190 }, isEnable: false
                },
                {
                    id: "Arc 2", name: "A2", type: "normal", start: "transition 1", end: "place 2",
                    startingPositionArc: [[385, 200, "transition 1"]], endPositionArc: [[475, 200, "place 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 430, y: 190 }, isEnable: false
                },
                {
                    id: "Arc 3", name: "A3", type: "normal", start: "place 2", end: "transition 2",
                    startingPositionArc: [[525, 200, "place 2"]], endPositionArc: [[615, 200, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 570, y: 190 }, isEnable: false
                },
                {
                    id: "Arc 4", name: "A4", type: "normal", start: "transition 2", end: "place 3",
                    startingPositionArc: [[640, 200, "transition 2"]], endPositionArc: [[725, 200, "place 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c0": 1 }, weightPos: { x: 680, y: 190 }, isEnable: false
                },
                {
                    id: "Arc 5", name: "A5", type: "normal", start: "place 3", end: "transition 3",
                    startingPositionArc: [[740, 220, "place 3"]], endPositionArc: [[525, 345, "transition 3"]],
                    intermediatePoints: [[660, 320]], weight: 1, weights: { "c0": 1 }, weightPos: { x: 620, y: 315 }, isEnable: false
                },
                {
                    id: "Arc 6", name: "A6", type: "normal", start: "transition 3", end: "place 1",
                    startingPositionArc: [[500, 345, "transition 3"]], endPositionArc: [[260, 220, "place 1"]],
                    intermediatePoints: [[350, 320]], weight: 1, weights: { "c0": 1 }, weightPos: { x: 380, y: 315 }, isEnable: false
                }
            ]
        }
    },

    coloredNet: {
        name: "Rede Colorida (Classificação de Peças Vermelhas e Azuis)",
        data: {
            nPlaces: 3,
            nTransitions: 2,
            nArcs: 4,
            colors: [
                { id: "c0", name: "preto", hex: "#000000" },
                { id: "c1", name: "vermelho", hex: "#e53e3e" },
                { id: "c2", name: "azul", hex: "#3182ce" }
            ],
            activeColorId: "c1",
            places: [
                {
                    id: "place 1", name: "Esteira de Entrada", posX: 250, posY: 250,
                    namePositionX: 200, namePositionY: 200, nTokens: 6, initialTokens: 6,
                    tokens: { "c1": 3, "c2": 3 }, initialColors: { "c1": 3, "c2": 3 },
                    connections: ["Start Arc 1", "Start Arc 3"]
                },
                {
                    id: "place 2", name: "Caixa Vermelha", posX: 650, posY: 160,
                    namePositionX: 600, namePositionY: 110, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 2"]
                },
                {
                    id: "place 3", name: "Caixa Azul", posX: 650, posY: 340,
                    namePositionX: 610, namePositionY: 390, nTokens: 0, initialTokens: 0,
                    tokens: {}, initialColors: {},
                    connections: ["Finish Arc 4"]
                }
            ],
            transitions: [
                {
                    id: "transition 1", name: "Separar Vermelho", posX: 440, posY: 135,
                    namePositionX: 410, namePositionY: 100, time: 0,
                    connections: ["Finish Arc 1", "Start Arc 2"], isEnable: false
                },
                {
                    id: "transition 2", name: "Separar Azul", posX: 440, posY: 315,
                    namePositionX: 420, namePositionY: 370, time: 0,
                    connections: ["Finish Arc 3", "Start Arc 4"], isEnable: false
                }
            ],
            arcs: [
                {
                    id: "Arc 1", name: "A1", type: "normal", start: "place 1", end: "transition 1",
                    startingPositionArc: [[270, 235, "place 1"]], endPositionArc: [[440, 160, "transition 1"]],
                    intermediatePoints: [], weight: 1, weights: { "c1": 1 }, weightPos: { x: 350, y: 190 }, isEnable: false
                },
                {
                    id: "Arc 2", name: "A2", type: "normal", start: "transition 1", end: "place 2",
                    startingPositionArc: [[465, 160, "transition 1"]], endPositionArc: [[625, 160, "place 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c1": 1 }, weightPos: { x: 545, y: 150 }, isEnable: false
                },
                {
                    id: "Arc 3", name: "A3", type: "normal", start: "place 1", end: "transition 2",
                    startingPositionArc: [[270, 265, "place 1"]], endPositionArc: [[440, 340, "transition 2"]],
                    intermediatePoints: [], weight: 1, weights: { "c2": 1 }, weightPos: { x: 350, y: 310 }, isEnable: false
                },
                {
                    id: "Arc 4", name: "A4", type: "normal", start: "transition 2", end: "place 3",
                    startingPositionArc: [[465, 340, "transition 2"]], endPositionArc: [[625, 340, "place 3"]],
                    intermediatePoints: [], weight: 1, weights: { "c2": 1 }, weightPos: { x: 545, y: 330 }, isEnable: false
                }
            ]
        }
    }
};

function loadExampleNet(key) {
    var example = PETRI_EXAMPLES[key];
    if (!example) return;

    if (arrayPlaces.length > 0 || arrayTransitions.length > 0) {
        var proceed = confirm(`Carregar o modelo "${example.name}"? As alterações não salvas serão substituídas.`);
        if (!proceed) return;
    }

    if (typeof stopAutoPlay === 'function') stopAutoPlay();
    saveState();
    loadVariables(JSON.parse(JSON.stringify(example.data)));
    selectedElement = null;
    if (typeof updateSelectionStatus === 'function') updateSelectionStatus();
    centerView();
    showToast(`Exemplo "${example.name}" carregado com sucesso!`, "success", 2500);
}
