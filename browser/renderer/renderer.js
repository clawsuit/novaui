/**
 * NovaUI - Renderer Core
 * Manages the DOM, handles messages from Lua bridge, applies themes
 */

// Global NovaUI namespace for component registration and element tracking
window.NovaUI = window.NovaUI || {
    _components: {},
    _elements: {},
    
    registerComponent: function(name, constructor) {
        this._components[name] = constructor;
    },
    
    getComponent: function(name) {
        return this._components[name] || null;
    },
    
    getElement: function(id) {
        return this._elements[id] || null;
    }
};

class NovaUIRenderer {
    constructor() {
        this.root = null; // Se inicializa en init() cuando el DOM existe
        this._initMessageHandler();
        this._initGlobalStyles();
    }

    /**
     * Initialize the global message handler from MTA Lua
     */
    _initMessageHandler() {
        // Handler for incoming messages from MTA via executeBrowserJavascript
        window.__novaui_receive = (jsonData) => {
            try {
                const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
                this._processMessage(data);
            } catch (e) {
                console.error('[NovaUI:Renderer] Failed to parse message:', e);
            }
        };
    }

    /**
     * Process messages from MTA Lua (object destructuring, NOT array)
     */
    _processMessage(data = {}) {
        // Soporta todas las estructuras posibles:
        // 1. Array de JSON: [{ type: ... }] -> data[0]
        // 2. Objeto indexado por Lua: { "0": { type: ... } } -> data[0] o data['0']
        // 3. Objeto directo: { type: ... } -> data
        const msg = (data && (data[0] || data['0'])) ? (data[0] || data['0']) : data;
        const { type, id, class: className, props, key, value, parentId, event, callbackId, css, code, theme: themeData } = msg;
        

        switch (type) {
            case 'create':
                this._handleCreate(id, className, props);
                break;
            case 'destroy':
                this._handleDestroy(id);
                break;
            case 'setProperty':
                this._handleSetProperty(id, key, value);
                break;
            case 'setParent':
                this._handleSetParent(id, parentId);
                break;
            case 'addEvent':
                this._handleAddEvent(id, event, callbackId);
                break;
            case 'removeEvent':
                this._handleRemoveEvent(id, event, callbackId);
                break;
            case 'focus':
                this._handleFocus(id);
                break;
            case 'blur':
                this._handleBlur(id);
                break;
            case 'setTheme':
                this._applyTheme(themeData);
                break;
            case 'injectCSS':
                this._injectCSS(css);
                break;
            case 'injectJS':
                this._injectJS(code);
                break;
            case 'keydown':
            case 'keyup':
            case 'mouse':
            case 'mousemove':
            case 'mousewheel':
                // These are forwarded from Lua input events
                this._handleInputEvent(type, data);
                break;
        }
    }

    /**
     * Handle create element
     */
    _handleCreate(id, className, props = {}) {
        if (!id || !className) return;
        
        // Get component constructor
        const Component = window.NovaUI.getComponent(className);
        if (!Component) {
            console.warn(`[NovaUI] Unknown component: ${className}`);
            return;
        }
        
        // Check if element already exists (prevent duplicates)
        if (window.NovaUI.getElement(id)) {
            console.warn(`[NovaUI] Element ${id} already exists, skipping creation`);
            return;
        }
        
        // Create instance
        const instance = new Component(id, props);
        
        // Mount to DOM (pasar className para detectar el contenedor correcto)
        const container = this._getContainer(id, props, className);
        instance.mount(container);
        
        // Handle parent-child relationship
        // NOTA: Solo llamar addChild si el parent existe Y el elemento no es Notification/Modal
        // (esos tienen su propio contenedor fijo y no necesitan re-parenting)
        if (props.parent && className !== 'Notification' && className !== 'Modal') {
            const parentEl = window.NovaUI.getElement(props.parent);
            if (parentEl) {
                parentEl.addChild(instance);
            }
        }
        
        console.log(`[NovaUI] Created ${className} (${id})`);
    }

    /**
     * Determine mount container based on component type
     */
    _getContainer(id, props, className) {
        // Notification/Toast -> contenedor fijo en la esquina
        if (className === 'Notification' || props.type === 'notification' || props.type === 'toast') {
            const notifContainer = document.getElementById('novaui-notifications');
            if (notifContainer) return notifContainer;
        }
        
        // Modal -> contenedor de modals
        if (className === 'Modal') {
            const modalContainer = document.getElementById('novaui-modals');
            if (modalContainer) return modalContainer;
        }
        
        // Si tiene padre, usar el body del padre
        if (props.parent) {
            const parentEl = window.NovaUI.getElement(props.parent);
            if (parentEl && parentEl.getBody) {
                return parentEl.getBody();
            }
            // Sin getBody, usar root
            return this.root;
        }
        
        return this.root;
    }

    /**
     * Handle destroy element
     */
    _handleDestroy(id) {
        const element = window.NovaUI.getElement(id);
        if (element) {
            element.destroy();
        }
    }

    /**
     * Handle set property
     */
    _handleSetProperty(id, key, value) {
        const element = window.NovaUI.getElement(id);
        if (element) {
            if (typeof element.setProperty === 'function') {
                element.setProperty(key, value);
            } else {
                // Fallback: update props and DOM directly
                element.props[key] = value;
                if (element._onPropertyChange) {
                    element._onPropertyChange(key, value);
                }
            }
        }
    }

    /**
     * Handle set parent
     */
    _handleSetParent(id, parentId) {
        const element = window.NovaUI.getElement(id);
        const parent = window.NovaUI.getElement(parentId);
        if (element && parent) {
            parent.addChild(element);
        }
    }

    /**
     * Handle add event
     * Solo agrega el listener DOM UNA vez por tipo de evento
     * para evitar duplicacion (click se disparaba 3 veces antes)
     */
    _handleAddEvent(id, eventName, callbackId) {
        const element = window.NovaUI.getElement(id);
        if (!element) return;
        
        // Store callback ID reference
        if (!element._callbackIds) element._callbackIds = {};
        if (!element._callbackIds[eventName]) element._callbackIds[eventName] = [];
        element._callbackIds[eventName].push(callbackId);
        
        // Agregar listener DOM SOLO si es el primer callback para este evento
        if (!element._domListenerAdded) element._domListenerAdded = {};
        
        // Usar getEventTarget() si existe (permite a componentes como Input usar su <input> interno)
        const targetEl = (element.getEventTarget && element.getEventTarget(eventName)) || element._domElement;
        
        if (!element._domListenerAdded[eventName] && targetEl) {
            element._domListenerAdded[eventName] = true;
            
            const domEvent = element._mapEventToDOM(eventName);
            if (domEvent) {
                targetEl.addEventListener(domEvent, (e) => {
                    // Notificar a Lua via EventBus
                    if (window.NovaUIEventBus) {
                        window.NovaUIEventBus.triggerElementEvent(id, eventName, {
                            x: e.clientX,
                            y: e.clientY,
                            button: e.button,
                            key: e.key,
                            code: e.code,
                            value: e.target?.value,
                            shiftKey: e.shiftKey,
                            ctrlKey: e.ctrlKey,
                            altKey: e.altKey
                        });
                    }
                });
            }
        }
    }

    /**
     * Handle remove event
     */
    _handleRemoveEvent(id, eventName, callbackId) {
        const element = window.NovaUI.getElement(id);
        if (element && element._callbackIds) {
            if (eventName && callbackId) {
                const cbs = element._callbackIds[eventName];
                if (cbs) {
                    element._callbackIds[eventName] = cbs.filter(cb => cb !== callbackId);
                }
            } else if (eventName) {
                delete element._callbackIds[eventName];
                element.removeEventListener(eventName);
            } else {
                element._callbackIds = {};
                element._events = {};
            }
        }
    }

    /**
     * Handle focus element
     */
    _handleFocus(id) {
        const element = window.NovaUI.getElement(id);
        if (element && element.focus) {
            element.focus();
        }
    }

    /**
     * Handle blur element
     */
    _handleBlur(id) {
        const element = window.NovaUI.getElement(id);
        if (element && element.blur) {
            element.blur();
        }
    }

    /**
     * Handle input events forwarded from Lua
     */
    _handleInputEvent(type, data) {
        // Forward keyboard/mouse events to the focused element
        // This is handled globally via DOM events already
    }

    /**
     * Apply theme by setting CSS variables on the root element
     */
    _applyTheme(theme) {
        if (!theme) return;
        
        const root = document.documentElement;
        
        // Apply colors
        if (theme.colors) {
            for (const [key, value] of Object.entries(theme.colors)) {
                if (key === 'gradient') {
                    if (value.from) root.style.setProperty('--gradient-from', value.from);
                    if (value.to) root.style.setProperty('--gradient-to', value.to);
                } else if (key === 'chart') {
                    // Chart colors are used programmatically
                    continue;
                } else {
                    root.style.setProperty(`--${key}`, value);
                }
            }
        }
        
        // Apply fonts
        if (theme.fonts) {
            if (theme.fonts.family) root.style.setProperty('--font-family', theme.fonts.family);
            if (theme.fonts.mono) root.style.setProperty('--font-mono', theme.fonts.mono);
            if (theme.fonts.sizes) {
                for (const [key, value] of Object.entries(theme.fonts.sizes)) {
                    root.style.setProperty(`--font-size-${key}`, value);
                }
            }
            if (theme.fonts.weights) {
                for (const [key, value] of Object.entries(theme.fonts.weights)) {
                    root.style.setProperty(`--font-weight-${key}`, value);
                }
            }
        }
        
        // Apply radius
        if (theme.radius) {
            for (const [key, value] of Object.entries(theme.radius)) {
                root.style.setProperty(`--radius-${key}`, value);
            }
        }
        
        // Apply spacing
        if (theme.spacing) {
            for (const [key, value] of Object.entries(theme.spacing)) {
                root.style.setProperty(`--spacing-${key}`, value);
            }
        }
        
        // Apply shadows
        if (theme.shadows) {
            for (const [key, value] of Object.entries(theme.shadows)) {
                root.style.setProperty(`--shadow-${key}`, value);
            }
        }
        
        // Apply transitions
        if (theme.transitions) {
            for (const [key, value] of Object.entries(theme.transitions)) {
                root.style.setProperty(`--transition-${key}`, value);
            }
        }
        
        // Apply blur
        if (theme.blur) {
            for (const [key, value] of Object.entries(theme.blur)) {
                root.style.setProperty(`--blur-${key}`, value);
            }
        }
        
        // Apply z-index
        if (theme.zIndex) {
            for (const [key, value] of Object.entries(theme.zIndex)) {
                root.style.setProperty(`--z-${key}`, value);
            }
        }
        
        // Set data attribute for theme name
        if (theme.name) {
            root.setAttribute('data-nova-theme', theme.name.toLowerCase());
        }
        
        console.log(`[NovaUI] Theme applied: ${theme.name || 'unknown'}`);
    }

    /**
     * Inject custom CSS
     */
    _injectCSS(css) {
        const style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
    }

    /**
     * Inject custom JS
     */
    _injectJS(code) {
        try {
            new Function(code)();
        } catch (e) {
            console.error('[NovaUI] Error injecting JS:', e);
        }
    }

    /**
     * Initialize global NovaUI styles
     */
    _initGlobalStyles() {
        const baseStyles = document.createElement('style');
        baseStyles.id = 'novaui-base-styles';
        baseStyles.textContent = `
            @keyframes nu-ripple-anim {
                0% { transform: scale(0); opacity: 0.5; }
                100% { transform: scale(4); opacity: 0; }
            }
            @keyframes nu-spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            @keyframes nu-pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
            }
            @keyframes nu-shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-4px); }
                75% { transform: translateX(4px); }
            }
            @keyframes nu-breathing {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.7; }
            }
            @keyframes nu-glow {
                0%, 100% { box-shadow: 0 0 5px var(--primary); }
                50% { box-shadow: 0 0 20px var(--primary), 0 0 40px var(--primary); }
            }
            .nu-ripple {
                position: absolute;
                border-radius: 50%;
                background: var(--ripple, rgba(255,255,255,0.3));
                pointer-events: none;
                animation: nu-ripple-anim 600ms ease-out forwards;
            }
            * {
                box-sizing: border-box;
            }
        `;
        document.head.appendChild(baseStyles);
    }

    /**
     * Initialize the renderer
     * IMPORTANTE: Se llama desde app.js cuando el DOM existe
     */
    init() {
        // Asignar root AHORA que el DOM existe
        if (!this.root) {
            this.root = document.getElementById('novaui-root');
        }
        
        if (!this.root) {
            console.error('[NovaUI] #novaui-root no encontrado en el DOM');
            return;
        }
        
        console.log('[NovaUI] Root container encontrado:', this.root);
        
        // Notificar a Lua que CEF esta listo
        if (window.NovaUIEventBus) {
            window.NovaUIEventBus.notifyReady();
        }
        
        console.log('[NovaUI] Renderer initialized');
    }
}

// Create global renderer
window.NovaUIRenderer = new NovaUIRenderer();
