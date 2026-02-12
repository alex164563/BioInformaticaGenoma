/**
 * Override para corregir el gráfico de distribución original
 * Este archivo sobrescribe renderDistributionChart para usar el sistema de destrucción
 */

// Sobrescribir renderDistributionChart para usar el sistema de gestión de instancias
(function () {
    // Esperar a que window.renderDistributionChart esté definida
    const originalRender = window.renderDistributionChart;

    window.renderDistributionChart = function (analysis) {
        const canvas = document.getElementById('distribution-chart');
        if (!canvas) return;

        // Destruir instancia anterior si existe
        if (window.chartInstances && window.chartInstances['distribution-chart']) {
            window.chartInstances['distribution-chart'].destroy();
            delete window.chartInstances['distribution-chart'];
        }

        const ctx = canvas.getContext('2d');

        // Extraer datos de distribución
        const genes = analysis.genes_analysis;
        const codons = analysis.codons_analysis;

        // Crear el gráfico
        window.chartInstances = window.chartInstances || {};
        window.chartInstances['distribution-chart'] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Genes CDS', 'Total Genes', 'Codones START (ATG)', 'Codones STOP'],
                datasets: [{
                    label: 'Cantidad',
                    data: [
                        genes.total_cds,
                        genes.total_genes,
                        codons.start_codons.ATG.total,
                        codons.stop_codons.TAA.total + codons.stop_codons.TAG.total + codons.stop_codons.TGA.total
                    ],
                    backgroundColor: [
                        'rgba(72, 187, 120, 0.7)',
                        'rgba(102, 126, 234, 0.7)',
                        'rgba(237, 137, 54, 0.7)',
                        'rgba(240, 147, 251, 0.7)'
                    ],
                    borderColor: [
                        'rgba(72, 187, 120, 1)',
                        'rgba(102, 126, 234, 1)',
                        'rgba(237, 137, 54, 1)',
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
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return context.parsed.y.toLocaleString() + ' elementos';
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.9)'
                        },
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: 'rgba(255, 255, 255, 0.7)'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    }
                }
            }
        });
    };
})();

// También sobrescribir renderComparisonChart por si acaso
(function () {
    const originalRender = window.renderComparisonChart;

    if (originalRender) {
        window.renderComparisonChart = function (comparison, genome1, genome2) {
            const canvas = document.getElementById('comparison-chart');
            if (!canvas) return;

            // Destruir instancia anterior si existe
            if (window.chartInstances && window.chartInstances['comparison-chart']) {
                window.chartInstances['comparison-chart'].destroy();
                delete window.chartInstances['comparison-chart'];
            }

            // Llamar a la función original o recrear
            if (originalRender) {
                originalRender.call(this, comparison, genome1, genome2);
            }
        };
    }
})();
