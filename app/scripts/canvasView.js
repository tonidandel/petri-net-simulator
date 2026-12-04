// Controle de Navegação do Canvas: Zoom, Pan, Grade e Ajuste de Visão

var zoom = 1;
var panX = 0;
var panY = 0;
var isPanning = false;
var panStartX = 0;
var panStartY = 0;
var showGrid = true;
var snapToGrid = false;
const gridSize = 25;
const minZoom = 0.25;
const maxZoom = 3.0;

function toWorldCoords(screenX, screenY) {
    return {
        x: (screenX - panX) / zoom,
        y: (screenY - panY) / zoom
    };
}

function toScreenCoords(worldX, worldY) {
    return {
        x: worldX * zoom + panX,
        y: worldY * zoom + panY
    };
}

function snapCoord(val) {
    if (!snapToGrid) return val;
    return Math.round(val / gridSize) * gridSize;
}

function setZoomLevel(newZoom, pivotScreenX = canvas.width / 2, pivotScreenY = canvas.height / 2) {
    newZoom = Math.min(Math.max(newZoom, minZoom), maxZoom);
    if (newZoom === zoom) return;

    // Ajusta pan para manter o ponto do mouse fixo durante o zoom
    var world = toWorldCoords(pivotScreenX, pivotScreenY);
    panX = pivotScreenX - world.x * newZoom;
    panY = pivotScreenY - world.y * newZoom;
    zoom = newZoom;

    updateZoomDisplay();
}

function zoomIn() {
    setZoomLevel(zoom * 1.2);
}

function zoomOut() {
    setZoomLevel(zoom / 1.2);
}

function resetZoom() {
    zoom = 1;
    panX = 0;
    panY = 0;
    updateZoomDisplay();
    showToast("Visualização redefinida (100%)", "info", 1500);
}

function centerView() {
    if (arrayPlaces.length === 0 && arrayTransitions.length === 0) {
        resetZoom();
        return;
    }

    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    arrayPlaces.forEach(p => {
        minX = Math.min(minX, p.posX - radius);
        maxX = Math.max(maxX, p.posX + radius);
        minY = Math.min(minY, p.posY - radius);
        maxY = Math.max(maxY, p.posY + radius);
    });
    arrayTransitions.forEach(t => {
        minX = Math.min(minX, t.posX);
        maxX = Math.max(maxX, t.posX + transitionWidth);
        minY = Math.min(minY, t.posY);
        maxY = Math.max(maxY, t.posY + transitionHeigth);
    });

    var netWidth = Math.max(maxX - minX, 100);
    var netHeight = Math.max(maxY - minY, 100);
    var padding = 80;

    var targetZoom = Math.min(
        (canvas.width - padding * 2) / netWidth,
        (canvas.height - padding * 2) / netHeight,
        1.5
    );
    targetZoom = Math.max(targetZoom, 0.4);

    var centerX = (minX + maxX) / 2;
    var centerY = (minY + maxY) / 2;

    zoom = targetZoom;
    panX = canvas.width / 2 - centerX * zoom;
    panY = canvas.height / 2 - centerY * zoom;

    updateZoomDisplay();
    showToast("Rede centralizada na tela", "info", 1500);
}

function toggleGrid() {
    showGrid = !showGrid;
    var btn = document.getElementById('buttonToggleGrid');
    if (btn) {
        btn.classList.toggle('active', showGrid);
    }
    showToast(showGrid ? "Grade ativada" : "Grade desativada", "info", 1500);
}

function toggleSnap() {
    snapToGrid = !snapToGrid;
    var btn = document.getElementById('buttonToggleSnap');
    if (btn) {
        btn.classList.toggle('active', snapToGrid);
    }
    showToast(snapToGrid ? "Alinhamento à grade ativado (Snap)" : "Alinhamento à grade desativado", "info", 1500);
}

function updateZoomDisplay() {
    var badge = document.getElementById('zoomDisplay');
    if (badge) {
        badge.textContent = `${Math.round(zoom * 100)}%`;
    }
}

function drawCanvasGrid() {
    if (!showGrid) return;

    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = (typeof isDarkMode !== 'undefined' && isDarkMode) ? '#334155' : '#e2e8f0';

    var step = gridSize * zoom;
    var startX = panX % step;
    var startY = panY % step;

    ctx.beginPath();
    for (var x = startX; x < canvas.width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
    }
    for (var y = startY; y < canvas.height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
    }
    ctx.stroke();
    ctx.restore();
}
