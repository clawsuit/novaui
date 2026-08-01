/**
 * NovaUI - Dropdown Component (JS)
 */

class NovaUIDropdown extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const wrapper = document.createElement('div');
        wrapper.id = `nu-${this.id}`;
        
        const { label, value, placeholder = 'Select...', options = [], searchable,
                multiple, clearable, disabled, size = 'md', className, style } = this.props;
        
        wrapper.className = `nu-dropdown nu-dropdown-${size}`;
        if (disabled) wrapper.classList.add('nu-dropdown-disabled');
        if (className) wrapper.classList.add(...className.split(' '));
        Object.assign(wrapper.style, style);
        
        if (label) {
            const lbl = document.createElement('span');
            lbl.className = 'nu-dropdown-label';
            lbl.textContent = label;
            wrapper.appendChild(lbl);
        }
        
        const trigger = document.createElement('button');
        trigger.className = 'nu-dropdown-trigger';
        trigger.type = 'button';
        
        const textSpan = document.createElement('span');
        textSpan.className = 'nu-dropdown-text';
        const selected = options.find(o => o.value === value);
        textSpan.textContent = selected ? selected.label : placeholder;
        
        const arrow = document.createElement('span');
        arrow.className = 'nu-dropdown-arrow';
        arrow.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>';
        
        trigger.appendChild(textSpan);
        trigger.appendChild(arrow);
        wrapper.appendChild(trigger);
        
        const menu = document.createElement('div');
        menu.className = 'nu-dropdown-menu';
        
        if (searchable) {
            const search = document.createElement('input');
            search.className = 'nu-dropdown-search';
            search.type = 'text';
            search.placeholder = 'Search...';
            search.addEventListener('input', (e) => {
                const q = e.target.value.toLowerCase();
                menu.querySelectorAll('.nu-dropdown-item').forEach(item => {
                    item.style.display = item.textContent.toLowerCase().includes(q) ? '' : 'none';
                });
            });
            menu.appendChild(search);
        }
        
        options.forEach(opt => {
            const item = document.createElement('div');
            item.className = 'nu-dropdown-item';
            if (opt.value === value) item.classList.add('nu-dropdown-item-selected');
            if (opt.disabled) item.classList.add('nu-dropdown-item-disabled');
            item.textContent = opt.label;
            
            if (opt.description) {
                const desc = document.createElement('span');
                desc.className = 'nu-dropdown-item-desc';
                desc.textContent = opt.description;
                item.appendChild(desc);
            }
            
            item.addEventListener('click', () => {
                if (opt.disabled) return;
                this._selectOption(opt, textSpan);
                menu.classList.remove('nu-dropdown-menu-open');
            });
            menu.appendChild(item);
        });
        
        wrapper.appendChild(menu);
        
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            menu.classList.toggle('nu-dropdown-menu-open');
        });
        
        document.addEventListener('click', (e) => {
            if (!wrapper.contains(e.target)) menu.classList.remove('nu-dropdown-menu-open');
        });
        
        this._menu = menu;
        this._textSpan = textSpan;
        this._options = options;
        this._domElement = wrapper;
        this._injectStyles();
        return wrapper;
    }

    _selectOption(opt, textSpan) {
        this.props.value = opt.value;
        textSpan.textContent = opt.label;
        // Usar dispatchEvent (metodo unico en element.js) para evitar duplicacion
        this.dispatchEvent('change', { value: opt.value, label: opt.label });
    }

    _injectStyles() {
        if (document.getElementById('nu-dropdown-styles')) return;
        const s = document.createElement('style'); s.id = 'nu-dropdown-styles'; s.textContent = `
            .nu-dropdown { position: relative; display: flex; flex-direction: column; gap: 6px; }
            .nu-dropdown-label { font-size: var(--font-size-sm); color: var(--text-secondary); font-weight: 500; }
            .nu-dropdown-trigger { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 8px 12px; background: var(--input); border: 1px solid var(--input-border); border-radius: var(--radius-base); cursor: pointer; font-family: var(--font-family); font-size: var(--font-size-base); color: var(--input-text); transition: all var(--transition-fast); }
            .nu-dropdown-trigger:hover { border-color: var(--input-focus); }
            .nu-dropdown-text { flex: 1; text-align: left; }
            .nu-dropdown-arrow { display: flex; transition: transform var(--transition-fast); }
            .nu-dropdown-menu { display: none; position: absolute; top: calc(100% + 4px); left: 0; right: 0; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); z-index: var(--z-dropdown); max-height: 260px; overflow-y: auto; }
            .nu-dropdown-menu-open { display: block; }
            .nu-dropdown-search { width: calc(100% - 16px); margin: 8px; padding: 6px 10px; border: 1px solid var(--input-border); border-radius: var(--radius-sm); background: var(--input); color: var(--input-text); font-family: var(--font-family); font-size: var(--font-size-sm); outline: none; }
            .nu-dropdown-search:focus { border-color: var(--input-focus); }
            .nu-dropdown-item { padding: 8px 12px; cursor: pointer; font-size: var(--font-size-base); color: var(--text); transition: background var(--transition-fast); }
            .nu-dropdown-item:hover { background: var(--card); }
            .nu-dropdown-item-selected { background: rgba(99,102,241,0.1); color: var(--primary); }
            .nu-dropdown-item-disabled { opacity: 0.4; cursor: not-allowed; }
            .nu-dropdown-item-desc { display: block; font-size: var(--font-size-xs); color: var(--text-muted); margin-top: 2px; }
            .nu-dropdown-disabled { opacity: 0.5; pointer-events: none; }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('Dropdown', NovaUIDropdown);

