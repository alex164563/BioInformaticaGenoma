/**
 * AI Expert Chat - Chat interactivo con IA experta en biología y bioinformática
 */

// Estado global del chat
let aiChatHistory = [];
let aiChatGenomeContext = null;
let aiChatSending = false;

/**
 * Almacena el contexto del genoma para el chat
 */
function setAIChatGenomeContext(analysis) {
    if (!analysis) return;
    aiChatGenomeContext = {
        organism: analysis.basic_info?.scientific_name || '',
        accession: analysis.accession_id || '',
        sequence_length: analysis.length || 0,
        gc_content: analysis.gc_content || 0,
        total_genes: analysis.genes_analysis?.total_genes || 0,
        description: analysis.basic_info?.description || ''
    };
    // Reset chat history for new genome
    aiChatHistory = [];
}

/**
 * Renderiza el HTML del chat
 */
function renderAIChatTab() {
    const organismName = aiChatGenomeContext?.organism || 'el genoma';
    return `
        <div class="ai-chat-container" id="ai-chat-container">
            <div class="ai-chat-header">
                <div class="ai-chat-avatar">🧬</div>
                <div class="ai-chat-header-info">
                    <h4>BioExpert AI</h4>
                    <p>Experto en biología molecular y bioinformática</p>
                </div>
            </div>
            <div class="ai-chat-messages" id="ai-chat-messages">
                <div class="chat-bubble welcome">
                    🧬 ¡Hola! Soy tu experto virtual en biología y bioinformática.<br>
                    Estoy analizando <strong>${organismName}</strong>. Pregúntame lo que quieras sobre este genoma.
                </div>
            </div>
            <div class="chat-suggestions" id="ai-chat-suggestions">
                <button class="chat-suggestion-btn" onclick="askSuggestion(this)">¿Qué organismo es este?</button>
                <button class="chat-suggestion-btn" onclick="askSuggestion(this)">¿Qué significa el contenido GC?</button>
                <button class="chat-suggestion-btn" onclick="askSuggestion(this)">¿Cuáles son los genes más importantes?</button>
                <button class="chat-suggestion-btn" onclick="askSuggestion(this)">Explica la estructura del genoma</button>
            </div>
            <div class="ai-chat-input-area">
                <input type="text" 
                       class="ai-chat-input" 
                       id="ai-chat-input" 
                       placeholder="Escribe tu pregunta sobre el genoma..."
                       autocomplete="off"
                       onkeydown="if(event.key==='Enter' && !event.shiftKey) { event.preventDefault(); sendAIChatMessage(); }">
                <button class="ai-chat-send-btn" id="ai-chat-send-btn" onclick="sendAIChatMessage()">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                    </svg>
                    <span>Enviar</span>
                </button>
            </div>
        </div>
    `;
}

/**
 * Envía un mensaje al chat de IA
 */
async function sendAIChatMessage() {
    if (aiChatSending) return;

    const input = document.getElementById('ai-chat-input');
    const question = input.value.trim();
    if (!question) return;

    const sendBtn = document.getElementById('ai-chat-send-btn');

    // Limpiar input
    input.value = '';
    aiChatSending = true;
    sendBtn.disabled = true;

    // Ocultar sugerencias después del primer mensaje
    const suggestions = document.getElementById('ai-chat-suggestions');
    if (suggestions) suggestions.style.display = 'none';

    // Añadir burbuja del usuario
    appendChatBubble(question, 'user');

    // Añadir indicador de "escribiendo"
    showTypingIndicator();

    // Añadir al historial
    aiChatHistory.push({ role: 'user', content: question });

    try {
        const response = await fetch('/api/ai-chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                question: question,
                genome_context: aiChatGenomeContext,
                chat_history: aiChatHistory.slice(-6)
            })
        });

        const data = await response.json();
        hideTypingIndicator();

        const answer = data.answer || 'No se pudo generar una respuesta.';
        // Formatear markdown básico a HTML
        const formattedAnswer = formatChatResponse(answer);
        appendChatBubble(formattedAnswer, 'ai', true);

        // Añadir al historial
        aiChatHistory.push({ role: 'assistant', content: answer });

    } catch (error) {
        hideTypingIndicator();
        appendChatBubble('⚠️ Error de conexión. Intenta de nuevo.', 'ai', true);
    }

    aiChatSending = false;
    sendBtn.disabled = false;
    input.focus();
}

/**
 * Añade una burbuja de chat al contenedor de mensajes
 */
function appendChatBubble(content, type, isHTML = false) {
    const messagesContainer = document.getElementById('ai-chat-messages');
    if (!messagesContainer) return;

    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${type}`;

    if (isHTML) {
        bubble.innerHTML = content;
    } else {
        bubble.textContent = content;
    }

    messagesContainer.appendChild(bubble);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

/**
 * Muestra el indicador de "escribiendo"
 */
function showTypingIndicator() {
    const messagesContainer = document.getElementById('ai-chat-messages');
    if (!messagesContainer) return;

    const typing = document.createElement('div');
    typing.className = 'chat-typing';
    typing.id = 'chat-typing-indicator';
    typing.innerHTML = `
        <div class="typing-dots">
            <span></span><span></span><span></span>
        </div>
        Analizando...
    `;
    messagesContainer.appendChild(typing);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

/**
 * Oculta el indicador de "escribiendo"
 */
function hideTypingIndicator() {
    const indicator = document.getElementById('chat-typing-indicator');
    if (indicator) indicator.remove();
}

/**
 * Formatea la respuesta de IA con markdown básico a HTML
 */
function formatChatResponse(text) {
    let html = text;
    // Headers: #### -> h4, ### -> h3, ## -> h2 (orden importa: más específico primero)
    html = html.replace(/^####\s+(.+)/gm, '<strong style="display:block;margin:0.75rem 0 0.25rem;color:#a5b4fc;font-size:0.95rem;">$1</strong>');
    html = html.replace(/^###\s+(.+)/gm, '<strong style="display:block;margin:0.75rem 0 0.25rem;color:#c4b5fd;font-size:1rem;">$1</strong>');
    html = html.replace(/^##\s+(.+)/gm, '<strong style="display:block;margin:1rem 0 0.35rem;color:#818cf8;font-size:1.1rem;">$1</strong>');
    // Separadores: ***, --- -> línea sutil
    html = html.replace(/^(\*{3,}|-{3,})$/gm, '<hr style="border:none;border-top:1px solid rgba(255,255,255,0.1);margin:0.5rem 0;">');
    // Negritas: **texto** -> <strong>texto</strong>
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Itálicas: *texto* -> <em>texto</em>
    html = html.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');
    // Listas: - item -> bullet
    html = html.replace(/^[\-•]\s+(.+)/gm, '• $1');
    // Saltos de línea
    html = html.replace(/\n\n/g, '<br><br>');
    html = html.replace(/\n/g, '<br>');
    return html;
}

/**
 * Maneja los clics en sugerencias
 */
function askSuggestion(btn) {
    const input = document.getElementById('ai-chat-input');
    if (input) {
        input.value = btn.textContent;
        sendAIChatMessage();
    }
}
