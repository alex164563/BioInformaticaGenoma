/**
 * FIX: Corrección para mostrar errores de AI correctamente
 * Este archivo sobrescribe renderAIInterpretation para manejar errores apropiadamente
 */

(function () {
    console.log('[AI-ERROR-FIX] Aplicando corrección de renderizado de errores de IA');

    // Esperar a que window.renderAIInterpretation esté definida
    function applyFix() {
        if (window.renderAIInterpretation) {
            const originalRender = window.renderAIInterpretation;

            window.renderAIInterpretation = function (aiInterpretation) {
                console.log('[AI-ERROR-FIX] Renderizando AI interpretation:', aiInterpretation);

                // Si no hay interpretación
                if (!aiInterpretation) {
                    return `
                        <div class="error-message" style="padding: 2rem; text-align: center; background: rgba(255, 100, 100, 0.1); border-radius: 8px; border: 1px solid rgba(255, 100, 100, 0.3);">
                            <p style="margin: 0; color: rgba(255, 255, 255, 0.9);">⚠️ No hay interpretación de IA disponible</p>
                        </div>
                    `;
                }

                // Si hay un error en la interpretación
                if (aiInterpretation.error) {
                    let errorMessage = 'Error al generar interpretación de IA';

                    // Si error es un string, usarlo directamente
                    if (typeof aiInterpretation.error === 'string') {
                        errorMessage = aiInterpretation.error;
                    }
                    // Si hay scientific o general interpretation con mensajes de error
                    else if (aiInterpretation.scientific_interpretation && aiInterpretation.scientific_interpretation.includes('No se pudo generar')) {
                        errorMessage = aiInterpretation.scientific_interpretation;
                    }
                    else if (aiInterpretation.general_interpretation && aiInterpretation.general_interpretation.includes('No se pudo generar')) {
                        errorMessage = aiInterpretation.general_interpretation;
                    }

                    return `
                        <div class="error-message" style="padding: 2rem; background: rgba(255, 100, 100, 0.1); border-radius: 8px; border: 1px solid rgba(255, 100, 100, 0.3);">
                            <h3 style="margin: 0 0 1rem 0; color: #ff6b6b; font-size: 1.2rem;">⚠️ Error en Análisis de IA</h3>
                            <p style="margin: 0 0 1rem 0; color: rgba(255, 255, 255, 0.9); white-space: pre-wrap;">${errorMessage}</p>
                            
                            ${errorMessage.includes('API_KEY_INVALID') || errorMessage.includes('API key') ? `
                                <div style="margin-top: 1.5rem; padding: 1rem; background: rgba(100, 150, 255, 0.1); border-radius: 4px; border-left: 3px solid #667eea;">
                                    <p style="margin: 0 0 0.5rem 0; color: #667eea; font-weight: 600;">💡 Solución:</p>
                                    <ol style="margin: 0; padding-left: 1.5rem; color: rgba(255, 255, 255, 0.8);">
                                        <li>Obtén una API key válida de Google Gemini en: <a href="https://aistudio.google.com/app/apikey" target="_blank" style="color: #667eea;">https://aistudio.google.com/app/apikey</a></li>
                                        <li>Actualiza el archivo <code style="background: rgba(0,0,0,0.3); padding: 2px 6px; border-radius: 3px;">.env</code> con tu nueva API key</li>
                                        <li>Reinicia el servidor Flask</li>
                                    </ol>
                                </div>
                            ` : ''}
                        </div>
                    `;
                }

                // Si tiene las interpretaciones válidas, llamar a la función original
                if (aiInterpretation.scientific_interpretation || aiInterpretation.general_interpretation) {
                    // Verificar que no sean mensajes de error
                    const scientificIsError = aiInterpretation.scientific_interpretation &&
                        aiInterpretation.scientific_interpretation.includes('No se pudo generar');
                    const generalIsError = aiInterpretation.general_interpretation &&
                        aiInterpretation.general_interpretation.includes('No se pudo generar');

                    if (scientificIsError || generalIsError) {
                        // Mostrar el error en lugar de usar el renderizador original
                        const errorMsg = scientificIsError ?
                            aiInterpretation.scientific_interpretation :
                            aiInterpretation.general_interpretation;

                        return `
                            <div class="error-message" style="padding: 2rem; background: rgba(255, 100, 100, 0.1); border-radius: 8px; border: 1px solid rgba(255, 100, 100, 0.3);">
                                <h3 style="margin: 0 0 1rem 0; color: #ff6b6b; font-size: 1.2rem;">⚠️ Error en Análisis de IA</h3>
                                <p style="margin: 0 0 1rem 0; color: rgba(255, 255, 255, 0.9); white-space: pre-wrap;">${errorMsg}</p>
                                
                                <div style="margin-top: 1.5rem; padding: 1rem; background: rgba(100, 150, 255, 0.1); border-radius: 4px; border-left: 3px solid #667eea;">
                                    <p style="margin: 0 0 0.5rem 0; color: #667eea; font-weight: 600;">💡 Solución:</p>
                                    <ol style="margin: 0; padding-left: 1.5rem; color: rgba(255, 255, 255, 0.8);">
                                        <li>Verifica tu API key de Google Gemini</li>
                                        <li>Obtén una nueva en: <a href="https://aistudio.google.com/app/apikey" target="_blank" style="color: #667eea;">Google AI Studio</a></li>
                                        <li>Actualiza <code style="background: rgba(0,0,0,0.3); padding: 2px 6px; border-radius: 3px;">.env</code> con la nueva key</li>
                                        <li>Reinicia el servidor</li>
                                    </ol>
                                </div>
                            </div>
                        `;
                    }

                    // Si son válidas, usar el renderizador original
                    return originalRender.call(this, aiInterpretation);
                }

                // Fallback: llamar al original
                return originalRender.call(this, aiInterpretation);
            };

            console.log('[AI-ERROR-FIX] Corrección aplicada exitosamente');
        } else {
            // Retry si no está definida aún
            setTimeout(applyFix, 100);
        }
    }

    applyFix();
})();
