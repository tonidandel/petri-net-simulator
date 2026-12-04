// Exportação da Rede de Petri como imagem PNG em alta resolução

function exportPNG() {
    if (arrayPlaces.length === 0 && arrayTransitions.length === 0) {
        showToast("A rede está vazia para exportar", "warning", 2000);
        return;
    }

    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    arrayPlaces.forEach(p => {
        minX = Math.min(minX, p.posX - radius - 25);
        maxX = Math.max(maxX, p.posX + radius + 25);
        minY = Math.min(minY, p.posY - radius - 35);
        maxY = Math.max(maxY, p.posY + radius + 25);
    });

    arrayTransitions.forEach(t => {
        minX = Math.min(minX, t.posX - 25);
        maxX = Math.max(maxX, t.posX + transitionWidth + 25);
        minY = Math.min(minY, t.posY - 35);
        maxY = Math.max(maxY, t.posY + transitionHeigth + 35);
    });

    arrayArcs.forEach(a => {
        if (a.startingPositionArc && a.startingPositionArc[0]) {
            minX = Math.min(minX, a.startingPositionArc[0][0]);
            maxX = Math.max(maxX, a.startingPositionArc[0][0]);
            minY = Math.min(minY, a.startingPositionArc[0][1]);
            maxY = Math.max(maxY, a.startingPositionArc[0][1]);
        }
        if (a.endPositionArc && a.endPositionArc[0]) {
            minX = Math.min(minX, a.endPositionArc[0][0]);
            maxX = Math.max(maxX, a.endPositionArc[0][0]);
            minY = Math.min(minY, a.endPositionArc[0][1]);
            maxY = Math.max(maxY, a.endPositionArc[0][1]);
        }
        (a.intermediatePoints || []).forEach(pt => {
            minX = Math.min(minX, pt[0]);
            maxX = Math.max(maxX, pt[0]);
            minY = Math.min(minY, pt[1]);
            maxY = Math.max(maxY, pt[1]);
        });
    });

    const padding = 50;
    minX = Math.max(0, minX - padding);
    minY = Math.max(0, minY - padding);
    maxX += padding;
    maxY += padding;

    const width = Math.max(300, maxX - minX);
    const height = Math.max(200, maxY - minY);

    const exportCanvas = document.createElement('canvas');
    const scaleFactor = 2; // Alta resolução
    exportCanvas.width = width * scaleFactor;
    exportCanvas.height = height * scaleFactor;
    const exportCtx = exportCanvas.getContext('2d');

    exportCtx.scale(scaleFactor, scaleFactor);
    exportCtx.fillStyle = '#ffffff';
    exportCtx.fillRect(0, 0, width, height);

    // Translada para desenhar o recorte selecionado
    exportCtx.translate(-minX, -minY);

    var originalCtx = ctx;
    ctx = exportCtx;
    var prevDark = (typeof isDarkMode !== 'undefined') ? isDarkMode : false;
    isDarkMode = false; // Garante que a exportação tenha fundo branco padrão acadêmico e traços pretos nítidos

    try {
        // Redesenha todos os componentes da rede no contexto de exportação
        renderElementsOnly();
    } catch (err) {
        console.error("Erro na exportação da imagem:", err);
    } finally {
        isDarkMode = prevDark;
        ctx = originalCtx;
    }

    var link = document.createElement('a');
    link.download = `rede-de-petri-${new Date().toISOString().slice(0, 10)}.png`;
    link.href = exportCanvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Rede exportada como PNG com sucesso!", "success", 2000);
}
