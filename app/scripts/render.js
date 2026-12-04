function getThemeColors() {
    var dark = (typeof isDarkMode !== 'undefined' && isDarkMode);
    return {
        text: dark ? '#f8fafc' : '#000000',
        stroke: dark ? '#e2e8f0' : '#000000',
        transitionFill: dark ? '#cbd5e1' : '#000000',
        ghostPlace: dark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(0, 0, 0, 0.2)',
        ghostTransition: dark ? 'rgba(255, 255, 255, 0.75)' : 'rgba(0, 0, 0, 0.8)'
    };
}

function drawPlaceTokens(place) {
    var prevFill = ctx.fillStyle;
    var tc = getThemeColors();
    var entries = Object.keys(place.tokens || {}).filter(function (k) { return place.tokens[k] > 0; });
    var lineHeight = 12;
    var fontSize = entries.length > 1 ? 11 : sizeFontName;
    ctx.font = `${fontSize}px Arial`;
    if (entries.length === 0) entries = [null];
    var startY = place.posY + (fontSize - 5) / 2 - (entries.length - 1) * lineHeight / 2;
    entries.forEach(function (colorId, i) {
        var text = colorId === null ? "0" : String(place.tokens[colorId]);
        ctx.fillStyle = colorId === null ? tc.text : colorHex(colorId);
        var w = ctx.measureText(text).width;
        ctx.fillText(text, place.posX - w / 2, startY + i * lineHeight);
    });
    ctx.font = `${sizeFontName}px Arial`;
    ctx.fillStyle = prevFill;
}

function drawArcLabel(arc) {
    var prevFill = ctx.fillStyle;
    var x = arc.weightPos.x;
    for (var seg of arcLabelSegments(arc)) {
        ctx.fillStyle = seg.color;
        ctx.fillText(seg.text, x, arc.weightPos.y);
        x += ctx.measureText(seg.text).width;
    }
    ctx.fillStyle = prevFill;
}

function renderSelectionHighlight() {
    if (!selectedElement || !selectedElement.item) return;

    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0284c7'; // Azul ciano vibrante

    if (selectedElement.type === 'place') {
        var p = selectedElement.item;
        ctx.beginPath();
        ctx.arc(p.posX, p.posY, radius + 5, 0, 2 * Math.PI);
        ctx.stroke();
    }
    else if (selectedElement.type === 'transition') {
        var t = selectedElement.item;
        ctx.beginPath();
        ctx.strokeRect(t.posX - 4, t.posY - 4, transitionWidth + 8, transitionHeigth + 8);
    }
    else if (selectedElement.type === 'arc') {
        var a = selectedElement.item;
        if (a.startingPositionArc && a.startingPositionArc[0] && a.endPositionArc && a.endPositionArc[0]) {
            ctx.beginPath();
            ctx.moveTo(a.startingPositionArc[0][0], a.startingPositionArc[0][1]);
            for (var pt of a.intermediatePoints) {
                ctx.lineTo(pt[0], pt[1]);
            }
            ctx.lineTo(a.endPositionArc[0][0], a.endPositionArc[0][1]);
            ctx.lineWidth = 5;
            ctx.strokeStyle = 'rgba(2, 132, 199, 0.4)';
            ctx.stroke();
        }
    }
    ctx.restore();
}

function renderElementsOnly() {
    var tc = getThemeColors();
    ctx.font = `${sizeFontName}px Arial`;
    ctx.fillStyle = tc.text;
    ctx.strokeStyle = tc.stroke;
    ctx.lineWidth = 1;

    // Desenhando o lugar
    for (var place of arrayPlaces) {  
        ctx.beginPath();
        ctx.strokeStyle = tc.stroke;
        ctx.arc(place.posX, place.posY, radius, 0, 2 * Math.PI);
        ctx.fillStyle = tc.text;
        ctx.fillText(place.name, place.namePositionX, place.namePositionY);
        drawPlaceTokens(place);
        ctx.closePath();
        ctx.stroke();
    }

    // Desenhando a transição
    for (var transition of arrayTransitions) {  
        ctx.beginPath();
        ctx.rect(transition.posX, transition.posY, transitionWidth, transitionHeigth);

        if (transition.isFiring) {
            ctx.fillStyle = 'orange';
        }
        else if (transition.isEnable && simulation) {
            ctx.fillStyle = 'red';
        }
        else {
            ctx.fillStyle = tc.transitionFill;   
        }
        ctx.fill();
        ctx.closePath();
        ctx.fillStyle = tc.text; 
        ctx.fillText(transition.name, transition.namePositionX, transition.namePositionY); 

        // Desenhar tempo da transição abaixo do elemento
        var timeText = "";
        if (transition.isFiring && transition.remainingTime !== undefined) {
            timeText = `${transition.remainingTime.toFixed(1)}s`;
        } else {
            timeText = `${transition.time || 0}s`;
        }
        var textWidthTime = ctx.measureText(timeText).width;
        var timeX = transition.posX + transitionWidth / 2 - textWidthTime / 2;
        var timeY = transition.posY + transitionHeigth + 18;

        if (transition.isFiring) {
            ctx.fillStyle = 'darkorange';
        } else {
            ctx.fillStyle = tc.text;
        }
        ctx.fillText(timeText, timeX, timeY);
        ctx.fillStyle = tc.text;

        transition.timePos = { x: timeX, y: timeY, width: textWidthTime, height: sizeFontName };
    }  

    // Desenhando o arco
    for (var arc of arrayArcs) {
        ctx.beginPath();
        ctx.strokeStyle = tc.stroke;
        ctx.moveTo(arc.startingPositionArc[0][0], arc.startingPositionArc[0][1]);
        
        for (var points of arc.intermediatePoints) {
            ctx.lineTo(points[0], points[1]);
        }
        ctx.lineTo(arc.endPositionArc[0][0], arc.endPositionArc[0][1]);
        ctx.stroke();
        ctx.closePath();
              
        for (var points of arc.intermediatePoints) {
            ctx.beginPath();
            ctx.fillStyle = tc.stroke;
            ctx.arc(points[0], points[1], radiusPointArc, 0, 2 * Math.PI);
            ctx.fill();
            ctx.closePath();
        }

        // Desenhar a ponta do arco (triângulo ou círculo inibidor)
        var nPointsIntermediate = arc.intermediatePoints.length;
        var trianglePoints;

        if (nPointsIntermediate == 0) {
            trianglePoints = trianglePointsCalculation(arc.startingPositionArc[0][0], arc.startingPositionArc[0][1], arc.endPositionArc[0][0], arc.endPositionArc[0][1]);
        }
        else if (nPointsIntermediate > 0) {
            trianglePoints = trianglePointsCalculation(arc.intermediatePoints[nPointsIntermediate - 1][0], arc.intermediatePoints[nPointsIntermediate - 1][1], arc.endPositionArc[0][0], arc.endPositionArc[0][1]);
        }
        
        var A = { x: arc.endPositionArc[0][0], y: arc.endPositionArc[0][1] };
        var B = { x: trianglePoints[0], y: trianglePoints[1] };
        var C = { x: trianglePoints[2], y: trianglePoints[3] };
        
        var pointsWeigth = pointsWeigthCalculation(A, B);        
        arc.weightPos.x = pointsWeigth.x;
        arc.weightPos.y = pointsWeigth.y;
        ctx.beginPath();
        drawArcLabel(arc);

        if (arc.type == "normal") {   
            ctx.fillStyle = tc.stroke;
            ctx.moveTo(A.x, A.y);
            ctx.lineTo(B.x, B.y);
            ctx.lineTo(C.x, C.y);   
            ctx.fill();
            ctx.closePath();
        }
        else if (arc.type == "inhibitor") {
            ctx.fillStyle = tc.stroke;
            ctx.beginPath();
            drawArcLabel(arc);
            var circleXY;
            if (nPointsIntermediate == 0) {
                circleXY = centerCircle(arc.startingPositionArc[0][0], arc.startingPositionArc[0][1], arc.endPositionArc[0][0], arc.endPositionArc[0][1]);
            }
            else if (nPointsIntermediate > 0) {
                circleXY = centerCircle(arc.intermediatePoints[nPointsIntermediate - 1][0], arc.intermediatePoints[nPointsIntermediate - 1][1], arc.endPositionArc[0][0], arc.endPositionArc[0][1]);
            }
            ctx.arc(circleXY[0], circleXY[1], radiusPointInhArc, 0, 2 * Math.PI);
            ctx.fill();
            ctx.closePath();
        }
    }
}

function drawInProgressArc() {
    if (drawArc == true && startingPositionArc.length > 0 && endPositionArc.length == 0) {
        var tc = getThemeColors();
        ctx.beginPath();
        ctx.strokeStyle = tc.stroke;
        ctx.fillStyle = tc.stroke;
        ctx.moveTo(startX, startY);
        for (var points of intermediatePoints) {
            ctx.lineTo(points[0], points[1]);
        }
        ctx.lineTo(finalX, finalY);
        ctx.stroke();
        ctx.closePath();

        for (var points of intermediatePoints) {
            ctx.beginPath();
            ctx.arc(points[0], points[1], radiusPointArc, 0, 2 * Math.PI);
            ctx.fill();
            ctx.closePath();
        }

        var nPointsIntermediate = intermediatePoints.length;
        if (arcType == "normal") {
            var trianglePoints;
            if (nPointsIntermediate == 0) {
                trianglePoints = trianglePointsCalculation(startX, startY, finalX, finalY);
            }
            else if (nPointsIntermediate > 0) {
                trianglePoints = trianglePointsCalculation(intermediatePoints[nPointsIntermediate - 1][0], intermediatePoints[nPointsIntermediate - 1][1], finalX, finalY);
            }      
            ctx.beginPath();
            ctx.moveTo(finalX, finalY);
            ctx.lineTo(trianglePoints[0], trianglePoints[1]);
            ctx.lineTo(trianglePoints[2], trianglePoints[3]);
        }
        else if (arcType == "inhibitor") {
            var circleXY;
            if (nPointsIntermediate == 0) {
                circleXY = centerCircle(startX, startY, finalX, finalY);
            }
            else if (nPointsIntermediate > 0) {
                circleXY = centerCircle(intermediatePoints[nPointsIntermediate - 1][0], intermediatePoints[nPointsIntermediate - 1][1], finalX, finalY);
            }
            ctx.beginPath();
            ctx.arc(circleXY[0], circleXY[1], radiusPointInhArc, 0, 2 * Math.PI);
        }
        ctx.closePath();
        ctx.fill();
    }
}

function drawMovingGhosts() {
    var tc = getThemeColors();
    if (isMovingPlace) {
        ctx.beginPath();
        ctx.fillStyle = tc.ghostPlace;
        ctx.strokeStyle = tc.stroke;
        ctx.arc(mouseMoveX, mouseMoveY, radius, 0, 2 * Math.PI);
        ctx.stroke();
        ctx.fill();
        ctx.closePath();
    }
    if (isMovingTransition) {
        ctx.beginPath();
        ctx.fillStyle = tc.ghostTransition;
        ctx.rect(mouseMoveX - transitionWidth / 2, mouseMoveY - transitionHeigth / 2, transitionWidth, transitionHeigth);
        ctx.fill();
        ctx.closePath();
    }
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Desenha grade de fundo
    if (typeof drawCanvasGrid === 'function') {
        drawCanvasGrid();
    }

    ctx.save();
    if (typeof panX !== 'undefined' && typeof zoom !== 'undefined') {
        ctx.translate(panX, panY);
        ctx.scale(zoom, zoom);
    }

    renderSelectionHighlight();
    renderElementsOnly();
    drawInProgressArc();
    drawMovingGhosts();
    drawTokenAnimations();

    ctx.restore();
}






    
