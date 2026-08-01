/**
 * NovaUI - Event Bus
 * Handles communication between CEF components and MTA Lua bridge
 * 
 * COMUNICACION CEF -> MTA:
 * En MTA, JS se comunica con Lua a traves de:
 *   mta.triggerEvent("nombreEvento", jsonString)
 * 
 * Esto dispara el evento "onNovaUIBridgeEvent" en Lua,
 * que recibe el JSON como argumento y lo procesa.
 */

class NovaUIEventBus {
    constructor() {
        this._initialized = false;
        this._pendingEvents = [];
    }

    /**
     * Initialize the event bus
     */
    init() {
        if (this._initialized) return;
        this._initialized = true;
        console.log('[NovaUI:EventBus] Inicializado. Usando mta.triggerEvent() para comunicacion con Lua.');
        
        // Enviar eventos pendientes
        for (const event of this._pendingEvents) {
            this._sendToLua(event);
        }
        this._pendingEvents = [];
    }

    /**
     * Envia un evento a Lua via mta.triggerEvent
     * Esta es la UNICA forma correcta de comunicarse de CEF a Lua en MTA:SA
     * 
     * @param {Object} data - Datos a enviar (se convertira a JSON)
     */
    _sendToLua(data) {
        try {
            const jsonData = JSON.stringify(data);
            
            // METODO CORRECTO para MTA:SA CEF:
            // mta.triggerEvent("eventName", arg1, arg2, ...)
            // Esto dispara un evento del lado de Lua
            if (typeof mta !== 'undefined' && typeof mta.triggerEvent === 'function') {
                mta.triggerEvent("onNovaUIBridgeEvent", jsonData);
            } else {
                // Fallback: CEF no listo aun, encolar
                console.warn('[NovaUI] mta.triggerEvent no disponible, encolando mensaje');
                this._pendingEvents.push(data);
            }
        } catch (e) {
            console.error('[NovaUI] Error al enviar mensaje a Lua:', e);
        }
    }

    /**
     * Enviar mensaje a Lua
     * @param {string} type - Tipo de mensaje
     * @param {Object} payload - Datos adicionales
     */
    send(type, payload = {}) {
        const data = { type, ...payload, timestamp: Date.now() };
        
        if (this._initialized) {
            this._sendToLua(data);
        } else {
            this._pendingEvents.push(data);
        }
    }

    /**
     * Notificar a Lua que CEF esta listo
     */
    notifyReady() {
        this.send('ready');
    }

    /**
     * Ejecutar un callback registrado en Lua
     * @param {string} callbackId - ID del callback registrado en Lua
     * @param {*} data - Datos a pasar al callback
     */
    triggerCallback(callbackId, data = {}) {
        if (!callbackId) return;
        this.send('callback', { callbackId, data });
    }

    /**
     * Disparar un evento de elemento (click, hover, input, etc.)
     * Cada componente JS llama a esto cuando el usuario interactua
     * 
     * @param {string} elementId - ID del elemento
     * @param {string} eventName - Nombre del evento (click, change, input, etc.)
     * @param {Object} eventData - Datos del evento
     */
    triggerElementEvent(elementId, eventName, eventData = {}) {
        if (!elementId || !eventName) return;
        
        const element = window.NovaUI.getElement(elementId);
        if (!element) return;
        
        // Obtener los callbackIds registrados para este elemento+evento
        const cbs = element._callbackIds && element._callbackIds[eventName];
        if (!cbs || cbs.length === 0) return;
        
        // Enviar un callback por cada listener registrado
        for (const callbackId of cbs) {
            this.triggerCallback(callbackId, {
                elementId: elementId,
                eventName: eventName,
                ...eventData
            });
        }
    }

    /**
     * Enviar log a Lua
     */
    log(level, message) {
        this.send('log', { level, message });
    }
}

// Crear instancia global
window.NovaUIEventBus = new NovaUIEventBus();

