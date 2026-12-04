// Modal Interativo de Propriedades dos Elementos (Lugar, Transição, Arco)

var editingElement = null; // { type: 'place' | 'transition' | 'arc', target: object }

function openPropertyModal(type, target) {
    editingElement = { type: type, target: target };
    var modal = document.getElementById('propertyModal');
    var title = document.getElementById('modalTitle');
    var body = document.getElementById('modalBody');

    if (!modal || !title || !body) return;

    if (type === 'place') {
        title.textContent = `Editar Lugar: ${target.name}`;
        var colorsHtml = '';
        colorSet.forEach(c => {
            var count = (target.tokens && target.tokens[c.id]) ? target.tokens[c.id] : 0;
            colorsHtml += `
                <div class="color-token-row">
                    <span class="color-indicator" style="background-color: ${c.hex}"></span>
                    <span class="color-token-name">${c.name}</span>
                    <div class="counter-control">
                        <button type="button" class="btn-counter" onclick="adjustModalToken('${c.id}', -1)">-</button>
                        <input type="number" id="token_count_${c.id}" class="counter-input" min="0" value="${count}" onchange="setModalToken('${c.id}', this.value)">
                        <button type="button" class="btn-counter" onclick="adjustModalToken('${c.id}', 1)">+</button>
                    </div>
                </div>
            `;
        });

        body.innerHTML = `
            <div class="modal-form-group">
                <label for="modalPlaceName">Nome / Identificador:</label>
                <input type="text" id="modalPlaceName" class="modal-input" value="${target.name}">
            </div>
            <div class="modal-form-group">
                <label>Fichas por Cor:</label>
                <div class="modal-token-list">${colorsHtml}</div>
            </div>
        `;
    }
    else if (type === 'transition') {
        title.textContent = `Editar Transição: ${target.name}`;
        body.innerHTML = `
            <div class="modal-form-group">
                <label for="modalTransitionName">Nome / Identificador:</label>
                <input type="text" id="modalTransitionName" class="modal-input" value="${target.name}">
            </div>
            <div class="modal-form-group">
                <label for="modalTransitionTime">Tempo de Disparo (segundos):</label>
                <input type="number" id="modalTransitionTime" class="modal-input" step="0.5" min="0" value="${target.time || 0}">
                <small class="modal-help-text">0s = Disparo imediato manual. >0s = Disparo temporizado automático.</small>
            </div>
        `;
    }
    else if (type === 'arc') {
        title.textContent = `Editar Arco: ${target.id}`;
        var weightsHtml = '';
        colorSet.forEach(c => {
            var weight = (target.weights && target.weights[c.id]) ? target.weights[c.id] : 0;
            weightsHtml += `
                <div class="color-token-row">
                    <span class="color-indicator" style="background-color: ${c.hex}"></span>
                    <span class="color-token-name">${c.name}</span>
                    <div class="counter-control">
                        <button type="button" class="btn-counter" onclick="adjustModalWeight('${c.id}', -1)">-</button>
                        <input type="number" id="weight_count_${c.id}" class="counter-input" min="0" value="${weight}" onchange="setModalWeight('${c.id}', this.value)">
                        <button type="button" class="btn-counter" onclick="adjustModalWeight('${c.id}', 1)">+</button>
                    </div>
                </div>
            `;
        });

        body.innerHTML = `
            <div class="modal-form-group">
                <label for="modalArcType">Tipo de Arco:</label>
                <select id="modalArcType" class="modal-input">
                    <option value="normal" ${target.type === 'normal' ? 'selected' : ''}>Normal</option>
                    <option value="inhibitor" ${target.type === 'inhibitor' ? 'selected' : ''}>Inibidor</option>
                </select>
            </div>
            <div class="modal-form-group">
                <label>Pesos por Cor:</label>
                <div class="modal-token-list">${weightsHtml}</div>
            </div>
        `;
    }

    modal.classList.add('modal-open');
    var firstInput = modal.querySelector('input');
    if (firstInput) {
        firstInput.focus();
        if (firstInput.select) firstInput.select();
    }
}

function adjustModalToken(colorId, delta) {
    var input = document.getElementById(`token_count_${colorId}`);
    if (input) {
        var current = Math.max(0, parseInt(input.value, 10) || 0);
        input.value = Math.max(0, current + delta);
    }
}

function setModalToken(colorId, val) {
    var input = document.getElementById(`token_count_${colorId}`);
    if (input) {
        input.value = Math.max(0, parseInt(val, 10) || 0);
    }
}

function adjustModalWeight(colorId, delta) {
    var input = document.getElementById(`weight_count_${colorId}`);
    if (input) {
        var current = Math.max(0, parseInt(input.value, 10) || 0);
        input.value = Math.max(0, current + delta);
    }
}

function setModalWeight(colorId, val) {
    var input = document.getElementById(`weight_count_${colorId}`);
    if (input) {
        input.value = Math.max(0, parseInt(val, 10) || 0);
    }
}

function savePropertyModal() {
    if (!editingElement) return;
    saveState();
    var target = editingElement.target;

    if (editingElement.type === 'place') {
        var nameInput = document.getElementById('modalPlaceName');
        if (nameInput && nameInput.value.trim() !== '') {
            target.name = nameInput.value.trim();
        }

        var newTokens = {};
        colorSet.forEach(c => {
            var input = document.getElementById(`token_count_${c.id}`);
            var count = input ? parseInt(input.value, 10) || 0 : 0;
            if (count > 0) {
                newTokens[c.id] = count;
            }
        });
        target.tokens = newTokens;
        target.initialColors = JSON.parse(JSON.stringify(newTokens));
        syncPlace(target);
        if (typeof showToast === 'function') showToast(`Lugar ${target.name} atualizado`, "success", 1500);
    }
    else if (editingElement.type === 'transition') {
        var nameInput = document.getElementById('modalTransitionName');
        var timeInput = document.getElementById('modalTransitionTime');
        if (nameInput && nameInput.value.trim() !== '') {
            target.name = nameInput.value.trim();
        }
        if (timeInput) {
            target.time = Math.max(0, parseFloat(timeInput.value) || 0);
        }
        if (typeof showToast === 'function') showToast(`Transição ${target.name} atualizada`, "success", 1500);
    }
    else if (editingElement.type === 'arc') {
        var typeSelect = document.getElementById('modalArcType');
        if (typeSelect) {
            target.type = typeSelect.value;
        }

        var newWeights = {};
        colorSet.forEach(c => {
            var input = document.getElementById(`weight_count_${c.id}`);
            var weight = input ? parseInt(input.value, 10) || 0 : 0;
            if (weight > 0) {
                newWeights[c.id] = weight;
            }
        });
        // Se nenhum peso configurado, mantém pelo menos 1 na cor inicial da paleta
        if (Object.keys(newWeights).length === 0) {
            var fallbackColorId = (colorSet && colorSet.length > 0) ? colorSet[0].id : DEFAULT_COLOR_ID;
            newWeights[fallbackColorId] = 1;
        }
        target.weights = newWeights;
        syncArc(target);
        if (typeof showToast === 'function') showToast(`Arco atualizado`, "success", 1500);
    }

    if (typeof updateSelectionStatus === 'function') updateSelectionStatus();
    closePropertyModal();
}

function closePropertyModal() {
    var modal = document.getElementById('propertyModal');
    if (modal) {
        modal.classList.remove('modal-open');
    }
    editingElement = null;
}

// Suporte a salvar com Enter e fechar com Escape dentro do modal
document.addEventListener('keydown', (event) => {
    if (!editingElement) return;
    if (event.key === 'Enter') {
        event.preventDefault();
        savePropertyModal();
    } else if (event.key === 'Escape') {
        event.preventDefault();
        closePropertyModal();
    }
});
