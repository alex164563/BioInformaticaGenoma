/**

 * GenomeAnalyzer Pro - Main JavaScript

 * Handles API communication and dynamic UI updates

 */



// API Configuration

const API_BASE = window.location.origin;



// State

let currentMode = 'single';

let currentResults = null;



// DOM Elements

const modeBtns = document.querySelectorAll('.mode-btn');

const singleMode = document.getElementById('single-mode');

const compareMode = document.getElementById('compare-mode');

const analyzeBtn = document.getElementById('analyze-btn');

const compareBtn = document.getElementById('compare-btn');

const loading = document.getElementById('loading');

const results = document.getElementById('results');



// Initialize

document.addEventListener('DOMContentLoaded', () => {

    setupEventListeners();
    setupSmoothScrolling();
    checkInitialHash();

});

// Check for hash on page load
function checkInitialHash() {
    if (window.location.hash) {
        const targetId = window.location.hash.substring(1);
        const targetElement = document.getElementById(targetId);
        
        if (targetElement) {
            setTimeout(() => {
                window.scrollTo({
                    top: targetElement.offsetTop - 100,
                    behavior: 'smooth'
                });
                
                // Update active state in nav
                const navLinks = document.querySelectorAll('.nav-link');
                navLinks.forEach(link => {
                    const href = link.getAttribute('href');
                    if (href === window.location.hash || href.endsWith(window.location.hash)) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });
            }, 500); // Small delay to ensure everything is rendered
        }
    }
}

// Smooth Scrolling for anchor links
function setupSmoothScrolling() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('/#') || href.startsWith('#')) {
                const targetId = href.split('#')[1];
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    e.preventDefault();
                    window.scrollTo({
                        top: targetElement.offsetTop - 100,
                        behavior: 'smooth'
                    });
                    
                    // Update active state
                    navLinks.forEach(l => l.classList.remove('active'));
                    link.classList.add('active');
                }
            }
        });
    });
}



// Event Listeners

function setupEventListeners() {

    // Mode switching

    modeBtns.forEach(btn => {

        btn.addEventListener('click', () => switchMode(btn.dataset.mode));

    });



    // Genome preset dropdowns

    const genomePreset = document.getElementById('genome-preset');

    const customGenomeGroup = document.getElementById('custom-genome-group');

    const genomeIdInput = document.getElementById('genome-id');



    if (genomePreset) {

        genomePreset.addEventListener('change', (e) => {

            if (e.target.value === 'custom' || e.target.value === '') {

                customGenomeGroup.style.display = 'block';

                genomeIdInput.value = '';

            } else {

                customGenomeGroup.style.display = 'none';

                genomeIdInput.value = e.target.value;

            }

        });

    }



    // Genome comparison preset dropdowns

    const genome1Preset = document.getElementById('genome1-preset');

    const genome2Preset = document.getElementById('genome2-preset');

    const customGenome1Group = document.getElementById('custom-genome1-group');

    const customGenome2Group = document.getElementById('custom-genome2-group');

    const genome1IdInput = document.getElementById('genome1-id');

    const genome2IdInput = document.getElementById('genome2-id');



    if (genome1Preset) {

        genome1Preset.addEventListener('change', (e) => {

            if (e.target.value === 'custom1' || e.target.value === '') {

                customGenome1Group.style.display = 'block';

                genome1IdInput.value = '';

            } else {

                customGenome1Group.style.display = 'none';

                genome1IdInput.value = e.target.value;

            }

        });

    }



    if (genome2Preset) {

        genome2Preset.addEventListener('change', (e) => {

            if (e.target.value === 'custom2' || e.target.value === '') {

                customGenome2Group.style.display = 'block';

                genome2IdInput.value = '';

            } else {

                customGenome2Group.style.display = 'none';

                genome2IdInput.value = e.target.value;

            }

        });

    }



    // Analyze button

    analyzeBtn.addEventListener('click', handleAnalyze);



    // Compare button

    compareBtn.addEventListener('click', handleCompare);



    // Enter key handling

    document.getElementById('genome-id').addEventListener('keypress', (e) => {

        if (e.key === 'Enter') handleAnalyze();

    });



    document.getElementById('genome1-id').addEventListener('keypress', (e) => {

        if (e.key === 'Enter') handleCompare();

    });



    document.getElementById('genome2-id').addEventListener('keypress', (e) => {

        if (e.key === 'Enter') handleCompare();

    });

}



// Mode Switching

function switchMode(mode) {

    currentMode = mode;



    // Update buttons

    modeBtns.forEach(btn => {

        btn.classList.toggle('active', btn.dataset.mode === mode);

    });



    // Toggle input modes

    if (mode === 'single') {

        singleMode.classList.add('active');

        compareMode.classList.remove('active');

    } else {

        singleMode.classList.remove('active');

        compareMode.classList.add('active');

    }



    // Clear results

    results.innerHTML = '';

    results.classList.add('hidden');

}



// Handle Single Genome Analysis

async function handleAnalyze() {

    const genomeId = document.getElementById('genome-id').value.trim();

    const includeAI = document.getElementById('include-ai-single').checked;



    if (!genomeId) {

        showError('Por favor ingresa un ID de genoma válido');

        return;

    }



    showLoading('Analizando genoma desde NCBI...');



    try {

        const response = await fetch(`${API_BASE}/api/analyze`, {

            method: 'POST',

            headers: {

                'Content-Type': 'application/json'

            },

            body: JSON.stringify({

                genome_id: genomeId,

                include_ai: includeAI

            })

        });



        const data = await response.json();



        if (!response.ok) {

            throw new Error(data.error || 'Error al analizar genoma');

        }



        console.log("Analysis Data Received:", data);
        currentResults = {

            type: 'single',

            data: data.analysis,

            ai: data.ai_interpretation

        };



        // Set genome context for AI chat
        if (typeof setAIChatGenomeContext === 'function') setAIChatGenomeContext(data.analysis);
        displaySingleResults(data.analysis, data.ai_interpretation);

    } catch (error) {

        showError(error.message);

    } finally {

        hideLoading();

    }

}



// Handle Genome Comparison

async function handleCompare() {

    const genome1Id = document.getElementById('genome1-id').value.trim();

    const genome2Id = document.getElementById('genome2-id').value.trim();

    const includeAI = document.getElementById('include-ai-compare').checked;



    if (!genome1Id || !genome2Id) {

        showError('Por favor ingresa ambos IDs de genoma');

        return;

    }



    showLoading('Comparando genomas desde NCBI...');



    try {

        const response = await fetch(`${API_BASE}/api/compare`, {

            method: 'POST',

            headers: {

                'Content-Type': 'application/json'

            },

            body: JSON.stringify({

                genome1_id: genome1Id,

                genome2_id: genome2Id,

                include_ai: includeAI

            })

        });



        const data = await response.json();



        if (!response.ok) {

            throw new Error(data.error || 'Error al comparar genomas');

        }



        currentResults = {

            type: 'comparison',

            data: data.comparison,

            genome1: data.genome1,

            genome2: data.genome2,

            ai: data.ai_interpretation

        };



        // Set genome context for AI chat (use genome1)
        if (typeof setAIChatGenomeContext === 'function') setAIChatGenomeContext(data.genome1);
        displayComparisonResults(data.comparison, data.genome1, data.genome2, data.ai_interpretation);

    } catch (error) {

        showError(error.message);

    } finally {

        hideLoading();

    }

}



// Display Single Genome Results

function displaySingleResults(analysis, aiInterpretation) {
    console.log("displaySingleResults called with AI:", aiInterpretation);
    const html = `

        <div class="result-card">

            <div class="result-header">

                <h2 class="result-title">Análisis del Genoma: ${analysis.accession_id}</h2>

                <button class="btn btn-secondary" onclick="downloadPDF()">

                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">

                        <path d="M10 12l-5-5h3V3h4v4h3l-5 5zm-7 5h14v2H3v-2z"/>

                    </svg>

                    Descargar PDF

                </button>

            </div>



            <!-- Tabs -->

            <div class="tabs">

                <button class="tab-btn active" onclick="switchTab(event, 'basic')">Información Básica</button>

                <button class="tab-btn" onclick="switchTab(event, 'genes')">Análisis de Genes</button>

                <button class="tab-btn" onclick="switchTab(event, 'codons')">Codones y Distribución</button>

                <button class="tab-btn" onclick="switchTab(event, 'structure')">Estructura</button>

                ${aiInterpretation ? '<button class="tab-btn" onclick="switchTab(event, \'ai\')">Análisis IA</button>' : ''}

            </div>



            <!-- Tab Contents -->

            <div id="basic" class="tab-content active">

                ${renderBasicInfo(analysis)}

            </div>



            <div id="genes" class="tab-content">

                ${renderGeneAnalysis(analysis)}

            </div>



            <div id="codons" class="tab-content">

                ${renderCodonAnalysis(analysis)}

                ${renderCodonFrequency(analysis)}

                ${renderDistribution(analysis)}

            </div>



            <div id="structure" class="tab-content">

                ${renderStructure(analysis)}

            </div>



            ${aiInterpretation ? `

                <div id="ai" class="tab-content">

                    ${renderAIInterpretation(aiInterpretation)}

                </div>

            ` : ''}

        </div>

    `;



    results.innerHTML = html;

    results.classList.remove('hidden');



    // Render distribution with default 10 regions

    setTimeout(() => updateDistribution(10), 100);

}



// Display Comparison Results

function displayComparisonResults(comparison, genome1, genome2, aiInterpretation) {

    const html = `

        <div class="result-card">

            <div class="result-header">

                <h2 class="result-title">Comparación de Genomas</h2>

                <button class="btn btn-secondary" onclick="downloadPDF()">

                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">

                        <path d="M10 12l-5-5h3V3h4v4h3l-5 5zm-7 5h14v2H3v-2z"/>

                    </svg>

                    Descargar PDF

                </button>

            </div>



            <!-- Tabs -->

            <div class="tabs">

                <button class="tab-btn active" onclick="switchTab(event, 'comparison')">Comparación</button>

                <button class="tab-btn" onclick="switchTab(event, 'genome1')">Genoma 1</button>

                <button class="tab-btn" onclick="switchTab(event, 'genome2')">Genoma 2</button>

                ${aiInterpretation ? '<button class="tab-btn" onclick="switchTab(event, \'ai\')">Análisis IA</button>' : ''}

            </div>



            <!-- Tab Contents -->

            <div id="comparison" class="tab-content active">

                ${renderComparison(comparison, genome1, genome2)}

            </div>



            <div id="genome1" class="tab-content">

                <h3>Genoma 1: ${genome1.accession_id}</h3>

                ${renderBasicInfo(genome1)}

                ${renderGeneAnalysis(genome1, 'genome1')}

            </div>



            <div id="genome2" class="tab-content">

                <h3>Genoma 2: ${genome2.accession_id}</h3>

                ${renderBasicInfo(genome2)}

                ${renderGeneAnalysis(genome2, 'genome2')}

            </div>



            ${aiInterpretation ? `

                <div id="ai" class="tab-content">

                    ${renderAIInterpretation(aiInterpretation)}

                </div>

            ` : ''}

        </div>

    `;



    results.innerHTML = html;

    results.classList.remove('hidden');



    // Render all comparison charts

    setTimeout(() => {

        renderComparisonChart(comparison, genome1, genome2);

        renderCompositionCharts(genome1, genome2);

        renderCodonComparisonCharts(genome1, genome2);

    }, 100);

}



// Render Functions

function renderBasicInfo(analysis) {

    return `

        <div class="data-grid">

            <div class="data-item">

                <div class="data-label">ID de Acceso</div>

                <div class="data-value">${analysis.accession_id}</div>

            </div>

            <div class="data-item">

                <div class="data-label">Organismo</div>

                <div class="data-value">${analysis.basic_info.scientific_name}</div>

            </div>

            <div class="data-item">

                <div class="data-label">Longitud (pb)</div>

                <div class="data-value highlight">${formatNumber(analysis.length)}</div>

            </div>

            <div class="data-item">

                <div class="data-label">Contenido GC</div>

                <div class="data-value highlight">${analysis.gc_content}%</div>

            </div>

        </div>

        <table class="info-table">

            <tr>

                <td>Nombre Científico</td>

                <td>${analysis.basic_info.scientific_name}</td>

            </tr>

            <tr>

                <td>Descripción</td>

                <td>${analysis.basic_info.description}</td>

            </tr>

            <tr>

                <td>Taxonomía</td>

                <td>${analysis.basic_info.taxonomy.join(', ') || 'N/A'}</td>

            </tr>

        </table>

    `;

}



function renderGeneAnalysis(analysis, genomeId = 'default') {

    const genes = analysis.genes_analysis;



    // Store original data for sorting with unique identifier

    if (!window.geneDataStore) {

        window.geneDataStore = {};

    }



    window.geneDataStore[genomeId] = {

        original: [...genes.cds_details],

        current: [...genes.cds_details],

        sortOrder: 'asc',

        sortBy: 'position'

    };



    return `

        <div class="data-grid">

            <div class="data-item">

                <div class="data-label">Total Genes CDS</div>

                <div class="data-value highlight">${genes.total_cds}</div>

            </div>

            <div class="data-item">

                <div class="data-label">Total Genes</div>

                <div class="data-value highlight">${genes.total_genes}</div>

            </div>

            <div class="data-item">

                <div class="data-label">Distancia Promedio</div>

                <div class="data-value">${formatNumber(genes.average_gene_distance)} pb</div>

            </div>

            <div class="data-item">

                <div class="data-label">Distancia Mínima</div>

                <div class="data-value">${formatNumber(genes.min_gene_distance)} pb</div>

            </div>

            <div class="data-item">

                <div class="data-label">Distancia Máxima</div>

                <div class="data-value">${formatNumber(genes.max_gene_distance)} pb</div>

            </div>

        </div>

        

        <!-- Explicación de Distancias -->

        <div style="margin-top: 1.5rem; padding: 1.25rem; background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1)); border-left: 4px solid var(--primary); border-radius: 0.5rem;">

            <div style="display: flex; align-items: flex-start; gap: 1rem;">

                <div style="font-size: 1.5rem;">ℹ️</div>

                <div>

                    <h4 style="margin: 0 0 0.5rem 0; color: var(--text-primary); font-size: 1rem;">📏 Sobre las Distancias entre Genes</h4>

                    <p style="margin: 0; color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6;">

                        Las <strong style="color: var(--primary);">distancias</strong> arriba miden el <strong>espacio vacío</strong> entre genes consecutivos (región intergénica), 

                        <strong style="color: var(--accent);">NO el tamaño de los genes</strong>. 

                        <br><br>

                        • <strong style="color: #48bb78;">Distancia Mínima 0 pb</strong> = Genes adyacentes o superpuestos (común en bacterias con genomas compactos)<br>

                        • <strong style="color: #f093fb;">Longitud del Gen</strong> (en la tabla) = Tamaño del propio gen en pares de bases

                    </p>

                </div>

            </div>

        </div>

        

        ${genes.cds_details && genes.cds_details.length > 0 ? `

            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 2rem; margin-bottom: 1rem;">

                <h4>Todos los Genes CDS (${genes.cds_details.length} genes)</h4>

                <div class="sort-buttons" style="display: flex; gap: 0.5rem;">

                    <button class="btn-secondary sort-btn" onclick="sortGenes('position', '${genomeId}')" style="padding: 0.5rem 1rem; font-size: 0.875rem;">

                        📍 Ordenar por Posición

                    </button>

                    <button class="btn-secondary sort-btn" onclick="sortGenes('length', '${genomeId}')" style="padding: 0.5rem 1rem; font-size: 0.875rem;">

                        📏 Ordenar por Longitud

                    </button>

                    <button class="btn-secondary sort-btn" onclick="sortGenes('name', '${genomeId}')" style="padding: 0.5rem 1rem; font-size: 0.875rem;">

                        🔤 Ordenar por Nombre

                    </button>

                </div>

            </div>

            <div style="max-height: 600px; overflow-y: auto; border: 1px solid var(--border); border-radius: 0.5rem;">

                <table class="info-table gene-table" id="gene-table-${genomeId}">

                    <thead style="position: sticky; top: 0; background: var(--bg-card); z-index: 10;">

                        <tr>

                            <td><strong>#</strong></td>

                            <td><strong>Gen</strong></td>

                            <td><strong>Producto</strong></td>

                            <td><strong>Inicio</strong></td>

                            <td><strong>Fin</strong></td>

                            <td><strong>Longitud</strong></td>

                            <td><strong>Hebra</strong></td>

                        </tr>

                    </thead>

                    <tbody id="gene-table-body-${genomeId}">

                        ${genes.cds_details.map((cds, index) => `

                            <tr>

                                <td style="color: var(--text-muted);">${index + 1}</td>

                                <td><strong style="color: var(--primary);">${cds.gene}</strong></td>

                                <td>${cds.product}</td>

                                <td>${formatNumber(cds.location.start)}</td>

                                <td>${formatNumber(cds.location.end)}</td>

                                <td><span style="color: var(--accent);">${formatNumber(cds.location.end - cds.location.start)} pb</span></td>

                                <td>${cds.location.strand === 1 ? '<span style="color: #48bb78;">→ (+)</span>' : '<span style="color: #ed8936;">← (−)</span>'}</td>

                            </tr>

                        `).join('')}

                    </tbody>

                </table>

            </div>

        ` : ''}

    `;

}



function renderCodonAnalysis(analysis) {

    const codons = analysis.codons_analysis;

    const start = codons.start_codons.ATG;

    const stop = codons.stop_codons;



    return `

        <!-- Leyenda CDS -->

        <div style="margin-bottom: 2rem; padding: 1.25rem; background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1)); border-left: 4px solid var(--primary); border-radius: 0.5rem;">

            <div style="display: flex; align-items: flex-start; gap: 1rem;">

                <div style="font-size: 1.5rem;">📖</div>

                <div>

                    <h4 style="margin: 0 0 0.5rem 0; color: var(--text-primary); font-size: 1rem;">¿Qué significan estas categorías?</h4>

                    <p style="margin: 0; color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6;">

                        <strong style="color: #667eea;">CDS (Coding Sequence)</strong> = Secuencia codificante. Es la región del ADN que contiene las instrucciones para fabricar una proteína. Cada gen tiene una región CDS.<br><br>

                        • <strong style="color: #48bb78;">Dentro de CDS</strong> = Tripletes ATG/STOP encontrados en <em>cualquier posición</em> dentro de una región codificante. <strong>No todos son codones de inicio/fin reales</strong>; muchos simplemente aparecen como parte de la secuencia interna del gen.<br>

                        • <strong style="color: #ed8936;">Fuera de CDS</strong> = Tripletes ATG/STOP ubicados en regiones intergénicas (entre genes). No tienen función de inicio/fin de traducción.<br>

                        • <strong style="color: #f093fb;">Funcionales</strong> = El codón que realmente inicia o termina la traducción de cada gen (1 por gen). Se muestran en la sección inferior.

                    </p>

                </div>

            </div>

        </div>



        <h3>Codones de Inicio (ATG)</h3>

        <div class="data-grid">

            <div class="data-item">

                <div class="data-label">Total en el genoma</div>

                <div class="data-value highlight">${formatNumber(start.total)}</div>

            </div>

            <div class="data-item">

                <div class="data-label">Dentro de regiones CDS</div>

                <div class="data-value" style="color: #48bb78;">${formatNumber(start.true)}</div>

            </div>

            <div class="data-item">

                <div class="data-label">Fuera de regiones CDS</div>

                <div class="data-value" style="color: #ed8936;">${formatNumber(start.false)}</div>

            </div>

        </div>



        <h3 style="margin-top: 2rem;">Codones STOP (TAA, TAG, TGA)</h3>

        <div class="data-grid">

            <div class="data-item">

                <div class="data-label">TAA (Total)</div>

                <div class="data-value">${formatNumber(stop.TAA.total)}</div>

            </div>

            <div class="data-item">

                <div class="data-label">TAG (Total)</div>

                <div class="data-value">${formatNumber(stop.TAG.total)}</div>

            </div>

            <div class="data-item">

                <div class="data-label">TGA (Total)</div>

                <div class="data-value">${formatNumber(stop.TGA.total)}</div>

            </div>

            <div class="data-item">

                <div class="data-label">Dentro de regiones CDS</div>

                <div class="data-value" style="color: #48bb78;">${formatNumber(stop.total_true_stops)}</div>

            </div>

            <div class="data-item">

                <div class="data-label">Fuera de regiones CDS</div>

                <div class="data-value" style="color: #ed8936;">${formatNumber(stop.total_false_stops)}</div>

            </div>

        </div>

    `;

}


// ==================== FRECUENCIA DE 64 CODONES ====================
function renderCodonFrequency(analysis) {
    const freq = analysis.codon_frequency_64;
    if (!freq || !freq.codons) {
        return '<p style="color: var(--text-muted); font-style: italic;">Frecuencia de codones no disponible para este genoma.</p>';
    }

    // Store globally for chart rendering
    window._codonFrequency64 = freq;

    // Amino acid color palette (20 amino acids + Stop)
    const aaColors = {
        'Ala': '#e6194b', 'Arg': '#3cb44b', 'Asn': '#ffe119', 'Asp': '#4363d8',
        'Cys': '#f58231', 'Gln': '#911eb4', 'Glu': '#42d4f4', 'Gly': '#f032e6',
        'His': '#bfef45', 'Ile': '#fabed4', 'Leu': '#469990', 'Lys': '#dcbeff',
        'Met': '#9a6324', 'Phe': '#fffac8', 'Pro': '#800000', 'Ser': '#aaffc3',
        'Thr': '#808000', 'Trp': '#ffd8b1', 'Tyr': '#000075', 'Val': '#a9a9a9',
        'Stop': '#ff0000'
    };

    // Group codons by amino acid for organized display
    const aaGroups = {};
    for (const [codon, data] of Object.entries(freq.codons)) {
        const aa = data.amino_acid;
        if (!aaGroups[aa]) aaGroups[aa] = [];
        aaGroups[aa].push({ codon, ...data });
    }

    // Sort each group by count descending
    for (const aa of Object.keys(aaGroups)) {
        aaGroups[aa].sort((a, b) => b.count - a.count);
    }

    // Sorted amino acid order
    const aaOrder = ['Ala', 'Arg', 'Asn', 'Asp', 'Cys', 'Gln', 'Glu', 'Gly', 'His', 'Ile', 'Leu', 'Lys', 'Met', 'Phe', 'Pro', 'Ser', 'Thr', 'Trp', 'Tyr', 'Val', 'Stop'];

    // Build table rows grouped by amino acid
    let tableRows = '';
    const maxCount = Math.max(...Object.values(freq.codons).map(c => c.count));

    for (const aa of aaOrder) {
        const codons = aaGroups[aa];
        if (!codons) continue;
        const color = aaColors[aa] || '#667eea';
        codons.forEach((c, idx) => {
            const barW = maxCount > 0 ? ((c.count / maxCount) * 100).toFixed(0) : 0;
            tableRows += `
                <tr style="${idx === 0 ? 'border-top: 2px solid rgba(255,255,255,0.15);' : ''}">
                    ${idx === 0 ? `<td rowspan="${codons.length}" style="font-weight: bold; color: ${color}; vertical-align: middle; text-align: center; font-size: 0.95rem; border-right: 2px solid rgba(255,255,255,0.1);">${aa}</td>` : ''}
                    <td style="font-family: 'Courier New', monospace; font-weight: bold; color: var(--text-primary);">${c.codon}</td>
                    <td style="text-align: right;">${c.count.toLocaleString()}</td>
                    <td style="text-align: right; color: #a78bfa;">${c.frequency.toFixed(2)}%</td>
                    <td style="min-width: 120px;">
                        <div style="background: rgba(255,255,255,0.08); border-radius: 3px; height: 10px; overflow: hidden;">
                            <div style="width: ${barW}%; height: 100%; background: ${color}; border-radius: 3px; transition: width 0.3s;"></div>
                        </div>
                    </td>
                </tr>
            `;
        });
    }

    // AA legend row
    let aaLegend = aaOrder.filter(a => a !== 'Stop').map(aa => {
        const color = aaColors[aa];
        return `<span style="display: inline-flex; align-items: center; gap: 4px; margin: 3px 6px;"><span style="width: 10px; height: 10px; background: ${color}; border-radius: 2px; display: inline-block;"></span><span style="font-size: 0.8rem; color: var(--text-secondary);">${aa}</span></span>`;
    }).join('');

    return `
        <h3 style="margin-top: 3rem; padding-top: 2rem; border-top: 2px solid rgba(255,255,255,0.1);">🧬 Frecuencia de los 64 Codones</h3>

        <!-- Leyenda educativa -->
        <div style="margin-bottom: 1.5rem; padding: 1.25rem; background: linear-gradient(135deg, rgba(167, 139, 250, 0.1), rgba(102, 126, 234, 0.1)); border-left: 4px solid #a78bfa; border-radius: 0.5rem;">
            <div style="display: flex; align-items: flex-start; gap: 1rem;">
                <div style="font-size: 1.5rem;">📖</div>
                <div>
                    <h4 style="margin: 0 0 0.5rem 0; color: var(--text-primary); font-size: 1rem;">¿Qué es el uso de codones?</h4>
                    <p style="margin: 0; color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6;">
                        El código genético tiene <strong style="color: #a78bfa;">64 codones</strong> (tripletes de nucleótidos) que codifican <strong>20 aminoácidos</strong> + 3 señales de STOP. Esto significa que la mayoría de los aminoácidos pueden ser codificados por más de un codón (<strong style="color: #667eea;">codones sinónimos</strong>).<br><br>
                        • El <strong style="color: #48bb78;">sesgo de uso de codones</strong> (codon usage bias) varía entre organismos y refleja presiones evolutivas, disponibilidad de tRNAs y eficiencia de traducción.<br>
                        • Los codones <strong style="color: #ed8936;">más frecuentes</strong> suelen corresponder a tRNAs más abundantes en la célula.<br>
                        • Estos datos se calculan a partir de <strong>${freq.cds_analyzed.toLocaleString()}</strong> secuencias CDS (${freq.total_codons.toLocaleString()} codones en total).
                    </p>
                </div>
            </div>
        </div>

        <!-- Estadísticas resumidas -->
        <div class="data-grid" style="margin-bottom: 1.5rem;">
            <div class="data-item">
                <div class="data-label">CDS Analizados</div>
                <div class="data-value highlight">${freq.cds_analyzed.toLocaleString()}</div>
            </div>
            <div class="data-item">
                <div class="data-label">Codones Totales</div>
                <div class="data-value" style="color: #a78bfa;">${freq.total_codons.toLocaleString()}</div>
            </div>
            <div class="data-item">
                <div class="data-label">Aminoácidos Codificados</div>
                <div class="data-value" style="color: #667eea;">20 + Stop</div>
            </div>
        </div>

        <!-- Leyenda de colores por aminoácido -->
        <div style="margin-bottom: 1rem; padding: 0.75rem; background: rgba(255,255,255,0.03); border-radius: 0.5rem; border: 1px solid var(--border);">
            <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem; font-weight: bold;">🎨 Colores por Aminoácido:</div>
            <div style="display: flex; flex-wrap: wrap;">${aaLegend}</div>
        </div>

        <!-- Gráfico -->
        <div class="chart-container" style="height: 1200px; margin-bottom: 2rem;">
            <canvas id="codon-frequency-chart"></canvas>
        </div>

        <!-- Tabla detallada -->
        <h4 style="margin-top: 1.5rem; margin-bottom: 1rem;">📋 Tabla de Frecuencias por Aminoácido</h4>
        <div style="max-height: 600px; overflow-y: auto; border: 1px solid var(--border); border-radius: 0.5rem;">
            <table class="info-table">
                <thead style="position: sticky; top: 0; background: var(--bg-card); z-index: 10;">
                    <tr>
                        <td><strong>Aminoácido</strong></td>
                        <td><strong>Codón</strong></td>
                        <td style="text-align: right;"><strong>Conteo</strong></td>
                        <td style="text-align: right;"><strong>Frecuencia</strong></td>
                        <td><strong>Proporción</strong></td>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        </div>
    `;
}

// Render the 64-codon bar chart
function renderCodonFrequencyChart() {
    const freq = window._codonFrequency64;
    if (!freq || !freq.codons) return;

    const aaColors = {
        'Ala': '#e6194b', 'Arg': '#3cb44b', 'Asn': '#ffe119', 'Asp': '#4363d8',
        'Cys': '#f58231', 'Gln': '#911eb4', 'Glu': '#42d4f4', 'Gly': '#f032e6',
        'His': '#bfef45', 'Ile': '#fabed4', 'Leu': '#469990', 'Lys': '#dcbeff',
        'Met': '#9a6324', 'Phe': '#fffac8', 'Pro': '#800000', 'Ser': '#aaffc3',
        'Thr': '#808000', 'Trp': '#ffd8b1', 'Tyr': '#000075', 'Val': '#a9a9a9',
        'Stop': '#ff0000'
    };

    // Order codons grouped by amino acid
    const aaOrder = ['Ala', 'Arg', 'Asn', 'Asp', 'Cys', 'Gln', 'Glu', 'Gly', 'His', 'Ile', 'Leu', 'Lys', 'Met', 'Phe', 'Pro', 'Ser', 'Thr', 'Trp', 'Tyr', 'Val', 'Stop'];
    const sortedCodons = [];
    for (const aa of aaOrder) {
        const grouped = Object.entries(freq.codons)
            .filter(([, d]) => d.amino_acid === aa)
            .sort((a, b) => b[1].count - a[1].count);
        sortedCodons.push(...grouped);
    }

    const labels = sortedCodons.map(([codon, d]) => codon + ' (' + d.amino_acid + ')');
    const data = sortedCodons.map(([, d]) => d.frequency);
    const colors = sortedCodons.map(([, d]) => aaColors[d.amino_acid] || '#667eea');

    const canvas = document.getElementById('codon-frequency-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Frecuencia (%)',
                data: data,
                backgroundColor: colors.map(c => c + 'CC'),
                borderColor: colors,
                borderWidth: 1
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (item) => {
                            const idx = item.dataIndex;
                            const [codon, d] = sortedCodons[idx];
                            return `${codon} (${d.amino_acid}): ${d.count.toLocaleString()} ocurrencias — ${d.frequency.toFixed(2)}%`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: { color: '#a0aec0' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    title: { display: true, text: 'Frecuencia (%)', color: '#a0aec0' }
                },
                y: {
                    ticks: { color: '#a0aec0', font: { size: 9, family: 'Courier New' } },
                    grid: { display: false }
                }
            }
        }
    });
}


function renderDistribution(analysis) {

    // Store analysis data globally for dynamic updates
    window._distributionAnalysis = analysis;

    return `

        <h3 style="margin-top: 3rem; padding-top: 2rem; border-top: 2px solid rgba(255,255,255,0.1);">📍 Distribución de Genes a lo Largo del Genoma</h3>

        <!-- Leyenda de Distribución -->
        <div style="margin-bottom: 1.5rem; padding: 1.25rem; background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1)); border-left: 4px solid #667eea; border-radius: 0.5rem;">
            <div style="display: flex; align-items: flex-start; gap: 1rem;">
                <div style="font-size: 1.5rem;">📖</div>
                <div>
                    <h4 style="margin: 0 0 0.5rem 0; color: var(--text-primary); font-size: 1rem;">¿Cómo leer este gráfico?</h4>
                    <p style="margin: 0; color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6;">
                        El genoma se divide en <strong style="color: #667eea;" id="dist-legend-count">10 regiones</strong> de igual tamaño. Cada barra muestra <strong>cuántos genes CDS</strong> se encuentran en esa región.<br><br>
                        • Una distribución <strong style="color: #48bb78;">uniforme</strong> indica que los genes están repartidos equitativamente a lo largo del genoma.<br>
                        • <strong style="color: #ed8936;">Picos altos</strong> indican zonas con alta densidad génica (muchos genes agrupados).<br>
                        • <strong style="color: #f093fb;">Valles bajos</strong> pueden indicar regiones con ADN no codificante, repeticiones o centrómeros.<br><br>
                        ⚙️ <em>El número de regiones es una elección del analista, no una propiedad biológica. Usa el control deslizante para ajustarlo y observar cómo cambia la resolución del análisis.</em>
                    </p>
                </div>
            </div>
        </div>

        <!-- Control de número de regiones -->
        <div style="margin-bottom: 1.5rem; padding: 1.25rem; background: rgba(255,255,255,0.05); border-radius: 0.75rem; border: 1px solid var(--border);">
            <div style="display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap;">
                <div style="flex: 0 0 auto;">
                    <label style="font-weight: bold; color: var(--text-primary); font-size: 0.95rem;">⚙️ Número de Regiones:</label>
                </div>
                <div style="flex: 1; min-width: 200px; display: flex; align-items: center; gap: 1rem;">
                    <span style="color: var(--text-muted); font-size: 0.85rem;">5</span>
                    <input type="range" id="dist-region-slider" min="5" max="100" value="10" step="1"
                        style="flex: 1; accent-color: #667eea; cursor: pointer; height: 6px;"
                        oninput="updateDistribution(parseInt(this.value))">
                    <span style="color: var(--text-muted); font-size: 0.85rem;">100</span>
                </div>
                <div style="flex: 0 0 auto; display: flex; align-items: center; gap: 0.5rem;">
                    <input type="number" id="dist-region-input" min="2" max="500" value="10"
                        style="width: 70px; padding: 0.4rem 0.5rem; border: 1px solid var(--border); border-radius: 0.375rem; background: var(--bg-card); color: var(--text-primary); text-align: center; font-size: 1rem;"
                        onchange="updateDistribution(parseInt(this.value) || 10)">
                    <span style="color: var(--text-muted); font-size: 0.85rem;">regiones</span>
                </div>
            </div>
        </div>

        <!-- Estadísticas dinámicas -->
        <div class="data-grid" style="margin-bottom: 1.5rem;" id="dist-stats-grid">
        </div>

        <!-- Gráfico -->
        <div class="chart-container">
            <canvas id="distribution-chart"></canvas>
        </div>

        <!-- Tabla detallada -->
        <h4 style="margin-top: 2rem; margin-bottom: 1rem;">📋 Detalle de Genes por Región</h4>
        <div style="max-height: 500px; overflow-y: auto; border: 1px solid var(--border); border-radius: 0.5rem;" id="dist-table-container">
        </div>

    `;

}

// Compute distribution and update all dynamic elements
function updateDistribution(numRegions) {
    const analysis = window._distributionAnalysis;
    if (!analysis) return;

    // Clamp value
    numRegions = Math.max(2, Math.min(500, numRegions));

    // Sync slider and input
    const slider = document.getElementById('dist-region-slider');
    const input = document.getElementById('dist-region-input');
    if (slider) slider.value = Math.min(numRegions, 100);
    if (input) input.value = numRegions;

    // Compute regions from gene data
    const genomeLength = analysis.length;
    const genes = analysis.genes_analysis?.cds_details || [];
    const regionSize = Math.floor(genomeLength / numRegions);

    const regions = [];
    for (let i = 0; i < numRegions; i++) {
        const start = i * regionSize;
        const end = i < numRegions - 1 ? start + regionSize : genomeLength;
        regions.push({
            region: 'R' + (i + 1),
            start: start,
            end: end,
            gene_count: 0
        });
    }

    // Count genes in each region
    genes.forEach(g => {
        const geneStart = g.location.start;
        let idx = Math.min(Math.floor(geneStart / regionSize), numRegions - 1);
        regions[idx].gene_count++;
    });

    const totalGenes = genes.length;
    const maxGenes = Math.max(...regions.map(r => r.gene_count));
    const minGenes = Math.min(...regions.map(r => r.gene_count));
    const avgGenes = (totalGenes / numRegions).toFixed(1);
    const mostDense = regions.find(r => r.gene_count === maxGenes);
    const leastDense = regions.find(r => r.gene_count === minGenes);

    // Update legend count
    const legendCount = document.getElementById('dist-legend-count');
    if (legendCount) legendCount.textContent = numRegions + ' regiones';

    // Update stats grid
    const statsGrid = document.getElementById('dist-stats-grid');
    if (statsGrid) {
        statsGrid.innerHTML = `
            <div class="data-item">
                <div class="data-label">Regiones</div>
                <div class="data-value highlight">${numRegions}</div>
            </div>
            <div class="data-item">
                <div class="data-label">Tamaño por Región</div>
                <div class="data-value" style="color: #a78bfa;">${formatNumber(regionSize)} pb</div>
            </div>
            <div class="data-item">
                <div class="data-label">Promedio por Región</div>
                <div class="data-value" style="color: #667eea;">${avgGenes} genes</div>
            </div>
            <div class="data-item">
                <div class="data-label">Región Más Densa</div>
                <div class="data-value" style="color: #48bb78;">${mostDense ? mostDense.region + ' (' + maxGenes + ')' : 'N/A'}</div>
            </div>
            <div class="data-item">
                <div class="data-label">Región Menos Densa</div>
                <div class="data-value" style="color: #ed8936;">${leastDense ? leastDense.region + ' (' + minGenes + ')' : 'N/A'}</div>
            </div>
        `;
    }

    // Update table
    const tableContainer = document.getElementById('dist-table-container');
    if (tableContainer) {
        let rows = '';
        regions.forEach((r, i) => {
            const percent = totalGenes > 0 ? ((r.gene_count / totalGenes) * 100).toFixed(1) : 0;
            const barWidth = maxGenes > 0 ? ((r.gene_count / maxGenes) * 100).toFixed(0) : 0;
            const isMax = r.gene_count === maxGenes;
            const isMin = r.gene_count === minGenes;
            const barColor = isMax ? '#48bb78' : isMin ? '#ed8936' : '#667eea';
            const rowBg = isMax ? 'rgba(72, 187, 120, 0.08)' : isMin ? 'rgba(237, 137, 54, 0.08)' : 'transparent';
            const icon = isMax ? '<span style="font-size: 0.75rem;">🔝</span>' : isMin ? '<span style="font-size: 0.75rem;">🔻</span>' : '';
            rows += `
                <tr style="background: ${rowBg};">
                    <td style="color: var(--text-muted);">${i + 1}</td>
                    <td><strong style="color: ${barColor};">${r.region}</strong></td>
                    <td>${formatNumber(r.start)} - ${formatNumber(r.end)}</td>
                    <td><strong>${formatNumber(r.gene_count)}</strong></td>
                    <td>${percent}%</td>
                    <td style="min-width: 150px;">
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                            <div style="flex: 1; background: rgba(255,255,255,0.1); border-radius: 4px; height: 12px; overflow: hidden;">
                                <div style="width: ${barWidth}%; height: 100%; background: ${barColor}; border-radius: 4px; transition: width 0.3s;"></div>
                            </div>
                            ${icon}
                        </div>
                    </td>
                </tr>
            `;
        });

        tableContainer.innerHTML = `
            <table class="info-table">
                <thead style="position: sticky; top: 0; background: var(--bg-card); z-index: 10;">
                    <tr>
                        <td><strong>#</strong></td>
                        <td><strong>Región</strong></td>
                        <td><strong>Posición (pb)</strong></td>
                        <td><strong>Genes CDS</strong></td>
                        <td><strong>% del Total</strong></td>
                        <td><strong>Densidad</strong></td>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        `;
    }

    // Update chart
    if (window.destroyChart) destroyChart('distribution-chart');
    const canvas = document.getElementById('distribution-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: regions.map(r => r.region),
            datasets: [{
                label: 'Número de Genes',
                data: regions.map(r => r.gene_count),
                backgroundColor: regions.map(r => {
                    if (r.gene_count === maxGenes) return 'rgba(72, 187, 120, 0.7)';
                    if (r.gene_count === minGenes) return 'rgba(237, 137, 54, 0.7)';
                    return 'rgba(102, 126, 234, 0.7)';
                }),
                borderColor: regions.map(r => {
                    if (r.gene_count === maxGenes) return 'rgba(72, 187, 120, 1)';
                    if (r.gene_count === minGenes) return 'rgba(237, 137, 54, 1)';
                    return 'rgba(102, 126, 234, 1)';
                }),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { labels: { color: '#ffffff' } },
                tooltip: {
                    callbacks: {
                        title: (items) => {
                            const idx = items[0].dataIndex;
                            const r = regions[idx];
                            return r.region + ' (' + formatNumber(r.start) + ' - ' + formatNumber(r.end) + ' pb)';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#a0aec0' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                    title: { display: true, text: 'Genes CDS', color: '#a0aec0' }
                },
                x: {
                    ticks: { color: '#a0aec0', maxRotation: numRegions > 30 ? 90 : 0 },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            }
        }
    });
}



function renderStructure(analysis) {
    const structure = analysis.introns_exons;
    
    let gcSkewSection = '';
    if (analysis.gc_skew && analysis.gc_skew.length > 0) {
        gcSkewSection = `
            <div class="analysis-section pedagogic-section" style="margin-bottom: 2.5rem; border-bottom: 2px solid rgba(255,255,255,0.05); padding-bottom: 2.5rem;">
                <h3 style="display: flex; align-items: center; gap: 10px; font-size: 1.5rem; color: var(--primary);">📈 Análisis de GC Skew Dinámico (Pedagógico)</h3>
                
                <!-- 1. Explicación del Concepto -->
                <div style="background: rgba(102, 126, 234, 0.05); padding: 1.5rem; border-radius: 1rem; margin-bottom: 1.5rem; border-left: 4px solid var(--primary);">
                    <h4 style="color: var(--primary); margin-bottom: 1rem;">🔬 ¿Qué es el GC Skew?</h4>
                    <p style="margin-bottom: 1rem; line-height: 1.6;">
                        El <strong>GC Skew</strong> es una herramienta que usamos para comparar la cantidad de <strong>Guanina (G)</strong> y <strong>Citosina (C)</strong> en una región específica del ADN. 
                        Es como una balanza que nos dice qué letra predomina en cada tramo del genoma.
                    </p>
                    <div style="display: flex; align-items: center; gap: 20px; flex-wrap: wrap; background: rgba(0,0,0,0.2); padding: 1.25rem; border-radius: 0.8rem; margin-bottom: 1rem;">
                        <div style="font-size: 1.25rem; font-family: 'Courier New', monospace; font-weight: bold; color: var(--accent);">
                            Fórmula: <span style="color: #fff;">(G - C) / (G + C)</span>
                        </div>
                        <div style="font-size: 0.9rem; color: var(--text-secondary); max-width: 500px;">
                            • <strong>G - C:</strong> Restamos las letras para ver cuál gana.<br>
                            • <strong>Dividido por (G + C):</strong> Normalizamos el valor para que sea comparable en todo el genoma.
                        </div>
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
                        <div style="background: rgba(72, 187, 120, 0.1); padding: 1rem; border-radius: 0.5rem; border: 1px solid rgba(72, 187, 120, 0.2);">
                            <strong style="color: #48bb78;">✅ Resultado Positivo (>0)</strong><br>
                            Significa que en esa región hay <strong>más Guanina (G)</strong> que Citosina (C).
                        </div>
                        <div style="background: rgba(245, 101, 101, 0.1); padding: 1rem; border-radius: 0.5rem; border: 1px solid rgba(245, 101, 101, 0.2);">
                            <strong style="color: #f56565;">❌ Resultado Negativo (<0)</strong><br>
                            Significa que en esa región hay <strong>más Citosina (C)</strong> que Guanina (G).
                        </div>
                    </div>
                </div>

                <!-- 2. Por qué es importante -->
                <div style="background: rgba(240, 147, 251, 0.05); padding: 1.5rem; border-radius: 1rem; margin-bottom: 1.5rem; border-left: 4px solid var(--accent);">
                    <h4 style="color: var(--accent); margin-bottom: 1rem;">🧠 ¿Por qué es importante para la ciencia?</h4>
                    <p style="line-height: 1.6;">
                        El ADN no tiene sus letras distribuidas al azar. En bacterias y virus, el proceso de <strong>replicación</strong> (cuando la célula copia su ADN) deja una "huella":
                    </p>
                    <ul style="margin-left: 1.5rem; margin-top: 0.5rem; color: var(--text-secondary);">
                        <li>En una de las hebras nuevas se acumulan más G, y en la otra más C.</li>
                        <li>Este desequilibrio nos sirve como una <strong>pista o brújula</strong> para encontrar puntos clave del genoma.</li>
                    </ul>
                </div>

                <div class="chart-container" style="height: 400px; background: rgba(0,0,0,0.3); border-radius: 12px; padding: 1.5rem; border: 1px solid var(--border); position: relative;">
                    <div style="position: absolute; top: 10px; right: 20px; display: flex; gap: 15px; font-size: 0.8rem;">
                        <span style="display: flex; align-items: center; gap: 5px;"><div style="width: 12px; height: 12px; background: rgba(72, 187, 120, 0.5); border-radius: 2px;"></div> Predomina G</span>
                        <span style="display: flex; align-items: center; gap: 5px;"><div style="width: 12px; height: 12px; background: rgba(245, 101, 101, 0.5); border-radius: 2px;"></div> Predomina C</span>
                    </div>
                    <canvas id="gc-skew-chart"></canvas>
                </div>

                <!-- 3. Cómo leer la gráfica -->
                <div style="margin-top: 1.5rem; padding: 1.5rem; background: rgba(255,255,255,0.03); border-radius: 1rem; border: 1px solid var(--border);">
                    <h4 style="color: #fff; margin-bottom: 1rem;">📈 Cómo leer esta gráfica paso a paso</h4>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem;">
                        <div>
                            <strong style="color: var(--primary);">Eje Horizontal (X)</strong><br>
                            Muestra la posición exacta en el genoma (en miles de pares de bases o Kb).
                        </div>
                        <div>
                            <strong style="color: var(--primary);">Eje Vertical (Y)</strong><br>
                            Muestra el valor del skew. Cuanto más lejos del 0, mayor es el desequilibrio entre G y C.
                        </div>
                        <div>
                            <strong style="color: #f093fb;">Puntos de Cambio</strong><br>
                            Cuando la gráfica cambia de subir a bajar bruscamente, suele marcar el <strong>OriC</strong> (Origen de Replicación) o el <strong>Terminus</strong> (donde termina de copiarse el ADN).
                        </div>
                    </div>
                </div>

                <div class="data-grid" style="margin-top: 1.5rem;">
                    <div class="data-item tooltip-trigger" style="border-left: 4px solid #48bb78;" title="El punto del genoma con mayor exceso de Guanina respecto a Citosina.">
                        <div class="data-label">Skew Máximo ℹ️</div>
                        <div class="data-value highlight" style="color: #48bb78;">${Math.max(...analysis.gc_skew.map(s => s.skew)).toFixed(4)}</div>
                    </div>
                    <div class="data-item tooltip-trigger" style="border-left: 4px solid #f56565;" title="El punto del genoma con mayor exceso de Citosina respecto a Guanina.">
                        <div class="data-label">Skew Mínimo ℹ️</div>
                        <div class="data-value highlight" style="color: #f56565;">${Math.min(...analysis.gc_skew.map(s => s.skew)).toFixed(4)}</div>
                    </div>
                    <div class="data-item tooltip-trigger" title="Es el tamaño del 'trozo' de ADN que analizamos cada vez. Imagina una lupa que se mueve paso a paso por el genoma.">
                        <div class="data-label">Ventana Deslizante ℹ️</div>
                        <div class="data-value">1,000 pb</div>
                    </div>
                </div>

                <!-- 4. Sección Paso a Paso -->
                <div style="margin-top: 2rem; padding: 1.5rem; background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1)); border-radius: 1rem;">
                    <h4 style="color: var(--primary); margin-bottom: 1rem;">🪜 ¿Cómo hemos calculado esto? (Paso a Paso)</h4>
                    <ol style="margin-left: 1.5rem; line-height: 1.8; color: var(--text-secondary);">
                        <li>Tomamos una <strong>ventana</strong> (un trozo de 1,000 letras de ADN).</li>
                        <li>Contamos cuántas <strong>G</strong> y cuántas <strong>C</strong> hay en ese trozo.</li>
                        <li>Aplicamos la fórmula <code>(G-C)/(G+C)</code> para obtener un punto en la gráfica.</li>
                        <li><strong>Deslizamos</strong> la ventana 1,000 posiciones hacia adelante y repetimos el proceso.</li>
                        <li>Al final, unimos todos los puntos para ver cómo cambia la composición en todo el genoma.</li>
                    </ol>
                </div>
            </div>
        `;
    }

    if (!structure) return gcSkewSection + '<p>No hay datos de estructura disponibles adicionales.</p>';

    const canonicalPerc = structure.canonical_percentage || 0;
    const isHumanOrEukaryote = structure.total_introns > 0;

    return `
        ${gcSkewSection}
        <!-- Resumen de Estructura -->
        <div class="data-grid" style="margin-bottom: 2rem;">
            <div class="data-item">
                <div class="data-label">Genes Analizados</div>
                <div class="data-value highlight">${structure.total_genes_analyzed}</div>
            </div>
            <div class="data-item" style="background: rgba(102, 126, 234, 0.1); border-left: 4px solid #667eea;">
                <div class="data-label">Total de Intrones</div>
                <div class="data-value">${structure.total_introns || 0}</div>
            </div>
            <div class="data-item" style="background: ${canonicalPerc > 90 ? 'rgba(72, 187, 120, 0.1)' : 'rgba(237, 137, 54, 0.1)'}; border-left: 4px solid ${canonicalPerc > 90 ? '#48bb78' : '#ed8936'};">
                <div class="data-label">Sitios Canónicos (GT-AG)</div>
                <div class="data-value">${canonicalPerc}%</div>
                ${canonicalPerc === 0 && structure.total_introns > 0 ? `
                    <div style="font-size: 0.75rem; color: #ed8936; margin-top: 5px; line-height: 1.2;">
                        ⚠️ Tip: En procariotas (bacterias/virus), esto es normal ya que no usan splicing estándar.
                    </div>
                ` : ''}
            </div>
        </div>

        <!-- Sección Educativa: Las Marcas de Corte -->
        <div style="margin-bottom: 2rem; padding: 1.5rem; background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1)); border: 1px solid rgba(102, 126, 234, 0.3); border-radius: 1rem;">
            <h4 style="margin-top: 0; color: #667eea; display: flex; align-items: center; gap: 8px;">
                🧬 Los Sitios de Splicing: Marcas de Corte
            </h4>
            <p style="font-size: 0.95rem; line-height: 1.6; color: var(--text-secondary); margin-bottom: 1rem;">
                Para que la célula pueda producir una proteína funcional, debe eliminar los <strong>intrones</strong> (partes que no codifican) y pegar los <strong>exones</strong> (partes que sí). Este proceso se llama <em>splicing</em>. 
            </p>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
                <div style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 0.5rem;">
                    <strong style="color: #48bb78;">Sitio Donante (GT):</strong> Marca el <strong>inicio</strong> del intrón. Casi todos los intrones comienzan con estas dos letras químicas.
                </div>
                <div style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 0.5rem;">
                    <strong style="color: #ed8936;">Sitio Aceptor (AG):</strong> Marca el <strong>final</strong> del intrón. Indica al complejo celular dónde terminar el corte.
                </div>
            </div>
            <p style="font-size: 0.9rem; font-style: italic; color: #a0aec0; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 0.75rem;">
                ⚠️ <strong>¿Por qué importa?</strong> Si estas señales mutan (por ejemplo, un GT cambia a GC), la célula podría no reconocer el inicio del intrón e incluir basura genética en la proteína. Esto causa enfermedades genéticas graves al arruinar la proteína final.
            </p>
        </div>

        ${structure.genes_with_structure && structure.genes_with_structure.length > 0 ? `
            <h4 style="margin-bottom: 1rem;">🔍 Detalle de Estructura por Gen</h4>
            ${structure.genes_with_structure
                .sort((a, b) => (a.all_canonical === b.all_canonical ? 0 : a.all_canonical ? 1 : -1))
                .slice(0, 50).map(gene => `
                <div style="background: rgba(255,255,255,0.03); padding: 1.5rem; border-radius: 0.75rem; margin-bottom: 1rem; border: 1px solid ${gene.all_canonical ? 'transparent' : 'rgba(237, 137, 54, 0.4)'};">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                        <h5 style="margin: 0; font-size: 1.1rem;"><strong>Gen:</strong> <span style="color: var(--primary);">${gene.gene}</span></h5>
                        <span style="font-size: 0.8rem; padding: 2px 8px; border-radius: 4px; background: rgba(255,255,255,0.1); color: #a0aec0;">
                            Hebra: ${gene.strand === 1 ? '(+) forward' : '(-) reverse'}
                        </span>
                    </div>
                    
                    <div class="data-grid" style="grid-template-columns: 1fr 1fr 1fr;">
                        <div class="data-item">
                            <div class="data-label">Exones</div>
                            <div class="data-value">${gene.exon_count}</div>
                        </div>
                        <div class="data-item">
                            <div class="data-label">Intrones</div>
                            <div class="data-value">${gene.intron_count}</div>
                        </div>
                        <div class="data-item">
                            <div class="data-label">Estado Splicing</div>
                            <div class="data-value" style="color: ${gene.all_canonical ? '#48bb78' : '#ed8936'};">
                                ${gene.all_canonical ? '✓ Canónico' : '⚠ No-canónico'}
                            </div>
                        </div>
                    </div>

                    ${gene.introns.length > 0 ? `
                        <div style="margin-top: 1rem;">
                            <p style="font-size: 0.85rem; color: #a0aec0; margin-bottom: 0.5rem; font-weight: bold;">Mapa de Intrones y Señales:</p>
                            <div style="display: flex; flex-direction: column; gap: 6px;">
                                ${gene.introns.map((intron, i) => {
                    const donorColor = intron.donor === 'GT' ? '#48bb78' : '#f56565';
                    const acceptorColor = intron.acceptor === 'AG' ? '#48bb78' : '#f56565';
                    return `
                                        <div style="display: flex; align-items: center; gap: 10px; font-size: 0.8rem; background: rgba(0,0,0,0.2); padding: 8px 12px; border-radius: 6px;">
                                            <div style="min-width: 80px; color: var(--text-muted);">Intrón ${i + 1}</div>
                                            <div style="flex: 1; display: flex; align-items: center; gap: 8px;">
                                                <span style="font-family: monospace; background: ${donorColor}22; color: ${donorColor}; padding: 2px 5px; border-radius: 3px; font-weight: bold;">${intron.donor}</span>
                                                <div style="flex: 1; height: 2px; background: rgba(255,255,255,0.1); position: relative;">
                                                    <div style="position: absolute; top: -10px; left: 50%; transform: translateX(-50%); font-size: 0.7rem; color: #718096;">${formatNumber(intron.length)} pb</div>
                                                </div>
                                                <span style="font-family: monospace; background: ${acceptorColor}22; color: ${acceptorColor}; padding: 2px 5px; border-radius: 3px; font-weight: bold;">${intron.acceptor}</span>
                                            </div>
                                            <div style="font-size: 0.75rem; color: #718096; min-width: 120px; text-align: right;">
                                                Pos: ${formatNumber(intron.start)} - ${formatNumber(intron.end)}
                                            </div>
                                        </div>
                                    `;
                }).join('')}
                            </div>
                        </div>
                    ` : ''}

                    <details style="margin-top: 1rem;">
                        <summary style="cursor: pointer; color: var(--primary); font-size: 0.9rem;">Ver Lista de Exones</summary>
                        <div style="margin-top: 0.5rem; padding: 10px; background: rgba(0,0,0,0.2); border-radius: 6px;">
                            <ul style="margin: 0; padding-left: 1.2rem; font-size: 0.85rem; color: #a0aec0;">
                                ${gene.exons.map((exon, i) => `
                                    <li style="margin-bottom: 2px;">Exón ${i + 1}: <strong>${formatNumber(exon.start)} - ${formatNumber(exon.end)}</strong> (${formatNumber(exon.length)} pb)</li>
                                `).join('')}
                            </ul>
                        </div>
                    </details>
                </div>
            `).join('')}
            ${structure.genes_with_structure.length > 10 ? `<p style="text-align: center; color: var(--text-muted); font-size: 0.9rem;">... y otros ${structure.total_genes_analyzed - 10} genes más.</p>` : ''}
        ` : '<div style="text-align: center; padding: 2rem; background: rgba(255,255,255,0.02); border-radius: 1rem;">' +
        '<div style="font-size: 2rem; margin-bottom: 1rem;">🔬</div>' +
        '<p style="margin: 0; color: var(--text-secondary);">No se detectó estructura de intrones/exones en este genoma.<br>' +
        '<small style="color: var(--text-muted);">Común en genomas bacterianos y virales compactos.</small></p>' +
        '</div>'}
        `;
}



function renderComparison(comparison, genome1, genome2) {

    const comp = comparison.comparisons;

    const sim = comparison.similarity;



    // Determinar color de similitud

    const getSimilarityColor = (percent) => {

        if (percent >= 90) return '#48bb78'; // Verde

        if (percent >= 70) return '#ed8936'; // Naranja

        if (percent >= 50) return '#f093fb'; // Rosa

        return '#f56565'; // Rojo

    };



    const similarityColor = getSimilarityColor(sim.overall_similarity);



    return `

        <!--Tarjeta de Similitud Principal-->
        <div style="background: linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2)); padding: 2rem; border-radius: 1rem; border: 2px solid ${similarityColor}; margin-bottom: 2rem; text-align: center;">

            <h3 style="margin-bottom: 1rem; color: var(--text-primary);">Índice de Similitud Global</h3>

            <div style="font-size: 4rem; font-weight: 900; color: ${similarityColor}; text-shadow: 0 0 30px ${similarityColor}50;">

                ${sim.overall_similarity}%

            </div>

            <p style="margin-top: 1rem; color: var(--text-secondary); font-size: 1.1rem;">

                ${sim.overall_similarity >= 90 ? '🟢 Genomas Altamente Similares' :

            sim.overall_similarity >= 70 ? '🟠 Genomas Moderadamente Similares' :

                sim.overall_similarity >= 50 ? '🟣 Genomas Con Algunas Similitudes' :

                    '🔴 Genomas Muy Diferentes'}

            </p>

        </div>



        <!--Métricas de Similitud-->

        <h3 style="margin-top: 2rem; margin-bottom: 1rem;">Métricas de Similitud</h3>

        <div class="data-grid" style="grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));">

            <div class="data-item" style="background: linear-gradient(135deg, rgba(72, 187, 120, 0.1), rgba(56, 161, 105, 0.1)); border-left: 4px solid #48bb78;">

                <div class="data-label">Similitud GC</div>

                <div class="data-value" style="color: #48bb78;">${sim.gc_similarity}%</div>

            </div>

            <div class="data-item" style="background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1)); border-left: 4px solid #667eea;">

                <div class="data-label">Densidad Génica</div>

                <div class="data-value" style="color: #667eea;">${sim.gene_density_similarity}%</div>

            </div>

            <div class="data-item" style="background: linear-gradient(135deg, rgba(240, 147, 251, 0.1), rgba(245, 101, 185, 0.1)); border-left: 4px solid #f093fb;">

                <div class="data-label">Diferencia de Tamaño</div>

                <div class="data-value" style="color: #f093fb;">${comp.length.percent_diff}%</div>

            </div>

        </div>



        <!--Comparación de Composición Genómica-->

        <h3 style="margin-top: 2rem; margin-bottom: 1rem;">Composición Genómica Comparada</h3>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 2rem;">

            <div class="chart-container" style="height: 350px;">

                <canvas id="composition-chart-1"></canvas>

            </div>

            <div class="chart-container" style="height: 350px;">

                <canvas id="composition-chart-2"></canvas>

            </div>

        </div>



        <!--Tabla Comparativa Detallada-->

        <h3 style="margin-top: 2rem; margin-bottom: 1rem;">Comparación Detallada</h3>

        <div style="overflow-x: auto;">

            <table class="info-table comparison-table">

                <thead>

                    <tr style="background: linear-gradient(135deg, rgba(102, 126, 234, 0.2), rgba(118, 75, 162, 0.2));">

                        <td><strong>Métrica</strong></td>

                        <td style="color: #667eea;"><strong>${genome1.basic_info.scientific_name}</strong></td>
                        <td style="color: #f093fb;"><strong>${genome2.basic_info.scientific_name}</strong></td>

                        <td style="color: #48bb78;"><strong>Diferencia</strong></td>

                    </tr>

                </thead>

                <tbody>

                    <tr>

                        <td><strong>Longitud Total</strong></td>

                        <td>${formatNumber(comp.length.genome1)} pb</td>

                        <td>${formatNumber(comp.length.genome2)} pb</td>

                        <td><span style="color: #ed8936;">${formatNumber(comp.length.difference)} pb (${comp.length.percent_diff}%)</span></td>

                    </tr>

                    <tr>

                        <td><strong>Contenido GC</strong></td>

                        <td>${comp.gc_content.genome1}%</td>

                        <td>${comp.gc_content.genome2}%</td>

                        <td><span style="color: ${Math.abs(comp.gc_content.difference) < 5 ? '#48bb78' : '#ed8936'};">${comp.gc_content.difference}%</span></td>

                    </tr>

                    <tr>

                        <td><strong>Genes CDS</strong></td>

                        <td>${formatNumber(comp.genes.genome1_cds)}</td>

                        <td>${formatNumber(comp.genes.genome2_cds)}</td>

                        <td><span style="color: #667eea;">${formatNumber(comp.genes.difference)}</span></td>

                    </tr>

                    <tr>

                        <td><strong>Distancia Promedio entre Genes</strong></td>

                        <td>${formatNumber(comp.gene_distances.genome1_avg)} pb</td>

                        <td>${formatNumber(comp.gene_distances.genome2_avg)} pb</td>

                        <td><span style="color: #f093fb;">${formatNumber(comp.gene_distances.difference)} pb</span></td>

                    </tr>

                    <tr>

                        <td><strong>Densidad Génica</strong></td>

                        <td>${((comp.genes.genome1_cds / comp.length.genome1) * 1000000).toFixed(2)} genes/Mb</td>

                        <td>${((comp.genes.genome2_cds / comp.length.genome2) * 1000000).toFixed(2)} genes/Mb</td>

                        <td><span style="color: #48bb78;">${(((comp.genes.genome1_cds / comp.length.genome1) - (comp.genes.genome2_cds / comp.length.genome2)) * 1000000).toFixed(2)} genes/Mb</span></td>

                    </tr>

                </tbody>

            </table>

        </div>



        <!--Gráfico de Barras Comparativo-->

        <h3 style="margin-top: 2rem; margin-bottom: 1rem;">Comparación Visual de Métricas</h3>

        <div class="chart-container" style="height: 400px;">

            <canvas id="comparison-chart"></canvas>

        </div>



        <!--Comparación de Codones-->

        <h3 style="margin-top: 2rem; margin-bottom: 1rem;">Análisis Comparativo de Codones</h3>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">

            <div class="chart-container" style="height: 350px;">

                <canvas id="codons-chart-1"></canvas>

            </div>

            <div class="chart-container" style="height: 350px;">

                <canvas id="codons-chart-2"></canvas>

            </div>

        </div>



        <!--Resumen Visual-->

        <div style="margin-top: 2rem; padding: 1.5rem; background: rgba(0, 0, 0, 0.2); border-radius: 1rem; border: 1px solid var(--border);">

            <h4 style="margin-bottom: 1rem; color: var(--text-primary);">📊 Resumen Comparativo</h4>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">

                <div style="padding: 1rem; background: rgba(102, 126, 234, 0.1); border-radius: 0.5rem;">

                    <div style="font-size: 0.875rem; color: var(--text-muted);">Genoma más grande</div>

                    <div style="font-size: 1.25rem; font-weight: 700; color: #667eea;">

                        ${comp.length.genome1 > comp.length.genome2 ? genome1.accession_id : genome2.accession_id}

                    </div>

                </div>

                <div style="padding: 1rem; background: rgba(72, 187, 120, 0.1); border-radius: 0.5rem;">

                    <div style="font-size: 0.875rem; color: var(--text-muted);">Más genes CDS</div>

                    <div style="font-size: 1.25rem; font-weight: 700; color: #48bb78;">

                        ${comp.genes.genome1_cds > comp.genes.genome2_cds ? genome1.accession_id : genome2.accession_id}

                    </div>

                </div>

                <div style="padding: 1rem; background: rgba(240, 147, 251, 0.1); border-radius: 0.5rem;">

                    <div style="font-size: 0.875rem; color: var(--text-muted);">Mayor contenido GC</div>

                    <div style="font-size: 1.25rem; font-weight: 700; color: #f093fb;">

                        ${comp.gc_content.genome1 > comp.gc_content.genome2 ? genome1.accession_id : genome2.accession_id}

                    </div>

                </div>

            </div>

        </div>

    `;

}



function renderAIInterpretation(aiInterpretation) {
    if (!aiInterpretation || aiInterpretation.error) {
        return `<div class="error-message" > ${aiInterpretation?.error || 'No disponible'}</div> `;
    }

    return `
        <div class="ai-section" >
            <div class="ai-header">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
                </svg>
                <h3>Análisis por IA</h3>
                <span class="ai-badge">Biólogo Virtual Gemini</span>
            </div>
            
            <!--AI Tabs-->
            <div class="ai-tabs">
                <button class="ai-tab-btn active" onclick="switchAITab(event, 'scientific')">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M8 2a6 6 0 100 12A6 6 0 008 2zm0 10a4 4 0 110-8 4 4 0 010 8z"/>
                    </svg>
                    Interpretación Científica
                </button>
                <button class="ai-tab-btn" onclick="switchAITab(event, 'general')">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 12a5 5 0 110-10 5 5 0 010 10z"/>
                    </svg>
                    Interpretación General
                </button>
                <button class="ai-tab-btn" onclick="switchAITab(event, 'ai-chat')">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M14 1H2a1 1 0 00-1 1v8a1 1 0 001 1h3l3 3 3-3h3a1 1 0 001-1V2a1 1 0 00-1-1z"/>
                    </svg>
                    💬 Preguntar a la IA
                </button>
            </div>
            
            <!--AI Tab Contents-->
            <div id="scientific" class="ai-tab-content active">
                <div class="ai-content-box scientific">
                    <div class="ai-content-header">
                        <span class="ai-level-badge scientific-badge">🔬 Nivel Científico</span>
                        <span class="ai-desc">Análisis técnico detallado para profesionales</span>
                    </div>
                    ${formatAIText(aiInterpretation.scientific_interpretation, 'scientific')}
                </div>
            </div>
            
            <div id="general" class="ai-tab-content">
                <div class="ai-content-box general">
                    <div class="ai-content-header">
                        <span class="ai-level-badge general-badge">📚 Nivel General</span>
                        <span class="ai-desc">Explicación accesible para todos</span>
                    </div>
                    ${formatAIText(aiInterpretation.general_interpretation, 'general')}
                </div>
            </div>

            <div id="ai-chat" class="ai-tab-content">
                ${typeof renderAIChatTab === 'function' ? renderAIChatTab() : '<p class="ai-empty">Chat no disponible.</p>'}
            </div>
        </div>
        `;
}

// Format AI text into professional structured layout

function formatAIText(text, type) {

    if (!text) return '<p class="ai-empty">No hay interpretación disponible.</p>';



    // Split by common section headers

    let formattedText = text;



    // Convert markdown-style headers (###, ##, #)

    formattedText = formattedText.replace(/###\s+(.+)/g, '<h4 class="ai-section-title">$1</h4>');

    formattedText = formattedText.replace(/##\s+(.+)/g, '<h3 class="ai-section-title major">$1</h3>');

    formattedText = formattedText.replace(/#\s+(.+)/g, '<h2 class="ai-section-title main">$1</h2>');



    // Convert bold text (**text**) - debe ir ANTES de las listas

    formattedText = formattedText.replace(/\*\*(.+?)\*\*/g, '<strong class="ai-highlight">$1</strong>');



    // Convert italic text (*text*) - debe ir DESPUÉS de negritas pero ANTES de listas

    formattedText = formattedText.replace(/\*([^*\n]+?)\*/g, '<em>$1</em>');



    // Convert bullet points (ahora los * que quedan son solo de listas)

    formattedText = formattedText.replace(/^[\*\-•]\s+(.+)/gm, '<li class="ai-bullet">$1</li>');



    // Wrap consecutive list items in ul

    formattedText = formattedText.replace(/(<li class="ai-bullet">.+<\/li>\s*)+/g, '<ul class="ai-list">$&</ul>');



    // Convert numbered lists

    formattedText = formattedText.replace(/^\d+\.\s+(.+)/gm, '<li class="ai-numbered">$1</li>');

    formattedText = formattedText.replace(/(<li class="ai-numbered">.+<\/li>\s*)+/g, '<ol class="ai-ordered-list">$&</ol>');



    // Highlight scientific terms in parentheses (more robust regex)
    formattedText = formattedText.replace(/\(([A-Z][A-Za-z0-9\-]*)\)/g, '<span class="ai-term">($1)</span>');

    // Highlight percentages and numbers (improved)
    formattedText = formattedText.replace(/(\d+\.?\d*%)/g, '<span class="ai-stat">$1</span>');
    formattedText = formattedText.replace(/(\d+([.,]\d+)+)/g, '<span class="ai-stat">$1</span>');

    // Remove residual markers if they exist (more comprehensive list)
    formattedText = formattedText.replace(/\[MARCADOR_CIENTIFICO\]/g, '');
    formattedText = formattedText.replace(/\[MARCADOR_GENERAL\]/g, '');
    formattedText = formattedText.replace(/\[MARCADOR_INTERPRETACION\]/g, '');
    formattedText = formattedText.replace(/\[MARCADOR_ESTRUCTURA\]/g, '');
    formattedText = formattedText.replace(/\[MARCADOR_FUNCIONAL\]/g, '');
    formattedText = formattedText.replace(/\[MARCADOR_COMPARATIVO\]/g, '');
    formattedText = formattedText.replace(/\[SCIENTIFIC_INTERPRETATION\]/g, '');
    formattedText = formattedText.replace(/\[GENERAL_INTERPRETATION\]/g, '');
    formattedText = formattedText.replace(/\[AI_INTERPRETATION\]/g, '');
    formattedText = formattedText.replace(/\[ANALYSIS_REPORT\]/g, '');
    formattedText = formattedText.replace(/\[GENOME_SUMMARY\]/g, '');
    formattedText = formattedText.replace(/\[TECHNICAL_DETAILS\]/g, '');
    formattedText = formattedText.replace(/\[ACCESSIBLE_EXPLANATION\]/g, '');
    formattedText = formattedText.replace(/\[\/SCIENTIFIC_INTERPRETATION\]/g, '');
    formattedText = formattedText.replace(/\[\/GENERAL_INTERPRETATION\]/g, '');
    formattedText = formattedText.replace(/\[\/AI_INTERPRETATION\]/g, '');
    
    // Clean up any double spaces or empty markers that might be left
    formattedText = formattedText.replace(/\s{2,}/g, ' ');

    // Create paragraphs from line breaks (handling single breaks too)
    const paragraphs = formattedText.split(/\n+/).filter(p => p.trim());



    const colorClass = type === 'scientific' ? 'scientific' : 'general';



    return `
        <div class="ai-text ${colorClass}" >
            ${paragraphs.map(para => {
        // Skip if already wrapped in a block element
        if (para.trim().startsWith('<h') || para.trim().startsWith('<ul') ||
            para.trim().startsWith('<ol') || para.trim().startsWith('<div')) {
            return `<div class="ai-block">${para}</div>`;
        }
        return `<p class="ai-paragraph">${para}</p>`;
    }).join('')
        }
        </div>
        `;

}



// Chart Rendering

// renderDistributionChart is now replaced by updateDistribution()



function renderComparisonChart(comparison, genome1, genome2) {

    const canvas = document.getElementById('comparison-chart');

    if (!canvas) return;



    const ctx = canvas.getContext('2d');

    const comp = comparison.comparisons;



    new Chart(ctx, {

        type: 'bar',

        data: {

            labels: ['Longitud (normalizado)', 'Contenido GC (%)', 'Genes CDS (normalizado)'],

            datasets: [

                {
                    label: genome1.basic_info.scientific_name,
                    data: [
                        (comp.length.genome1 / Math.max(comp.length.genome1, comp.length.genome2)) * 100,
                        comp.gc_content.genome1,
                        (comp.genes.genome1_cds / Math.max(comp.genes.genome1_cds, comp.genes.genome2_cds)) * 100
                    ],
                    backgroundColor: 'rgba(102, 126, 234, 0.8)',
                    borderColor: '#667eea',
                    borderWidth: 2
                },
                {
                    label: genome2.basic_info.scientific_name,

                    data: [

                        (comp.length.genome2 / Math.max(comp.length.genome1, comp.length.genome2)) * 100,

                        comp.gc_content.genome2,

                        (comp.genes.genome2_cds / Math.max(comp.genes.genome1_cds, comp.genes.genome2_cds)) * 100

                    ],

                    backgroundColor: 'rgba(240, 147, 251, 0.8)',

                    borderColor: '#f093fb',

                    borderWidth: 2

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {

                legend: {

                    labels: {

                        color: '#ffffff',

                        font: { size: 14, weight: 'bold' }

                    }

                },

                title: {

                    display: true,

                    text: 'Comparación de Métricas Principales',

                    color: '#ffffff',

                    font: { size: 16, weight: 'bold' }

                }

            },

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: { color: '#a0aec0', font: { size: 12 } },

                    grid: { color: 'rgba(255, 255, 255, 0.1)' }

                },

                x: {

                    ticks: { color: '#a0aec0', font: { size: 12 } },

                    grid: { color: 'rgba(255, 255, 255, 0.05)' }

                }

            }

        }

    });

}



function renderCompositionCharts(genome1, genome2) {

    const canvas1 = document.getElementById('composition-chart-1');

    const canvas2 = document.getElementById('composition-chart-2');

    if (!canvas1 || !canvas2) return;



    // Genome 1 composition

    new Chart(canvas1.getContext('2d'), {

        type: 'pie',

        data: {

            labels: ['GC Content', 'AT Content'],

            datasets: [{

                data: [genome1.gc_content, 100 - genome1.gc_content],

                backgroundColor: [

                    'rgba(102, 126, 234, 0.8)',

                    'rgba(118, 75, 162, 0.6)'

                ],

                borderColor: ['#667eea', '#764ba2'],

                borderWidth: 2

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {

                legend: {

                    labels: { color: '#ffffff', font: { size: 12 } }

                },

                title: {

                    display: true,

                    text: `${genome1.basic_info.scientific_name} - Composición`,

                    color: '#667eea',

                    font: { size: 14, weight: 'bold' }

                }

            }

        }

    });



    // Genome 2 composition

    new Chart(canvas2.getContext('2d'), {

        type: 'pie',

        data: {

            labels: ['GC Content', 'AT Content'],

            datasets: [{

                data: [genome2.gc_content, 100 - genome2.gc_content],

                backgroundColor: [

                    'rgba(240, 147, 251, 0.8)',

                    'rgba(245, 101, 185, 0.6)'

                ],

                borderColor: ['#f093fb', '#f565b9'],

                borderWidth: 2

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {

                legend: {

                    labels: { color: '#ffffff', font: { size: 12 } }

                },

                title: {

                    display: true,

                    text: `${genome2.basic_info.scientific_name} - Composición`,

                    color: '#f093fb',

                    font: { size: 14, weight: 'bold' }

                }

            }

        }

    });

}



function renderCodonComparisonCharts(genome1, genome2) {

    const canvas1 = document.getElementById('codons-chart-1');

    const canvas2 = document.getElementById('codons-chart-2');

    if (!canvas1 || !canvas2) return;



    const codons1 = genome1.codons_analysis;

    const codons2 = genome2.codons_analysis;



    // Genome 1 codons

    new Chart(canvas1.getContext('2d'), {

        type: 'bar',

        data: {

            labels: ['ATG (Start)', 'TAA (Stop)', 'TAG (Stop)', 'TGA (Stop)'],

            datasets: [{

                label: 'Codones Encontrados',

                data: [

                    codons1.start_codons.ATG.total,

                    codons1.stop_codons.TAA.total,

                    codons1.stop_codons.TAG.total,

                    codons1.stop_codons.TGA.total

                ],

                backgroundColor: [

                    'rgba(72, 187, 120, 0.8)',

                    'rgba(237, 137, 54, 0.8)',

                    'rgba(245, 101, 101, 0.8)',

                    'rgba(102, 126, 234, 0.8)'

                ],

                borderColor: ['#48bb78', '#ed8936', '#f56565', '#667eea'],

                borderWidth: 2

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {

                legend: { display: false },

                title: {

                    display: true,

                    text: `${genome1.basic_info.scientific_name} - Codones`,

                    color: '#667eea',

                    font: { size: 14, weight: 'bold' }

                }

            },

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: { color: '#a0aec0' },

                    grid: { color: 'rgba(255, 255, 255, 0.1)' }

                },

                x: {

                    ticks: { color: '#a0aec0', font: { size: 10 } },

                    grid: { color: 'rgba(255, 255, 255, 0.05)' }

                }

            }

        }

    });



    // Genome 2 codons

    new Chart(canvas2.getContext('2d'), {

        type: 'bar',

        data: {

            labels: ['ATG (Start)', 'TAA (Stop)', 'TAG (Stop)', 'TGA (Stop)'],

            datasets: [{

                label: 'Codones Encontrados',

                data: [

                    codons2.start_codons.ATG.total,

                    codons2.stop_codons.TAA.total,

                    codons2.stop_codons.TAG.total,

                    codons2.stop_codons.TGA.total

                ],

                backgroundColor: [

                    'rgba(72, 187, 120, 0.8)',

                    'rgba(237, 137, 54, 0.8)',

                    'rgba(245, 101, 101, 0.8)',

                    'rgba(240, 147, 251, 0.8)'

                ],

                borderColor: ['#48bb78', '#ed8936', '#f56565', '#f093fb'],

                borderWidth: 2

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: true,

            plugins: {

                legend: { display: false },

                title: {

                    display: true,

                    text: `${genome2.basic_info.scientific_name} - Codones`,

                    color: '#f093fb',

                    font: { size: 14, weight: 'bold' }

                }

            },

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: { color: '#a0aec0' },

                    grid: { color: 'rgba(255, 255, 255, 0.1)' }

                },

                x: {

                    ticks: { color: '#a0aec0', font: { size: 10 } },

                    grid: { color: 'rgba(255, 255, 255, 0.05)' }

                }

            }

        }

    });

}



// Tab Switching

function switchTab(event, tabId) {

    const tabBtns = event.target.closest('.result-card').querySelectorAll('.tab-btn');

    const tabContents = event.target.closest('.result-card').querySelectorAll('.tab-content');



    tabBtns.forEach(btn => btn.classList.remove('active'));

    tabContents.forEach(content => content.classList.remove('active'));



    event.target.classList.add('active');


    const content = document.getElementById(tabId);
    if (content) {
        content.classList.add('active');
    }
}



// PDF Download

async function downloadPDF() {

    if (!currentResults) return;



    showLoading('Generando PDF...');



    try {

        let requestBody;



        if (currentResults.type === 'single') {

            requestBody = {

                type: 'single',

                data: currentResults.data,

                ai_interpretation: currentResults.ai

            };

        } else {

            requestBody = {

                type: 'comparison',

                data: currentResults.data,

                genome1: currentResults.genome1,

                genome2: currentResults.genome2,

                ai_interpretation: currentResults.ai

            };

        }



        const response = await fetch(`${API_BASE}/api/download-pdf`, {

            method: 'POST',

            headers: {

                'Content-Type': 'application/json'

            },

            body: JSON.stringify(requestBody)

        });



        if (!response.ok) {

            throw new Error('Error al generar PDF');

        }



        const blob = await response.blob();

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');

        a.href = url;

        a.download = `genome_analysis_${Date.now()}.pdf`;

        document.body.appendChild(a);

        a.click();

        window.URL.revokeObjectURL(url);

        document.body.removeChild(a);



        showSuccess('PDF descargado exitosamente');

    } catch (error) {

        showError(error.message);

    } finally {

        hideLoading();

    }

}



// UI Helpers

function showLoading(text = 'Cargando...') {

    const loadingText = loading.querySelector('.loading-text');

    if (loadingText) loadingText.textContent = text;

    loading.classList.remove('hidden');

}



function hideLoading() {

    loading.classList.add('hidden');

}



function showError(message) {

    const errorDiv = document.createElement('div');

    errorDiv.className = 'error-message';

    errorDiv.textContent = message;



    results.innerHTML = '';

    results.appendChild(errorDiv);

    results.classList.remove('hidden');



    setTimeout(() => {

        errorDiv.remove();

    }, 5000);

}



function showSuccess(message) {

    const successDiv = document.createElement('div');

    successDiv.className = 'success-message';

    successDiv.textContent = message;



    document.querySelector('.container').appendChild(successDiv);



    setTimeout(() => {

        successDiv.remove();

    }, 3000);

}



// Utility Functions

function formatNumber(num) {

    return num?.toLocaleString('es-ES') || '0';

}



function formatText(text) {

    if (!text) return 'No disponible';

    return text.replace(/\n/g, '<br>');

}



// Make functions globally accessible

window.switchTab = switchTab;

window.downloadPDF = downloadPDF;



// AI Tab Switching

function switchAITab(event, tabId) {

    const aiSection = event.target.closest('.ai-section');

    const tabBtns = aiSection.querySelectorAll('.ai-tab-btn');

    const tabContents = aiSection.querySelectorAll('.ai-tab-content');



    tabBtns.forEach(btn => btn.classList.remove('active'));

    tabContents.forEach(content => content.classList.remove('active'));



    event.target.classList.add('active');

    const content = document.getElementById(tabId);
    if (content) {
        content.classList.add('active');
    }
}



window.switchAITab = switchAITab;



// Gene Sorting Function

function sortGenes(sortBy, genomeId = 'default') {

    if (!window.geneDataStore || !window.geneDataStore[genomeId]) return;



    const data = window.geneDataStore[genomeId];



    // Toggle sort order if clicking the same button

    if (data.sortBy === sortBy) {

        data.sortOrder = data.sortOrder === 'asc' ? 'desc' : 'asc';

    } else {

        data.sortBy = sortBy;

        data.sortOrder = 'asc';

    }



    // Sort the data

    const sorted = [...data.original].sort((a, b) => {

        let compareA, compareB;



        if (sortBy === 'length') {

            compareA = a.location.end - a.location.start;

            compareB = b.location.end - b.location.start;

        } else if (sortBy === 'position') {

            compareA = a.location.start;

            compareB = b.location.start;

        } else if (sortBy === 'name') {

            compareA = a.gene.toLowerCase();

            compareB = b.gene.toLowerCase();

            return data.sortOrder === 'asc'

                ? compareA.localeCompare(compareB)

                : compareB.localeCompare(a.gene.toLowerCase());

        }



        return data.sortOrder === 'asc'

            ? compareA - compareB

            : compareB - compareA;

    });



    data.current = sorted;



    // Update table

    const tbody = document.getElementById(`gene-table-body-${genomeId}`);

    if (!tbody) return;



    tbody.innerHTML = sorted.map((cds, index) => `

        <tr >

            <td style="color: var(--text-muted);">${index + 1}</td>

            <td><strong style="color: var(--primary);">${cds.gene}</strong></td>

            <td>${cds.product}</td>

            <td>${formatNumber(cds.location.start)}</td>

            <td>${formatNumber(cds.location.end)}</td>

            <td><span style="color: var(--accent);">${formatNumber(cds.location.end - cds.location.start)} pb</span></td>

            <td>${cds.location.strand === 1 ? '<span style="color: #48bb78;">→ (+)</span>' : '<span style="color: #ed8936;">← (−)</span>'}</td>

        </tr>

        `).join('');



    // Update button styles for this specific genome's buttons

    const table = document.getElementById(`gene-table-${genomeId}`);

    if (!table) return;



    const container = table.closest('.tab-content') || table.parentElement.parentElement;

    const buttons = container.querySelectorAll('.sort-btn');



    buttons.forEach(btn => {

        btn.style.background = 'rgba(255, 255, 255, 0.1)';

        btn.style.border = '1px solid var(--border)';

        // Remove indicators

        btn.innerHTML = btn.innerHTML.replace(/[↑↓]/g, '').trim();

    });



    const activeBtn = event.target;

    activeBtn.style.background = 'linear-gradient(135deg, var(--primary), var(--secondary))';

    activeBtn.style.border = 'none';



    // Add sort indicator

    const indicator = data.sortOrder === 'asc' ? ' ↑' : ' ↓';

    activeBtn.innerHTML = activeBtn.innerHTML + indicator;

}



window.sortGenes = sortGenes;



// ============================================================================

// NUEVAS FUNCIONES DE VISUALIZACI�N

// ============================================================================



