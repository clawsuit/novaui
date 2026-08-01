/**
 * NovaUI - Slider Component (JS)
 */

class NovaUISlider extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const wrapper = document.createElement('div');
        wrapper.id = `nu-${this.id}`;
        
        const { value = 0, min = 0, max = 100, step = 1, label, showValue = true,
                orientation = 'horizontal', color = 'primary', size = 'md',
                disabled, className, style } = this.props;
        
        wrapper.className = `nu-slider nu-slider-${orientation} nu-slider-${size}`;
        if (disabled) wrapper.classList.add('nu-slider-disabled');
        if (className) wrapper.classList.add(...className.split(' '));
        Object.assign(wrapper.style, style);
        
        if (label) {
            const lbl = document.createElement('span');
            lbl.className = 'nu-slider-label';
            lbl.textContent = label;
            wrapper.appendChild(lbl);
        }
        
        const track = document.createElement('div');
        track.className = 'nu-slider-track';
        
        const fill = document.createElement('div');
        fill.className = 'nu-slider-fill';
        
        const thumb = document.createElement('div');
        thumb.className = 'nu-slider-thumb';
        
        const valDisplay = document.createElement('span');
        valDisplay.className = 'nu-slider-value';
        valDisplay.textContent = value;
        
        track.appendChild(fill);
        track.appendChild(thumb);
        wrapper.appendChild(track);
        if (showValue) wrapper.appendChild(valDisplay);
        
        const updatePosition = (clientX) => {
            const rect = track.getBoundingClientRect();
            let pct = (clientX - rect.left) / rect.width;
            pct = Math.max(0, Math.min(1, pct));
            const val = min + pct * (max - min);
            const stepped = Math.round(val / step) * step;
            const clamped = Math.max(min, Math.min(max, stepped));
            
            const fillPct = ((clamped - min) / (max - min)) * 100;
            fill.style.width = `${fillPct}%`;
            thumb.style.left = `${fillPct}%`;
            valDisplay.textContent = clamped;
            this.props.value = clamped;
        };
        
        // Set initial position
        const initPct = ((value - min) / (max - min)) * 100;
        fill.style.width = `${initPct}%`;
        thumb.style.left = `${initPct}%`;
        
        let isDragging = false;
        thumb.addEventListener('mousedown', (e) => { isDragging = true; e.preventDefault(); });
        document.addEventListener('mousemove', (e) => { if (isDragging) updatePosition(e.clientX); });
        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                // Usar dispatchEvent (metodo unico en element.js) para evitar duplicacion
                this.dispatchEvent('change', { value: this.props.value });
            }
        });
        track.addEventListener('click', (e) => { updatePosition(e.clientX); });
        
        this._fill = fill;
        this._thumb = thumb;
        this._valDisplay = valDisplay;
        this._track = track;
        this._updateFn = updatePosition;
        this._domElement = wrapper;
        this._injectStyles();
        return wrapper;
    }

    _onPropertyChange(key, value) {
        super._onPropertyChange(key, value);
        if (key === 'value' && this._fill && this._track) {
            const { min = 0, max = 100 } = this.props;
            const pct = ((value - min) / (max - min)) * 100;
            this._fill.style.width = `${pct}%`;
            this._thumb.style.left = `${pct}%`;
            if (this._valDisplay) this._valDisplay.textContent = value;
        }
    }

    _injectStyles() {
        if (document.getElementById('nu-slider-styles')) return;
        const s = document.createElement('style'); s.id = 'nu-slider-styles'; s.textContent = `
            .nu-slider { display: flex; align-items: center; gap: 12px; width: 100%; }
            .nu-slider-track { position: relative; flex: 1; height: 6px; background: var(--border); border-radius: 3px; cursor: pointer; }
            .nu-slider-fill { position: absolute; top: 0; left: 0; height: 100%; background: var(--primary); border-radius: 3px; transition: width 0.1s ease; }
            .nu-slider-thumb {
                position: absolute; top: 50%; width: 18px; height: 18px; background: white;
                border: 2px solid var(--primary); border-radius: 50%; transform: translate(-50%, -50%);
                cursor: grab; box-shadow: 0 1px 3px rgba(0,0,0,0.3); transition: box-shadow 0.2s;
            }
            .nu-slider-thumb:active { box-shadow: 0 0 0 5px rgba(99,102,241,0.2); cursor: grabbing; }
            .nu-slider-value { min-width: 36px; text-align: center; font-size: var(--font-size-sm); color: var(--text-secondary); font-weight: 500; }
            .nu-slider-label { font-size: var(--font-size-sm); color: var(--text-secondary); min-width: fit-content; }
            .nu-slider-disabled { opacity: 0.5; pointer-events: none; }
            .nu-slider-sm .nu-slider-track { height: 4px; }
            .nu-slider-sm .nu-slider-thumb { width: 14px; height: 14px; }
            .nu-slider-lg .nu-slider-track { height: 8px; }
            .nu-slider-lg .nu-slider-thumb { width: 22px; height: 22px; }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('Slider', NovaUISlider);

