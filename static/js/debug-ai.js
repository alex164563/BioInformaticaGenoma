/**
 * DEBUG: Archivo temporal para debuggear el problema de AI interpretation
 * Este archivo intercepta la respuesta del backend para ver qué datos están llegando
 */

(function () {
    console.log('[DEBUG] Iniciando debugging de AI interpretation');

    // Override del fetch original para comparación
    const originalFetch = window.fetch;

    window.fetch = function (url, options) {
        return originalFetch.apply(this, arguments).then(response => {
            // Clonar la respuesta para poder leerla sin consumirla
            const clonedResponse = response.clone();

            // Si es la API de análisis o comparación, loguear los datos
            if (url.includes('/api/analyze') || url.includes('/api/compare')) {
                clonedResponse.json().then(data => {
                    console.log(`[DEBUG] Respuesta completa de ${url}:`, data);
                    console.log('[DEBUG] ai_interpretation:', data.ai_interpretation);
                    console.log('[DEBUG] Tipo de ai_interpretation:', typeof data.ai_interpretation);

                    if (data.ai_interpretation) {
                        console.log('[DEBUG] Contenido de ai_interpretation:');
                        console.log('[DEBUG]   - scientific_interpretation:', data.ai_interpretation.scientific_interpretation);
                        console.log('[DEBUG]   - general_interpretation:', data.ai_interpretation.general_interpretation);
                        console.log('[DEBUG]   - error:', data.ai_interpretation.error);
                    }
                }).catch(err => {
                    console.error('[DEBUG] Error parseando JSON:', err);
                });
            }

            return response;
        });
    };

    // Override de displaySingleResults para ver qué parámetros recibe
    const originalDisplaySingle = window.displaySingleResults;

    if (originalDisplaySingle) {
        window.displaySingleResults = function (analysis, aiInterpretation) {
            console.log('[DEBUG] displaySingleResults llamado con:');
            console.log('[DEBUG]   - analysis:', analysis);
            console.log('[DEBUG]   - aiInterpretation:', aiInterpretation);
            console.log('[DEBUG]   - Tipo de aiInterpretation:', typeof aiInterpretation);

            return originalDisplaySingle.call(this, analysis, aiInterpretation);
        };
    } else {
        setTimeout(() => {
            const retrySingle = window.displaySingleResults;
            if (retrySingle) {
                window.displaySingleResults = function (analysis, aiInterpretation) {
                    console.log('[DEBUG] displaySingleResults llamado con:');
                    console.log('[DEBUG]   - analysis:', analysis);
                    console.log('[DEBUG]   - aiInterpretation:', aiInterpretation);
                    console.log('[DEBUG]   - Tipo de aiInterpretation:', typeof aiInterpretation);

                    return retrySingle.call(this, analysis, aiInterpretation);
                };
            }
        }, 100);
    }

    // Override de displayComparisonResults para ver qué parámetros recibe
    const originalDisplayComparison = window.displayComparisonResults;

    if (originalDisplayComparison) {
        window.displayComparisonResults = function (comparison, genome1, genome2, aiInterpretation) {
            console.log('[DEBUG] displayComparisonResults llamado con:');
            console.log('[DEBUG]   - comparison:', comparison);
            console.log('[DEBUG]   - genome1:', genome1);
            console.log('[DEBUG]   - genome2:', genome2);
            console.log('[DEBUG]   - aiInterpretation:', aiInterpretation);
            console.log('[DEBUG]   - Tipo de aiInterpretation:', typeof aiInterpretation);

            return originalDisplayComparison.call(this, comparison, genome1, genome2, aiInterpretation);
        };
    } else {
        console.warn('[DEBUG] displayComparisonResults no está definido aún');
        // Retry después de un delay
        setTimeout(() => {
            const retryOriginal = window.displayComparisonResults;
            if (retryOriginal) {
                window.displayComparisonResults = function (comparison, genome1, genome2, aiInterpretation) {
                    console.log('[DEBUG] displayComparisonResults llamado con:');
                    console.log('[DEBUG]   - comparison:', comparison);
                    console.log('[DEBUG]   - genome1:', genome1);
                    console.log('[DEBUG]   - genome2:', genome2);
                    console.log('[DEBUG]   - aiInterpretation:', aiInterpretation);
                    console.log('[DEBUG]   - Tipo de aiInterpretation:', typeof aiInterpretation);

                    return retryOriginal.call(this, comparison, genome1, genome2, aiInterpretation);
                };
            }
        }, 100);
    }

    // Override de renderAIInterpretation para ver qué recibe
    const originalRenderAI = window.renderAIInterpretation;

    if (originalRenderAI) {
        window.renderAIInterpretation = function (aiInterpretation) {
            console.log('[DEBUG] renderAIInterpretation llamado con:', aiInterpretation);
            console.log('[DEBUG] Tipo:', typeof aiInterpretation);

            return originalRenderAI.call(this, aiInterpretation);
        };
    } else {
        setTimeout(() => {
            const retryRenderAI = window.renderAIInterpretation;
            if (retryRenderAI) {
                window.renderAIInterpretation = function (aiInterpretation) {
                    console.log('[DEBUG] renderAIInterpretation llamado con:', aiInterpretation);
                    console.log('[DEBUG] Tipo:', typeof aiInterpretation);

                    return retryRenderAI.call(this, aiInterpretation);
                };
            }
        }, 100);
    }

    console.log('[DEBUG] Debugging configurado. Ejecuta una comparación y revisa la consola.');
})();
