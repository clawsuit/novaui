/**
 * NovaUI - Input Component (JS)
 */

class NovaUIInput extends NovaUIElement {
    constructor(id, props = {}) {
        super(id, props);
    }

    _createElement() {
        const wrapper = document.createElement('div');
        wrapper.id = `nu-${this.id}`;
        
        const { type = 'text', value = '', placeholder = '', label, helpText, errorText,
                disabled, readonly, required, maxLength, size = 'md', variant = 'default',
                icon, iconPosition = 'left', clearable, showPasswordToggle, rows = 3,
                className, style } = this.props;
        
        wrapper.className = `nu-input-wrapper nu-input-${variant} nu-input-${size}`;
        if (disabled) wrapper.classList.add('nu-input-disabled');
        if (errorText) wrapper.classList.add('nu-input-error');
        if (className) wrapper.classList.add(...className.split(' '));
        
        Object.assign(wrapper.style, style);
        
        // Label
        if (label) {
            const labelEl = document.createElement('label');
            labelEl.className = 'nu-input-label';
            labelEl.textContent = label;
            wrapper.appendChild(labelEl);
        }
        
        // Input container
        const container = document.createElement('div');
        container.className = 'nu-input-container';
        
        // Icon
        if (icon) {
            const iconEl = document.createElement('span');
            iconEl.className = `nu-input-icon nu-input-icon-${iconPosition}`;
            iconEl.innerHTML = icon;
            container.appendChild(iconEl);
        }
        
        // Input element
        let inputEl;
        if (type === 'textarea') {
            inputEl = document.createElement('textarea');
            inputEl.rows = rows;
        } else {
            inputEl = document.createElement('input');
            inputEl.type = type === 'text' ? 'text' : type;
        }
        
        inputEl.className = 'nu-input-field';
        inputEl.value = value;
        inputEl.placeholder = placeholder;
        if (disabled) inputEl.disabled = true;
        if (readonly) inputEl.readOnly = true;
        if (required) inputEl.required = true;
        if (maxLength) inputEl.maxLength = maxLength;
        
        container.appendChild(inputEl);
        
        // Clearable button (solo UI, sin eventos Lua)
        if (clearable && value) {
            const clearBtn = document.createElement('button');
            clearBtn.className = 'nu-input-clear';
            clearBtn.type = 'button';
            clearBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
            clearBtn.addEventListener('click', () => {
                inputEl.value = '';
                inputEl.dispatchEvent(new Event('input', { bubbles: true }));
            });
            container.appendChild(clearBtn);
        }
        
        // Password toggle (solo UI, sin eventos Lua)
        if (type === 'password' && showPasswordToggle) {
            const toggleBtn = document.createElement('button');
            toggleBtn.className = 'nu-input-toggle';
            toggleBtn.type = 'button';
            toggleBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
            toggleBtn.addEventListener('click', () => {
                inputEl.type = inputEl.type === 'password' ? 'text' : 'password';
            });
            container.appendChild(toggleBtn);
        }
        
        wrapper.appendChild(container);
        
        // Help text
        if (helpText) {
            const helpEl = document.createElement('span');
            helpEl.className = 'nu-input-help';
            helpEl.textContent = helpText;
            wrapper.appendChild(helpEl);
        }
        
        // Error text
        if (errorText) {
            const errorEl = document.createElement('span');
            errorEl.className = 'nu-input-error-text';
            errorEl.textContent = errorText;
            wrapper.appendChild(errorEl);
        }
        
        // NOTA: Eventos (input, change, focus, blur, keydown) NO se manejan aqui.
        // El Renderer los gestiona via _handleAddEvent para evitar duplicacion.
        // Solo mantenemos actualizacion local del prop value
        inputEl.addEventListener('input', (e) => {
            this.props.value = e.target.value;
        });
        
        this._inputEl = inputEl;
        this._domElement = wrapper;
        this._injectStyles();
        return wrapper;
    }

    _onPropertyChange(key, value, oldValue) {
        super._onPropertyChange(key, value, oldValue);
        if (!this._domElement || !this._inputEl) return;
        
        switch (key) {
            case 'value':
                this._inputEl.value = value;
                break;
            case 'placeholder':
                this._inputEl.placeholder = value;
                break;
            case 'disabled':
                this._inputEl.disabled = value;
                this._domElement.classList.toggle('nu-input-disabled', value);
                break;
            case 'errorText':
                const errorEl = this._domElement.querySelector('.nu-input-error-text');
                if (errorEl) errorEl.textContent = value;
                this._domElement.classList.toggle('nu-input-error', !!value);
                break;
            case 'type':
                if (this._inputEl.tagName === 'INPUT') {
                    this._inputEl.type = value === 'text' ? 'text' : value;
                }
                break;
        }
    }

    focus() {
        if (this._inputEl) this._inputEl.focus();
    }

    blur() {
        if (this._inputEl) this._inputEl.blur();
    }

    /**
     * Retorna el elemento correcto donde registrar eventos DOM.
     * Para el Input, los eventos de teclado/input deben ir al <input> interno, no al wrapper div.
     */
    getEventTarget(eventName) {
        const inputEvents = ['input', 'change', 'focus', 'blur', 'keydown', 'keyup', 'keypress', 'submit'];
        if (this._inputEl && inputEvents.includes(eventName)) {
            return this._inputEl;
        }
        return this._domElement;
    }

    _injectStyles() {
        if (document.getElementById('nu-input-styles')) return;
        const style = document.createElement('style');
        style.id = 'nu-input-styles';
        style.textContent = `
            .nu-input-wrapper { display: flex; flex-direction: column; gap: 6px; }
            .nu-input-label { font-size: var(--font-size-sm); font-weight: var(--font-weight-medium); color: var(--text-secondary); }
            .nu-input-container { position: relative; display: flex; align-items: center; }
            .nu-input-field {
                width: 100%;
                padding: 8px 12px;
                font-family: var(--font-family);
                font-size: var(--font-size-base);
                color: var(--input-text);
                background: var(--input);
                border: 1px solid var(--input-border);
                border-radius: var(--radius-base);
                outline: none;
                transition: all var(--transition-normal);
            }
            .nu-input-field:focus { border-color: var(--input-focus); box-shadow: 0 0 0 3px rgba(99,102,241,0.15); }
            .nu-input-field::placeholder { color: var(--input-placeholder); }
            .nu-input-field:disabled { opacity: 0.5; cursor: not-allowed; }
            .nu-input-sm .nu-input-field { padding: 4px 8px; font-size: var(--font-size-sm); }
            .nu-input-lg .nu-input-field { padding: 12px 16px; font-size: var(--font-size-md); }
            .nu-input-icon { position: absolute; display: flex; align-items: center; pointer-events: none; }
            .nu-input-icon-left { left: 10px; }
            .nu-input-icon-right { right: 10px; }
            .nu-input-icon-left + .nu-input-field { padding-left: 34px; }
            .nu-input-clear,
            .nu-input-toggle {
                position: absolute; right: 8px; display: flex; align-items: center; justify-content: center;
                background: none; border: none; cursor: pointer; color: var(--text-muted); padding: 4px;
                border-radius: var(--radius-sm); transition: color var(--transition-fast);
            }
            .nu-input-clear:hover,
            .nu-input-toggle:hover { color: var(--text); }
            .nu-input-help { font-size: var(--font-size-xs); color: var(--text-muted); }
            .nu-input-error-text { font-size: var(--font-size-xs); color: var(--danger); }
            .nu-input-error .nu-input-field { border-color: var(--danger); }
            .nu-input-error .nu-input-field:focus { box-shadow: 0 0 0 3px rgba(239,68,68,0.15); }
            .nu-input-focused .nu-input-label { color: var(--input-focus); }
        `;
        document.head.appendChild(style);
    }
}

window.NovaUI.registerComponent('Input', NovaUIInput);

