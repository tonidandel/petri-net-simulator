// Animação dos tokens percorrendo os arcos (lugar -> transição e transição -> lugar)

var tokenAnimations = [];
const tokenAnimationDuration = 600; // ms para percorrer o arco
const tokenAnimationStagger = 90;   // ms de atraso entre tokens do mesmo arco
const tokenAnimationMaxDots = 5;    // máximo de bolinhas por cor em um arco
const tokenAnimationRadius = 5;

// Lista de pontos do arco, do ponto inicial ao final
function arcPathPoints(arc) {
    var pts = [[arc.startingPositionArc[0][0], arc.startingPositionArc[0][1]]];
    for (var p of arc.intermediatePoints) pts.push([p[0], p[1]]);
    pts.push([arc.endPositionArc[0][0], arc.endPositionArc[0][1]]);
    return pts;
}

// Cria as bolinhas de um arco. direction: "consume" (lugar -> transição) ou "produce" (transição -> lugar)
// Os arcos "Finish" saem do lugar e chegam na transição; os "Start" saem da transição e chegam no lugar.
function animateTokens(arc) {
    if (!arc || !arc.startingPositionArc || !arc.endPositionArc) return;
    var pts = arcPathPoints(arc);
    var weights = arc.weights || {};
    var colors = Object.keys(weights).filter(function (c) { return weights[c] > 0; });
    var now = Date.now();
    var i = 0;
    colors.forEach(function (c) {
        var n = Math.min(weights[c], tokenAnimationMaxDots);
        for (var k = 0; k < n; k++) {
            tokenAnimations.push({
                points: pts,
                color: colorHex(c),
                start: now + (i++) * tokenAnimationStagger
            });
        }
    });
}

function pointAlongPath(points, t) {
    var lengths = [], total = 0;
    for (var i = 1; i < points.length; i++) {
        var l = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
        lengths.push(l);
        total += l;
    }
    var d = t * total;
    for (var j = 0; j < lengths.length; j++) {
        if (d <= lengths[j] || j === lengths.length - 1) {
            var f = lengths[j] === 0 ? 1 : Math.min(1, d / lengths[j]);
            return [
                points[j][0] + (points[j + 1][0] - points[j][0]) * f,
                points[j][1] + (points[j + 1][1] - points[j][1]) * f
            ];
        }
        d -= lengths[j];
    }
    return points[points.length - 1];
}

function drawTokenAnimations() {
    if (tokenAnimations.length === 0) return;
    var now = Date.now();
    var prevFill = ctx.fillStyle, prevStroke = ctx.strokeStyle, prevWidth = ctx.lineWidth;
    tokenAnimations = tokenAnimations.filter(function (a) {
        return now - a.start < tokenAnimationDuration;
    });
    for (var a of tokenAnimations) {
        var elapsed = now - a.start;
        if (elapsed < 0) continue; // ainda aguardando
        var t = elapsed / tokenAnimationDuration;
        t = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // ease in-out
        var pos = pointAlongPath(a.points, t);
        ctx.beginPath();
        ctx.arc(pos[0], pos[1], tokenAnimationRadius, 0, 2 * Math.PI);
        ctx.fillStyle = a.color;
        ctx.fill();
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.closePath();
    }
    ctx.fillStyle = prevFill;
    ctx.strokeStyle = prevStroke;
    ctx.lineWidth = prevWidth;
}
