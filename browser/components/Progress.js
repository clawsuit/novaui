/**
 * NovaUI - Progress Bar Component (JS)
 */

class NovaUIProgress extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const wrapper = document.createElement('div');
        wrapper.id = `nu-${this.id}`;
        
        const { value = 0, max = 100, min = 0, label, showValue = true,
                variant = 'default', size = 'md', striped, animated,
                color = 'primary', radius = 'full', className, style } = this.props;
        
        wrapper.className = `nu-progress nu-progress-${variant} nu-progress-${size}`;
        if (className) wrapper.classList.add(...className.split(' '));
        Object.assign(wrapper.style, style);
        
        if (label) {
            const lbl = document.createElement('span');
            lbl.className = 'nu-progress-label';
            lbl.textContent = label;
            wrapper.appendChild(lbl);
        }
        
        const bar = document.createElement('div');
        bar.className = 'nu-progress-bar';
        bar.style.borderRadius = radius === 'full' ? 'var(--radius-full)' : radius;
        
        const fill = document.createElement('div');
        const pct = ((value - min) / (max - min)) * 100;
        fill.className = `nu-progress-fill nu-progress-fill-${color}`;
        if (striped) fill.classList.add('nu-progress-striped');
        if (animated) fill.classList.add('nu-progress-animated');
        fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
        fill.style.borderRadius = radius === 'full' ? 'var(--radius-full)' : radius;
        
        bar.appendChild(fill);
        wrapper.appendChild(bar);
        
        if (showValue) {
            const val = document.createElement('span');
            val.className = 'nu-progress-value';
            val.textContent = `${Math.round(pct)}%`;
            wrapper.appendChild(val);
        }
        
        this._fill = fill;
        this._valEl = showValue ? wrapper.querySelector('.nu-progress-value') : null;
        this._domElement = wrapper;
        this._injectStyles();
        return wrapper;
    }

    _onPropertyChange(key, value) {
        super._onPropertyChange(key, value);
        if (key === 'value' && this._fill) {
            const { min = 0, max = 100 } = this.props;
            const pct = ((value - min) / (max - min)) * 100;
            this._fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
            if (this._valEl) this._valEl.textContent = `${Math.round(pct)}%`;
        }
        if (key === 'variant' && this._fill) {
            // variant maps to color in Progress component
            if (this._fill.className) {
                this._fill.className = this._fill.className.split(' ')
                    .filter(c => !c.startsWith('nu-progress-fill-'))
                    .join(' ');
            }
            this._fill.classList.add(`nu-progress-fill-${value}`);
        }
    }

    _injectStyles() {
        if (document.getElementById('nu-progress-styles')) return;
        const s = document.createElement('style'); s.id = 'nu-progress-styles'; s.textContent = `
            .nu-progress { display: flex; align-items: center; gap: 10px; width: 100%; }
            .nu-progress-label { font-size: var(--font-size-sm); color: var(--text-secondary); min-width: fit-content; }
            .nu-progress-bar { flex: 1; height: 8px; background: var(--surface); border-radius: var(--radius-full); overflow: hidden; }
            .nu-progress-fill { height: 100%; border-radius: var(--radius-full); transition: width var(--transition-normal); }
            .nu-progress-fill-primary { background: var(--primary); }
            .nu-progress-fill-success { background: var(--success); }
            .nu-progress-fill-warning { background: var(--warning); }
            .nu-progress-fill-danger { background: var(--danger); }
            .nu-progress-fill-info { background: var(--info); }
            .nu-progress-value { font-size: var(--font-size-sm); font-weight: 500; color: var(--text-secondary); min-width: 36px; text-align: right; }
            .nu-progress-striped { background-image: linear-gradient(45deg, rgba(255,255,255,0.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.15) 75%, transparent 75%, transparent); background-size: 1rem 1rem; }
            .nu-progress-animated { animation: nu-progress-stripes 1s linear infinite; }
            .nu-progress-sm .nu-progress-bar { height: 4px; }
            .nu-progress-lg .nu-progress-bar { height: 12px; }
            @keyframes nu-progress-stripes { from { background-position: 1rem 0; } to { background-position: 0 0; } }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('Progress', NovaUIProgress);

