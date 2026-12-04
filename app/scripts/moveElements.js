// movendo o arco \

function adjustedPositionArc(arc, mouseX, mouseY, posCenterX, posCenterY, type) {

    var point = arc.substring(0, arc.indexOf(' '));
    var arcId = `${arc.substring(arc.indexOf(' ') + 1)}`;
    var arcIndex = null;

    for (var i = 0; i < arrayArcs.length; i++) {
        if (arcId == arrayArcs[i].id) {
            arcIndex = i;
            break;
        }
    }

    // Se o arco ainda está sendo desenhado (não foi finalizado e adicionado ao arrayArcs), ignora o ajuste
    if (arcIndex === null || !arrayArcs[arcIndex]) {
        return;
    }

    var nPointsIntermediate = arrayArcs[arcIndex].intermediatePoints.length;

    if (point == "Start") {

        if (nPointsIntermediate == 0) {
            var arcPosFinalX = arrayArcs[arcIndex].endPositionArc[0][0];
            var arcPosFinalY = arrayArcs[arcIndex].endPositionArc[0][1];
        }
        else if (nPointsIntermediate > 0) {
            var arcPosFinalX = arrayArcs[arcIndex].intermediatePoints[0][0];
            var arcPosFinalY = arrayArcs[arcIndex].intermediatePoints[0][1];
        }

        if (type == "place") {
            var distance = Math.sqrt(Math.pow(arcPosFinalX - posCenterX,2) + Math.pow(arcPosFinalY - posCenterY,2));
            var shortestDistanceX = posCenterX + (distance === 0 ? 0 : ((arcPosFinalX - posCenterX)/distance) * radius);
            var shortestDistanceY = posCenterY + (distance === 0 ? 0 : ((arcPosFinalY - posCenterY)/distance) * radius);
        }

        else if (type == "transition") {
            var shortestDistanceX = Math.max(posCenterX, Math.min(arcPosFinalX, posCenterX + transitionWidth));
            var shortestDistanceY = Math.max(posCenterY, Math.min(arcPosFinalY, posCenterY + transitionHeigth));
        }
        arrayArcs[arcIndex].startingPositionArc[0][0] = shortestDistanceX;
        arrayArcs[arcIndex].startingPositionArc[0][1] = shortestDistanceY;
    }

    else if (point == "Finish") {

        if (nPointsIntermediate == 0) {
            var arcPosFinalX = arrayArcs[arcIndex].startingPositionArc[0][0];
            var arcPosFinalY = arrayArcs[arcIndex].startingPositionArc[0][1];
        }

        else if (nPointsIntermediate > 0) {
            var arcPosFinalX = arrayArcs[arcIndex].intermediatePoints[nPointsIntermediate - 1][0];
            var arcPosFinalY = arrayArcs[arcIndex].intermediatePoints[nPointsIntermediate - 1][1];
        }
          
        if (type == "place") {
            var distance = Math.sqrt(Math.pow(arcPosFinalX - posCenterX,2) + Math.pow(arcPosFinalY - posCenterY,2));
            var shortestDistanceX = posCenterX + (distance === 0 ? 0 : ((arcPosFinalX - posCenterX)/distance) * radius);
            var shortestDistanceY = posCenterY + (distance === 0 ? 0 : ((arcPosFinalY - posCenterY)/distance) * radius);
        }

        else if (type == "transition") {
            var shortestDistanceX = Math.max(posCenterX, Math.min(arcPosFinalX, posCenterX + transitionWidth));
            var shortestDistanceY = Math.max(posCenterY, Math.min(arcPosFinalY, posCenterY + transitionHeigth));
        }

        arrayArcs[arcIndex].endPositionArc[0][0] = shortestDistanceX;
        arrayArcs[arcIndex].endPositionArc[0][1] = shortestDistanceY;
   
    }
}

function adjustedPositionArcPlace (mouseX, mouseY, posX, posY) {

    const dx = mouseX - posX;
    const dy = mouseY - posY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const adjustedX = posX + (distance === 0 ? 0 : (dx / distance) * radius);
    const adjustedY = posY + (distance === 0 ? 0 : (dy / distance) * radius);

    return [adjustedX, adjustedY];

}

function trianglePointsCalculation (startX, startY, endX, endY) {

        var angle = Math.atan2(endY - startY, endX - startX);

        var pointX1 = endX - triangleSize * Math.cos(angle - Math.PI / 6);
        var pointY1 = endY - triangleSize * Math.sin(angle - Math.PI / 6);
        var pointX2 = endX - triangleSize * Math.cos(angle + Math.PI / 6);
        var pointY2 = endY - triangleSize * Math.sin(angle + Math.PI / 6);

        return [pointX1, pointY1, pointX2, pointY2];

}

function centerCircle (initialX, initialY, finalX, finalY) {
    var dist = Math.sqrt(Math.pow(finalX - initialX,2) + Math.pow(finalY - initialY,2));
    if (dist === 0) return [finalX, finalY];
    var x = finalX - radiusPointInhArc * (finalX - initialX) / dist;
    var y = finalY - radiusPointInhArc * (finalY - initialY) / dist;

    return [x, y];
}
