/**
 * NovaUI - Application Bootstrap
 * Initializes the renderer, applies default theme, and sets up MTA bridge
 * 
 * IMPORTANTE: Debe disparar el evento "onNovaUIBridgeEvent" con type="ready"
 * para que Lua sepa que CEF esta listo y comience a enviar mensajes.
 */

(function() {
    'use strict';
    
    console.log('[NovaUI] Bootstrap starting...');
    
    // Expose NovaUI API globalmente para registro de componentes
    // IMPORTANTE: No sobreescribir si renderer.js ya lo definio con componentes registrados
    if (!window.NovaUI) {
        window.NovaUI = {};
    }
    if (!window.NovaUI._components) {
        window.NovaUI._components = {};
    }
    if (!window.NovaUI._elements) {
        window.NovaUI._elements = {};
    }
    
    // Solo definir registerComponent si no existe ya
    if (!window.NovaUI.registerComponent) {
        window.NovaUI.registerComponent = function(name, constructor) {
            window.NovaUI._components[name] = constructor;
        };
    }
    
    if (!window.NovaUI.getComponent) {
        window.NovaUI.getComponent = function(name) {
            return window.NovaUI._components && window.NovaUI._components[name] || null;
        };
    }
    
    if (!window.NovaUI.getElement) {
        window.NovaUI.getElement = function(id) {
            return window.NovaUI._elements && window.NovaUI._elements[id] || null;
        };
    }
    
    // ========================================================
    // Inicializacion principal
    // ========================================================
    function init() {
        console.log('[NovaUI] Initializing...');
        
        // 1. Aplicar tema oscuro por defecto
        const defaultTheme = window.__novaUIThemes && window.__novaUIThemes.default;
        if (defaultTheme && window.NovaUIRenderer) {
            window.NovaUIRenderer._applyTheme(defaultTheme);
        }
        
        // 2. Inicializar EventBus (esto habilita mta.triggerEvent)
        if (window.NovaUIEventBus) {
            window.NovaUIEventBus.init();
        }
        
        // 3. Inicializar Renderer (esto llama a notifyReady internamente)
        if (window.NovaUIRenderer) {
            window.NovaUIRenderer.init();
        }
        
        console.log('[NovaUI] Bootstrap complete. Ready for MTA bridge.');
    }
    
    // ========================================================
    // Esperar a que el DOM, scripts y mta esten listos
    // ========================================================
    
    // Función que verifica si mta.triggerEvent esta disponible
    // Si no, reintenta cada 100ms hasta un maximo de 50 intentos (5 segundos)
    function waitForMTA(callback, attempts) {
        attempts = attempts || 0;
        
        if (typeof mta !== 'undefined' && typeof mta.triggerEvent === 'function') {
            console.log('[NovaUI] mta.triggerEvent disponible, iniciando...');
            callback();
            return;
        }
        
        if (attempts >= 50) {
            console.warn('[NovaUI] mta.triggerEvent NO disponible despues de 50 intentos. ' +
                         'El CEF puede no estar siendo ejecutado dentro de MTA.');
            // Aun asi intentamos iniciar sin mta
            callback();
            return;
        }
        
        setTimeout(function() {
            waitForMTA(callback, attempts + 1);
        }, 100);
    }
    
    // Esperar a que el DOM cargue completamente, y luego esperar por mta
    function onReady() {
        console.log('[NovaUI] DOM ready, esperando mta.triggerEvent...');
        waitForMTA(init);
    }
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', onReady);
    } else {
        onReady();
    }
    
})();

