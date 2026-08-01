/**
 * NovaUI - Switch Component (JS)
 */

class NovaUISwitch extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const wrapper = document.createElement('label');
        wrapper.id = `nu-${this.id}`;
        
        const { checked, label, disabled, color = 'primary', size = 'md',
                labelPosition = 'right', showLabel, className, style } = this.props;
        
        wrapper.className = `nu-switch nu-switch-${size}`;
        if (disabled) wrapper.classList.add('nu-switch-disabled');
        if (className) wrapper.classList.add(...className.split(' '));
        Object.assign(wrapper.style, style);
        
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = checked;
        input.disabled = disabled;
        input.className = 'nu-switch-input';
        
        const slider = document.createElement('span');
        slider.className = 'nu-switch-slider';
        
        if (labelPosition === 'left') {
            if (showLabel && label) {
                const lbl = document.createElement('span');
                lbl.className = 'nu-switch-label'; lbl.textContent = label;
                wrapper.appendChild(lbl);
            }
            wrapper.appendChild(input);
            wrapper.appendChild(slider);
        } else {
            wrapper.appendChild(input);
            wrapper.appendChild(slider);
            if (showLabel && label) {
                const lbl = document.createElement('span');
                lbl.className = 'nu-switch-label'; lbl.textContent = label;
                wrapper.appendChild(lbl);
            }
        }
        
        // NOTA: Evento change NO se maneja aqui para evitar duplicacion.
        // El Renderer lo gestiona via _handleAddEvent.
        
        this._inputEl = input;
        this._domElement = wrapper;
        this._injectStyles();
        return wrapper;
    }

    _onPropertyChange(key, value) {
        super._onPropertyChange(key, value);
        if (key === 'checked' && this._inputEl) this._inputEl.checked = value;
    }

    _injectStyles() {
        if (document.getElementById('nu-switch-styles')) return;
        const s = document.createElement('style');
        s.id = 'nu-switch-styles';
        s.textContent = `
            .nu-switch { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; user-select: none; }
            .nu-switch-disabled { opacity: 0.5; cursor: not-allowed; }
            .nu-switch-input { position: absolute; opacity: 0; width: 0; height: 0; }
            .nu-switch-slider {
                position: relative; width: 44px; height: 24px; background: var(--border);
                border-radius: 12px; transition: all var(--transition-fast); flex-shrink: 0;
            }
            .nu-switch-slider::before {
                content: ''; position: absolute; width: 20px; height: 20px; left: 2px; top: 2px;
                background: white; border-radius: 50%; transition: all var(--transition-fast);
                box-shadow: 0 1px 3px rgba(0,0,0,0.3);
            }
            .nu-switch-input:checked + .nu-switch-slider { background: var(--primary); }
            .nu-switch-input:checked + .nu-switch-slider::before { transform: translateX(20px); }
            .nu-switch-sm .nu-switch-slider { width: 36px; height: 20px; }
            .nu-switch-sm .nu-switch-slider::before { width: 16px; height: 16px; }
            .nu-switch-sm .nu-switch-input:checked + .nu-switch-slider::before { transform: translateX(16px); }
            .nu-switch-lg .nu-switch-slider { width: 52px; height: 28px; }
            .nu-switch-lg .nu-switch-slider::before { width: 24px; height: 24px; }
            .nu-switch-lg .nu-switch-input:checked + .nu-switch-slider::before { transform: translateX(24px); }
            .nu-switch-label { font-size: var(--font-size-base); color: var(--text); }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('Switch', NovaUISwitch);

