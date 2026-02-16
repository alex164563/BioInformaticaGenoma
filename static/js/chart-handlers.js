/**
 * Event handlers para renderizar gráficos cuando cambian las pestañas
 */

// Guardar el análisis actual para acceder a él desde los listeners
let currentAnalysisData = null;

// Override the switchTab function to trigger chart rendering
(function () {
    const originalSwitchTab = window.switchTab;

    window.switchTab = function (event, tabId) {
        // Call original function
        if (originalSwitchTab) {
            originalSwitchTab(event, tabId);
        }

        // Render charts based on the tab
        setTimeout(() => {
            if (!currentAnalysisData) return;

            // Modo Individual
            if (tabId === 'basic' && document.getElementById('nucleotide-chart')) {
                renderNucleotideChart(currentAnalysisData);
            }
            else if (tabId === 'genes') {
                if (document.getElementById('strand-chart-default')) {
                    renderStrandChart(currentAnalysisData.genes_analysis.cds_details, 'strand-chart-default');
                }
                if (document.getElementById('gene-length-chart-default')) {
                    renderGeneLengthHistogram(currentAnalysisData.genes_analysis.cds_details, 'gene-length-chart-default');
                }
                // Trigger Genome Browser redraw
                if (window._genomeBrowserRedraw) {
                    setTimeout(() => window._genomeBrowserRedraw(), 50);
                }
            }
            else if (tabId === 'codons' && document.getElementById('codon-chart')) {
                renderCodonChart(currentAnalysisData.codons_analysis);
            }
            // Modo Comparación - Genoma 1
            else if (tabId === 'genome1' && currentAnalysisData.genome1) {
                setTimeout(() => {
                    if (document.getElementById('nucleotide-chart-genome1')) {
                        renderNucleotideChart(currentAnalysisData.genome1, 'nucleotide-chart-genome1');
                    }
                    if (document.getElementById('strand-chart-genome1')) {
                        renderStrandChart(currentAnalysisData.genome1.genes_analysis.cds_details, 'strand-chart-genome1');
                    }
                    if (document.getElementById('gene-length-chart-genome1')) {
                        renderGeneLengthHistogram(currentAnalysisData.genome1.genes_analysis.cds_details, 'gene-length-chart-genome1');
                    }
                    if (document.getElementById('codon-chart-genome1')) {
                        renderCodonChart(currentAnalysisData.genome1.codons_analysis, 'codon-chart-genome1');
                    }
                }, 100);
            }
            // Modo Comparación - Genoma 2
            else if (tabId === 'genome2' && currentAnalysisData.genome2) {
                setTimeout(() => {
                    if (document.getElementById('nucleotide-chart-genome2')) {
                        renderNucleotideChart(currentAnalysisData.genome2, 'nucleotide-chart-genome2');
                    }
                    if (document.getElementById('strand-chart-genome2')) {
                        renderStrandChart(currentAnalysisData.genome2.genes_analysis.cds_details, 'strand-chart-genome2');
                    }
                    if (document.getElementById('gene-length-chart-genome2')) {
                        renderGeneLengthHistogram(currentAnalysisData.genome2.genes_analysis.cds_details, 'gene-length-chart-genome2');
                    }
                    if (document.getElementById('codon-chart-genome2')) {
                        renderCodonChart(currentAnalysisData.genome2.codons_analysis, 'codon-chart-genome2');
                    }
                }, 100);
            }
        }, 100);
    };
})();

// Hook into displaySingleResults to render charts
(function () {
    const originalDisplaySingleResults = window.displaySingleResults;

    window.displaySingleResults = function (analysis, aiInterpretation) {
        // Save analysis data
        currentAnalysisData = analysis;

        // Call original function
        if (originalDisplaySingleResults) {
            const result = originalDisplaySingleResults.call(this, analysis, aiInterpretation);

            // Render initial charts
            setTimeout(() => {
                // Basic tab charts
                if (document.getElementById('nucleotide-chart')) {
                    renderNucleotideChart(analysis);
                }

                // Distribution tab chart (original)
                if (document.getElementById('distribution-chart')) {
                    renderDistributionChart(analysis);
                }
            }, 150);

            return result;
        }
    };
})();

// Hook into displayComparisonResults to render charts
(function () {
    const originalDisplayComparisonResults = window.displayComparisonResults;

    window.displayComparisonResults = function (comparison, genome1, genome2, aiInterpretation) {
        // Save data
        currentAnalysisData = {
            comparison,
            genome1,
            genome2
        };

        // Call original function
        if (originalDisplayComparisonResults) {
            const result = originalDisplayComparisonResults.call(this, comparison, genome1, genome2, aiInterpretation);

            // Render comparison charts after a delay
            setTimeout(() => {
                if (document.getElementById('comparison-chart')) {
                    renderComparisonChart(comparison, genome1, genome2);
                }
                if (document.getElementById('composition-chart-g1')) {
                    renderCompositionCharts(genome1, genome2);
                }
                if (document.getElementById('codon-comparison-chart-g1')) {
                    renderCodonComparisonCharts(genome1, genome2);
                }
            }, 150);

            return result;
        }
    };
})();
