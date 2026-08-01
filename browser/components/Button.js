/**
 * NovaUI - Button Component (JS)
 */

class NovaUIButton extends NovaUIElement {
    constructor(id, props = {}) {
        super(id, props);
    }

    _createElement() {
        const el = document.createElement('button');
        el.id = `nu-${this.id}`;
        
        const { text, variant = 'default', size = 'md', icon, iconPosition = 'left',
                fullWidth, rounded, disabled, loading, className, style,
                bgColor, textColor } = this.props;
        
        // Base classes
        el.className = `nu-btn nu-btn-${variant} nu-btn-${size}`;
        if (fullWidth) el.classList.add('nu-btn-full');
        if (rounded) el.classList.add('nu-btn-rounded');
        if (disabled) el.classList.add('nu-disabled');
        if (className) el.classList.add(...className.split(' '));
        
        el.disabled = disabled || loading;
        
        // Aplicar colores personalizados primero (inline styles tienen prioridad)
        if (bgColor) {
            el.style.backgroundColor = bgColor;
            // Remover variante para evitar conflicto
            el.classList.remove('nu-btn-default', 'nu-btn-secondary', 'nu-btn-ghost', 
                'nu-btn-danger', 'nu-btn-success', 'nu-btn-warning', 'nu-btn-outline');
        }
        if (textColor) {
            el.style.color = textColor;
        }
        
        // Style
        Object.assign(el.style, style);
        
        // Build inner content
        const content = document.createElement('span');
        content.className = 'nu-btn-content';
        
        if (loading) {
            const spinner = document.createElement('span');
            spinner.className = 'nu-btn-spinner';
            spinner.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="31.4 31.4" stroke-linecap="round"/></svg>';
            content.appendChild(spinner);
        }
        
        if (icon && !loading) {
            const iconEl = document.createElement('span');
            iconEl.className = 'nu-btn-icon';
            iconEl.innerHTML = icon;
            content.appendChild(iconEl);
        }
        
        const textEl = document.createElement('span');
        textEl.className = 'nu-btn-text';
        textEl.textContent = text;
        content.appendChild(textEl);
        
        el.appendChild(content);
        
        // Ripple effect
        if (this.props.ripple !== false) {
            el.addEventListener('click', (e) => {
                NUI.createRipple(e, el);
            });
        }
        
        // NOTA: El click event NO se maneja aqui.
        // El Renderer se encarga de agregar los listeners DOM via _handleAddEvent
        // para evitar duplicacion de eventos (click se disparaba 3 veces antes).
        
        this._domElement = el;
        this._injectStyles();
        return el;
    }

    _onPropertyChange(key, value, oldValue) {
        super._onPropertyChange(key, value, oldValue);
        if (!this._domElement) return;
        
        switch (key) {
            case 'text':
                const textEl = this._domElement.querySelector('.nu-btn-text');
                if (textEl) textEl.textContent = value;
                break;
            case 'variant':
                if (oldValue) this._domElement.classList.remove(`nu-btn-${oldValue}`);
                this._domElement.classList.add(`nu-btn-${value}`);
                break;
            case 'size':
                if (oldValue) this._domElement.classList.remove(`nu-btn-${oldValue}`);
                this._domElement.classList.add(`nu-btn-${value}`);
                break;
            case 'loading':
                this._domElement.disabled = value;
                const content = this._domElement.querySelector('.nu-btn-content');
                if (content) {
                    if (value) {
                        const spinner = document.createElement('span');
                        spinner.className = 'nu-btn-spinner';
                        spinner.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="31.4 31.4" stroke-linecap="round"/></svg>';
                        content.prepend(spinner);
                    } else {
                        const spinner = content.querySelector('.nu-btn-spinner');
                        if (spinner) spinner.remove();
                    }
                }
                break;
            case 'disabled':
                this._domElement.disabled = value;
                this._domElement.classList.toggle('nu-disabled', value);
                break;
            case 'bgColor':
                // Usar color personalizado si se especifica
                this._domElement.style.backgroundColor = value;
                // Remover clases de variante para evitar conflicto
                this._domElement.classList.remove('nu-btn-default', 'nu-btn-secondary', 'nu-btn-ghost', 
                    'nu-btn-danger', 'nu-btn-success', 'nu-btn-warning', 'nu-btn-outline');
                break;
            case 'textColor':
                this._domElement.style.color = value;
                break;
        }
    }

    _injectStyles() {
        if (document.getElementById('nu-btn-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'nu-btn-styles';
        style.textContent = `
            .nu-btn {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
                position: relative;
                border: none;
                cursor: pointer;
                outline: none;
                text-decoration: none;
                font-family: var(--font-family);
                font-weight: var(--font-weight-medium);
                border-radius: var(--radius-base);
                transition: all var(--transition-normal);
                user-select: none;
                white-space: nowrap;
                overflow: hidden;
                line-height: 1;
            }
            .nu-btn:focus-visible {
                box-shadow: 0 0 0 2px var(--primary), 0 0 0 4px var(--background);
            }
            .nu-btn:active:not(.nu-disabled) {
                transform: scale(0.97);
            }
            .nu-btn-content {
                display: inline-flex;
                align-items: center;
                gap: 6px;
            }
            .nu-btn-icon {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 16px;
                height: 16px;
            }
            .nu-btn-icon svg {
                width: 100%;
                height: 100%;
            }
            .nu-btn-spinner {
                display: inline-flex;
                animation: nu-spin 1s linear infinite;
            }
            .nu-btn-spinner svg {
                width: 16px;
                height: 16px;
            }
            /* Sizes */
            .nu-btn-sm { padding: 6px 12px; font-size: var(--font-size-sm); height: 32px; border-radius: var(--radius-sm); }
            .nu-btn-md { padding: 8px 16px; font-size: var(--font-size-base); height: 38px; }
            .nu-btn-lg { padding: 12px 24px; font-size: var(--font-size-md); height: 46px; border-radius: var(--radius-md); }
            /* Variants */
            .nu-btn-default { background: var(--primary); color: #fff; }
            .nu-btn-default:hover:not(.nu-disabled) { filter: brightness(1.1); }
            .nu-btn-secondary { background: var(--surface); color: var(--text); border: 1px solid var(--border); }
            .nu-btn-secondary:hover:not(.nu-disabled) { background: var(--card); }
            .nu-btn-ghost { background: transparent; color: var(--text-secondary); }
            .nu-btn-ghost:hover:not(.nu-disabled) { background: var(--surface); color: var(--text); }
            .nu-btn-danger { background: var(--danger); color: #fff; }
            .nu-btn-danger:hover:not(.nu-disabled) { filter: brightness(1.1); }
            .nu-btn-success { background: var(--success); color: #fff; }
            .nu-btn-success:hover:not(.nu-disabled) { filter: brightness(1.1); }
            .nu-btn-warning { background: var(--warning); color: #000; }
            .nu-btn-warning:hover:not(.nu-disabled) { filter: brightness(1.1); }
            .nu-btn-outline { background: transparent; color: var(--primary); border: 1px solid var(--primary); }
            .nu-btn-outline:hover:not(.nu-disabled) { background: var(--primary); color: #fff; }
            .nu-btn-full { width: 100%; }
            .nu-btn-rounded { border-radius: var(--radius-full); }
            .nu-btn.nu-disabled { opacity: 0.5; cursor: not-allowed; pointer-events: none; }
        `;
        document.head.appendChild(style);
    }
}

// Register component
window.NovaUI.registerComponent('Button', NovaUIButton);
