/**
 * NovaUI - Checkbox Component (JS)
 */

class NovaUICheckbox extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const wrapper = document.createElement('label');
        wrapper.id = `nu-${this.id}`;
        
        const { checked, label, disabled, color = 'primary', size = 'md',
                labelPosition = 'right', className, style } = this.props;
        
        wrapper.className = `nu-checkbox nu-checkbox-${size}`;
        if (disabled) wrapper.classList.add('nu-checkbox-disabled');
        if (className) wrapper.classList.add(...className.split(' '));
        Object.assign(wrapper.style, style);
        
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = checked;
        input.disabled = disabled;
        input.className = 'nu-checkbox-input';
        
        const checkmark = document.createElement('span');
        checkmark.className = 'nu-checkbox-checkmark';
        
        const labelEl = document.createElement('span');
        labelEl.className = 'nu-checkbox-label';
        labelEl.textContent = label;
        
        if (labelPosition === 'left') {
            wrapper.appendChild(labelEl);
            wrapper.appendChild(input);
            wrapper.appendChild(checkmark);
        } else {
            wrapper.appendChild(input);
            wrapper.appendChild(checkmark);
            wrapper.appendChild(labelEl);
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
        if (key === 'disabled' && this._inputEl) this._inputEl.disabled = value;
    }

    _injectStyles() {
        if (document.getElementById('nu-checkbox-styles')) return;
        const s = document.createElement('style');
        s.id = 'nu-checkbox-styles';
        s.textContent = `
            .nu-checkbox { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; user-select: none; }
            .nu-checkbox-disabled { opacity: 0.5; cursor: not-allowed; }
            .nu-checkbox-input { position: absolute; opacity: 0; width: 0; height: 0; }
            .nu-checkbox-checkmark {
                display: inline-flex; align-items: center; justify-content: center;
                width: 18px; height: 18px; border: 2px solid var(--border);
                border-radius: var(--radius-sm); background: var(--surface);
                transition: all var(--transition-fast); flex-shrink: 0;
            }
            .nu-checkbox-input:checked + .nu-checkbox-checkmark {
                background: var(--primary); border-color: var(--primary);
            }
            .nu-checkbox-input:checked + .nu-checkbox-checkmark::after {
                content: ''; display: block; width: 5px; height: 9px;
                border: solid #fff; border-width: 0 2px 2px 0; transform: rotate(45deg); margin-top: -2px;
            }
            .nu-checkbox-input:focus-visible + .nu-checkbox-checkmark {
                box-shadow: 0 0 0 3px rgba(99,102,241,0.2);
            }
            .nu-checkbox-sm .nu-checkbox-checkmark { width: 14px; height: 14px; }
            .nu-checkbox-sm .nu-checkbox-input:checked + .nu-checkbox-checkmark::after { width: 4px; height: 7px; }
            .nu-checkbox-lg .nu-checkbox-checkmark { width: 22px; height: 22px; }
            .nu-checkbox-lg .nu-checkbox-input:checked + .nu-checkbox-checkmark::after { width: 6px; height: 10px; }
            .nu-checkbox-label { font-size: var(--font-size-base); color: var(--text); }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('Checkbox', NovaUICheckbox);

