/**
 * NovaUI - Base Element Class for JS Components
 * All UI components extend this base class
 */

class NovaUIElement {
    /**
     * @param {string} id - Unique element ID from Lua
     * @param {Object} props - Properties passed from Lua
     */
    constructor(id, props = {}) {
        this.id = id;
        this.props = { ...props };
        this._children = [];
        this._events = {};
        this._callbackIds = {};
        this._domElement = null;
        this._mounted = false;
        
        // Register in global element registry
        window.NovaUI._elements[id] = this;
    }
    
    /**
     * Get the DOM element for this component
     */
    getElement() {
        return this._domElement;
    }
    
    /**
     * Get the body container for child elements
     * Override in subclasses that need custom child containers
     */
    getBody() {
        return this._domElement;
    }
    
    /**
     * Mount the component into a container
     * @param {HTMLElement} container 
     */
    mount(container) {
        if (!container) return;
        
        if (this._domElement) {
            container.appendChild(this._domElement);
        } else {
            // Build the DOM element first
            this._domElement = this._createElement();
            if (this._domElement) {
                container.appendChild(this._domElement);
            }
        }
        
        this._mounted = true;
        this._afterMount();
    }
    
    /**
     * Create the DOM structure - override in subclasses
     */
    _createElement() {
        // Subclasses must implement this
        const el = document.createElement('div');
        el.id = `nu-${this.id}`;
        el.className = `nu-element nu-${this.constructor.name?.toLowerCase() || 'unknown'}`;
        el.setAttribute('data-nova-id', this.id);
        return el;
    }
    
    /**
     * Called after mounting - override for post-mount setup
     */
    _afterMount() {
        // Apply theme-related properties
        this._applyStyles();
    }
    
    /**
     * Apply inline styles from props
     */
    _applyStyles() {
        if (!this._domElement) return;
        
        const { style = {}, width, height, x, y, visible, position, className } = this.props;
        
        // Apply inline styles
        if (typeof style === 'object') {
            Object.assign(this._domElement.style, style);
        }
        
        // Apply position
        if (x !== undefined && x !== null) this._domElement.style.left = typeof x === 'number' ? `${x}px` : x;
        if (y !== undefined && y !== null) this._domElement.style.top = typeof y === 'number' ? `${y}px` : y;
        if (width) this._domElement.style.width = typeof width === 'number' ? `${width}px` : width;
        if (height) this._domElement.style.height = typeof height === 'number' ? `${height}px` : height;
        if (position) this._domElement.style.position = position;
        
        // Handle visibility
        this._domElement.style.display = (visible === false) ? 'none' : '';
        
        // Apply className
        if (className) {
            this._domElement.classList.add(...className.split(' '));
        }
    }
    
    /**
     * Handle property change from Lua
     * @param {string} key 
     * @param {*} value 
     */
    setProperty(key, value) {
        const oldValue = this.props[key];
        this.props[key] = value;
        this._onPropertyChange(key, value, oldValue);
    }
    
    /**
     * Override in subclasses to handle property-specific updates
     */
    _onPropertyChange(key, value, oldValue) {
        if (!this._domElement) return;
        
        switch (key) {
            case 'visible':
                this._domElement.style.display = value === false ? 'none' : '';
                break;
            case 'text':
                this._domElement.textContent = value;
                break;
            case 'value':
                if (this._domElement.tagName === 'INPUT' || this._domElement.tagName === 'TEXTAREA') {
                    this._domElement.value = value;
                }
                break;
            case 'disabled':
                if (this._domElement.tagName === 'INPUT' || this._domElement.tagName === 'BUTTON') {
                    this._domElement.disabled = !!value;
                }
                this._domElement.classList.toggle('nu-disabled', !!value);
                break;
            case 'width':
                this._domElement.style.width = typeof value === 'number' ? `${value}px` : value;
                break;
            case 'height':
                this._domElement.style.height = typeof value === 'number' ? `${value}px` : value;
                break;
            case 'className':
                if (oldValue) this._domElement.classList.remove(...oldValue.split(' '));
                if (value) this._domElement.classList.add(...value.split(' '));
                break;
            case 'bgColor':
            case 'backgroundColor':
                this._domElement.style.backgroundColor = value;
                break;
            case 'textColor':
            case 'color':
                this._domElement.style.color = value;
                break;
            case 'borderColor':
                this._domElement.style.borderColor = value;
                break;
            case 'titleColor':
                // Para Window - busca el titulo
                const titleEl = this._domElement.querySelector('.nu-window-title');
                if (titleEl) titleEl.style.color = value;
                break;
            case 'fontSize':
                this._domElement.style.fontSize = typeof value === 'number' ? `${value}px` : value;
                break;
            default:
                if (key.startsWith('data-')) {
                    this._domElement.setAttribute(key, value);
                }
                break;
        }
    }
    
    /**
     * Add a child element
     * @param {NovaUIElement} child 
     */
    addChild(child) {
        this._children.push(child);
        const body = this.getBody();
        if (body && child._domElement) {
            body.appendChild(child._domElement);
        }
    }
    
    /**
     * Add event listener callback
     * SOLO almacena el callback en _events.
     * El Renderer se encarga de agregar los listeners DOM via _handleAddEvent
     * para evitar duplicacion de eventos.
     * @param {string} eventName 
     * @param {Function} callback 
     */
    addEventListener(eventName, callback) {
        if (!this._events[eventName]) {
            this._events[eventName] = [];
        }
        this._events[eventName].push(callback);
    }
    
    /**
     * METODO UNICO para disparar eventos NovaUI desde componentes.
     * - Para eventos DOM estandar (click, change, input, etc.):
     *   NO llamar a dispatchEvent. El Renderer maneja el listener DOM.
     * - Para eventos custom NovaUI (close, cancel, confirm, minimize, maximize, sort):
     *   USAR this.dispatchEvent('eventName', data)
     * Esto garantiza que los eventos se disparen SOLO 1 VEZ.
     * @param {string} eventName 
     * @param {Object} data 
     */
    dispatchEvent(eventName, data = {}) {
        // 1. Notificar a Lua via EventBus
        if (window.NovaUIEventBus) {
            window.NovaUIEventBus.triggerElementEvent(this.id, eventName, data);
        }
        
        // 2. Ejecutar callbacks locales registrados via addEventListener
        if (this._events && this._events[eventName]) {
            this._events[eventName].forEach(cb => {
                try { cb(data); } catch(e) { console.error('[NovaUI] Event error:', e); }
            });
        }
    }
    
    /**
     * Remove event listeners
     * @param {string} eventName 
     */
    removeEventListener(eventName) {
        if (eventName) {
            delete this._events[eventName];
        } else {
            this._events = {};
        }
    }
    
    /**
     * Map NovaUI event names to DOM events
     * @param {string} eventName 
     * @returns {string|null}
     */
    _mapEventToDOM(eventName) {
        const map = {
            click: 'click',
            doubleClick: 'dblclick',
            rightClick: 'contextmenu',
            mouseDown: 'mousedown',
            mouseUp: 'mouseup',
            mouseEnter: 'mouseenter',
            mouseLeave: 'mouseleave',
            mouseMove: 'mousemove',
            mouseWheel: 'wheel',
            keyDown: 'keydown',
            keyUp: 'keyup',
            keyPress: 'keypress',
            input: 'input',
            change: 'change',
            submit: 'submit',
            focus: 'focus',
            blur: 'blur',
            dragStart: 'dragstart',
            drag: 'drag',
            dragEnd: 'dragend',
            drop: 'drop'
        };
        return map[eventName] || null;
    }
    
    /**
     * Extract useful data from DOM events
     * @param {Event} e 
     * @returns {Object}
     */
    _extractEventData(e) {
        return {
            type: e.type,
            target: this.id,
            x: e.clientX,
            y: e.clientY,
            key: e.key,
            code: e.code,
            shiftKey: e.shiftKey,
            ctrlKey: e.ctrlKey,
            altKey: e.altKey,
            metaKey: e.metaKey,
            button: e.button,
            value: e.target?.value,
            timestamp: Date.now()
        };
    }
    
    /**
     * Focus the element
     */
    focus() {
        if (this._domElement && this._domElement.focus) {
            this._domElement.focus();
        }
    }
    
    /**
     * Blur the element
     */
    blur() {
        if (this._domElement && this._domElement.blur) {
            this._domElement.blur();
        }
    }
    
    /**
     * Destroy the element and clean up
     */
    destroy() {
        // Notify children
        for (const child of this._children) {
            child.destroy();
        }
        this._children = [];
        
        // Remove from DOM
        if (this._domElement && this._domElement.parentNode) {
            this._domElement.parentNode.removeChild(this._domElement);
        }
        
        // Remove from registry
        delete window.NovaUI._elements[this.id];
        
        this._mounted = false;
    }
}

// Export for use in component files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NovaUIElement;
}
