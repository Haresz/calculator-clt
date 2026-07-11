// main.js
import { CalculatorService } from './calculator.js';

// DOM References
const masterGradeSelect = document.getElementById('masterGrade');
const customGradeCollapseEl = document.getElementById('customGradeSettings');
const totalLayersInput = document.getElementById('totalLayers');
const layerBuilder = document.getElementById('layerBuilder');
const calculateBtn = document.getElementById('calculateBtn');
const resultsDashboard = document.getElementById('resultsDashboard');
const analyticalMethodSelect = document.getElementById('analyticalMethod');
const gammaColumns = document.querySelectorAll('.gamma-col');
const gammaWarning = document.getElementById('gammaWarning');
const settingsForm = document.getElementById('settingsForm');
const validationModal = new bootstrap.Modal(document.getElementById('validationModal'));

// Inisialisasi UI (Bootstrap Collapse)
const customGradeBsCollapse = new bootstrap.Collapse(customGradeCollapseEl, { toggle: false });

masterGradeSelect.addEventListener('change', (e) => {
    if (e.target.value === 'custom') {
        customGradeBsCollapse.show();
    } else {
        customGradeBsCollapse.hide();
    }
    renderLayers();
});

function updateGammaVisibility() {
    const isGamma = analyticalMethodSelect.value === 'gamma';
    gammaColumns.forEach(col => {
        col.classList.toggle('d-none', !isGamma);
    });
}
analyticalMethodSelect.addEventListener('change', () => {
    updateLayerOptions();
});

function updateLayerOptions() {
    const method = analyticalMethodSelect.value;
    const options = method === 'gamma' ? [3, 5] : [3, 5, 7, 9];
    const currentVal = parseInt(totalLayersInput.value);
    totalLayersInput.innerHTML = '';
    options.forEach(val => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        totalLayersInput.appendChild(opt);
    });
    if (options.includes(currentVal)) {
        totalLayersInput.value = currentVal;
    } else {
        totalLayersInput.value = options[0];
    }
    renderLayers();
}

//Render Layer Form 
function renderLayers() {
    const count = parseInt(totalLayersInput.value) || 0;
    const currentMasterGrade = masterGradeSelect.value;

    layerBuilder.innerHTML = '';

    for (let i = 1; i <= count; i++) {
        const isVertical = i % 2 === 0;
        const angle = isVertical ? '90' : '0';

        const mgp10Selected = currentMasterGrade === 'mgp10' ? 'selected' : '';
        const mgp12Selected = currentMasterGrade === 'mgp12' ? 'selected' : '';
        const customSelected = currentMasterGrade === 'custom' ? 'selected' : '';

        const card = document.createElement('div');
        card.className = 'card layer-card';
        card.innerHTML = `
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <span class="badge bg-primary rounded-pill fs-6">Layer ${i}</span>
                    <div class="input-group input-group-sm" style="width: 200px;">
                        <span class="input-group-text bg-light border-end-0 text-muted">Thickness</span>
                        <input type="number" class="form-control border-start-0 text-end layer-thickness" value="35" min="1">
                        <span class="input-group-text bg-light text-muted">mm</span>
                    </div>
                </div>
                <div class="row g-2">
                    <div class="col-6">
                        <label class="form-label small text-muted">Material</label>
                        <select class="form-select form-select-sm layer-material">
                            <option value="mgp10" ${mgp10Selected}>MGP10</option>
                            <option value="mgp12" ${mgp12Selected}>MGP12</option>
                            <option value="custom" ${customSelected}>Custom</option>
                        </select>
                    </div>
                    <div class="col-6">
                        <label class="form-label small text-muted">Grain Angle</label>
                        <div class="btn-group w-100" role="group">
                            <input type="radio" class="btn-check" name="angle${i}" id="angle${i}a" value="0" ${angle === '0' ? 'checked' : ''}>
                            <label class="btn btn-outline-secondary btn-sm" for="angle${i}a">0°</label>
                            <input type="radio" class="btn-check" name="angle${i}" id="angle${i}b" value="90" ${angle === '90' ? 'checked' : ''}>
                            <label class="btn btn-outline-secondary btn-sm" for="angle${i}b">90°</label>
                        </div>
                    </div>
                </div>
            </div>
        `;
        layerBuilder.appendChild(card);
    }
}

totalLayersInput.addEventListener('input', renderLayers);

function markResultsStale() {
    if (!resultsDashboard.classList.contains('d-none')) {
        resultsDashboard.classList.add('stale-state');
    }
}
settingsForm.addEventListener('input', markResultsStale);
layerBuilder.addEventListener('input', markResultsStale);



// Kalkulasi Event Listener
calculateBtn.addEventListener('click', () => {
    try {
        const inputData = {
            method: analyticalMethodSelect.value,
            spanMm: parseFloat(document.getElementById('panelSpan').value) * 1000,
            masterGrade: masterGradeSelect.value,
            customGradeData: {
                name: document.getElementById('matName').value,
                e0: parseFloat(document.getElementById('matE0').value),
                e90: parseFloat(document.getElementById('matE90').value),
                g0: parseFloat(document.getElementById('matG0').value),
                g90: parseFloat(document.getElementById('matG90').value)
            },
            layersData: []
        };

        // collect layer data from the DOM
        const layerCards = document.querySelectorAll('.layer-card');
        layerCards.forEach((card, index) => {
            inputData.layersData.push({
                thickness: parseFloat(card.querySelector('.layer-thickness').value),
                material: card.querySelector('.layer-material').value,
                angle: parseInt(card.querySelector(`input[name="angle${index + 1}"]:checked`).value)
            });
        });

        // send data to CalculatorService for processing
        const result = CalculatorService.execute(inputData);
        if (!result) {
            validationModal.show();
            return;
        }

        //show dashboard
        resultsDashboard.classList.remove('d-none');
        resultsDashboard.classList.remove('stale-state');
        updateGammaVisibility();

        document.getElementById('eiEffValue').innerText = result.effectiveFlexuralStiffness.toLocaleString('en-US', { maximumFractionDigits: 2 });
        document.getElementById('yNAValue').innerText = result.globalNeutralAxis.toFixed(2) + ' mm';
        document.getElementById('pelatAValue').innerText = result.pelatA ? result.pelatA.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '-';
        document.getElementById('pelatBValue').innerText = result.pelatB ? result.pelatB.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '-';

        const tbody = document.getElementById('layerBreakdownBody');
        tbody.innerHTML = '';

        result.layers.forEach((layerProp, i) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="ps-3 fw-medium">${i + 1}</td>
                <td>${layerProp.layer.angle}°</td>
                <td class="text-end">${layerProp.yCenter.toFixed(1)}</td>
                ${inputData.method === 'gamma' ? `<td class="text-end gamma-col">${layerProp.gamma.toFixed(5)}</td>` : `<td class="text-end d-none gamma-col">-</td>`}
                <td class="text-end">${layerProp.a_i.toFixed(2)}</td>
                <td class="text-end pe-3 fw-semibold">${layerProp.layer_EI.toLocaleString('en-US', { maximumFractionDigits: 2 })}</td>
            `;
            tbody.appendChild(tr);
        });

        // animation ui
        const heroCard = document.querySelector('.hero-ei');
        heroCard.style.transform = 'scale(1.05)';
        setTimeout(() => heroCard.style.transform = 'scale(1)', 150);

    } catch (error) {
        console.error("Calculation error:", error);
        resultsDashboard.classList.add('stale-state');
        validationModal.show();
    }
});

document.addEventListener('DOMContentLoaded', () => {
    renderLayers();
    updateGammaVisibility();
});