/**
 * Funciones adicionales de visualización de gráficos para GenomeAnalyzer
 */

// Registro global de instancias de Chart para destruirlas correctamente
window.chartInstances = window.chartInstances || {};

// Helper: Destruir chart existente si existe
function destroyChart(canvasId) {
    if (window.chartInstances[canvasId]) {
        window.chartInstances[canvasId].destroy();
        delete window.chartInstances[canvasId];
    }
}

// Helper: Calcular composición de nucleótidos
function calculateNucleotideComposition(analysis) {
    const gcContent = analysis.gc_content;
    const atContent = 100 - gcContent;
    return {
        A: Math.round(atContent / 2 * 10) / 10,
        T: Math.round(atContent / 2 * 10) / 10,
        C: Math.round(gcContent / 2 * 10) / 10,
        G: Math.round(gcContent / 2 * 10) / 10
    };
}

// Helper: Calcular distribución de hebras
function calculateStrandDistribution(genes) {
    const plus = genes.filter(g => g.location.strand === 1).length;
    const minus = genes.filter(g => g.location.strand === -1).length;
    return { plus, minus };
}

// Helper: Calcular distribución de longitud de genes
function calculateGeneLengthDistribution(genes) {
    const lengths = genes.map(g => g.location.end - g.location.start);

    const bins = [
        { label: '0-500 pb', min: 0, max: 500, count: 0 },
        { label: '500-1k pb', min: 500, max: 1000, count: 0 },
        { label: '1k-2k pb', min: 1000, max: 2000, count: 0 },
        { label: '2k-5k pb', min: 2000, max: 5000, count: 0 },
        { label: '5k+ pb', min: 5000, max: Infinity, count: 0 }
    ];

    lengths.forEach(length => {
        const bin = bins.find(b => length >= b.min && length < b.max);
        if (bin) bin.count++;
    });

    return bins;
}

// Gráfico de composición de nucleótidos
function renderNucleotideChart(analysis, canvasId = 'nucleotide-chart') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    // Destruir chart existente si existe
    destroyChart(canvasId);

    const ctx = canvas.getContext('2d');
    const composition = calculateNucleotideComposition(analysis);

    window.chartInstances[canvasId] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Adenina (A)', 'Timina (T)', 'Citosina (C)', 'Guanina (G)'],
            datasets: [{
                data: [composition.A, composition.T, composition.C, composition.G],
                backgroundColor: [
                    'rgba(72, 187, 120, 0.8)',
                    'rgba(237, 137, 54, 0.8)',
                    'rgba(102, 126, 234, 0.8)',
                    'rgba(240, 147, 251, 0.8)'
                ],
                borderColor: [
                    'rgba(72, 187, 120, 1)',
                    'rgba(237, 137, 54, 1)',
                    'rgba(102, 126, 234, 1)',
                    'rgba(240, 147, 251, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'right',
                    labels: { color: 'rgba(255, 255, 255, 0.9)', font: { size: 12 } }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    }
                }
            }
        }
    });
}

// Gráfico de distribución de hebras
function renderStrandChart(genes, canvasId = 'strand-chart') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    // Destruir chart existente si existe
    destroyChart(canvasId);

    const ctx = canvas.getContext('2d');
    const distribution = calculateStrandDistribution(genes);

    window.chartInstances[canvasId] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Hebra + (Forward)', 'Hebra - (Reverse)'],
            datasets: [{
                label: 'Número de Genes',
                data: [distribution.plus, distribution.minus],
                backgroundColor: [
                    'rgba(72, 187, 120, 0.7)',
                    'rgba(237, 137, 54, 0.7)'
                ],
                borderColor: [
                    'rgba(72, 187, 120, 1)',
                    'rgba(237, 137, 54, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            indexAxis: 'y',
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const total = distribution.plus + distribution.minus;
                            const percent = ((context.parsed.x / total) * 100).toFixed(1);
                            return context.parsed.x + ' genes (' + percent + '%)';
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    ticks: { color: 'rgba(255, 255, 255, 0.7)' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                },
                y: {
                    ticks: { color: 'rgba(255, 255, 255, 0.9)' },
                    grid: { display: false }
                }
            }
        }
    });
}

// Gráfico mejorado de codones
function renderCodonChart(codons, canvasId = 'codon-chart') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    // Destruir chart existente si existe
    destroyChart(canvasId);

    const ctx = canvas.getContext('2d');
    const startCodon = codons.start_codons.ATG;
    const stopCodons = codons.stop_codons;

    window.chartInstances[canvasId] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['ATG (START)', 'TAA (STOP)', 'TAG (STOP)', 'TGA (STOP)'],
            datasets: [{
                label: 'Funcionales (en genes)',
                data: [
                    startCodon.functional || 0,
                    stopCodons.TAA.functional || 0,
                    stopCodons.TAG.functional || 0,
                    stopCodons.TGA.functional || 0
                ],
                backgroundColor: 'rgba(72, 187, 120, 0.7)',
                borderColor: 'rgba(72, 187, 120, 1)',
                borderWidth: 2
            }, {
                label: 'Fuera de CDS',
                data: [
                    startCodon.false || 0,
                    stopCodons.TAA.false || 0,
                    stopCodons.TAG.false || 0,
                    stopCodons.TGA.false || 0
                ],
                backgroundColor: 'rgba(237, 137, 54, 0.7)',
                borderColor: 'rgba(237, 137, 54, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { labels: { color: 'rgba(255, 255, 255, 0.9)' } },
                tooltip: { mode: 'index', intersect: false }
            },
            scales: {
                x: {
                    stacked: true,
                    ticks: { color: 'rgba(255, 255, 255, 0.9)' },
                    grid: { display: false }
                },
                y: {
                    stacked: true,
                    ticks: { color: 'rgba(255, 255, 255, 0.7)' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            }
        }
    });
}

// Gráfico de distribución de longitud de genes
function renderGeneLengthHistogram(genes, canvasId = 'gene-length-chart') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    // Destruir chart existente si existe
    destroyChart(canvasId);

    const ctx = canvas.getContext('2d');
    const bins = calculateGeneLengthDistribution(genes);

    window.chartInstances[canvasId] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: bins.map(b => b.label),
            datasets: [{
                label: 'Número de Genes',
                data: bins.map(b => b.count),
                backgroundColor: 'rgba(102, 126, 234, 0.7)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const total = bins.reduce((sum, b) => sum + b.count, 0);
                            const percent = ((context.parsed.y / total) * 100).toFixed(1);
                            return context.parsed.y + ' genes (' + percent + '%)';
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: { color: 'rgba(255, 255, 255, 0.9)' },
                    grid: { display: false }
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: 'rgba(255, 255, 255, 0.7)' },
                    grid: { color: 'rgba(255, 255, 255, 0.1)' }
                }
            }
        }
    });
}

// Exponer funciones globalmente
window.renderNucleotideChart = renderNucleotideChart;
window.renderStrandChart = renderStrandChart;
window.renderCodonChart = renderCodonChart;
window.renderGeneLengthHistogram = renderGeneLengthHistogram;
