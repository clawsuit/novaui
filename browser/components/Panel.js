/**
 * NovaUI - Panel Component (JS)
 * Contenedor flexible con padding, sombra, bordes redondeados
 */

class NovaUIPanel extends NovaUIElement {
    constructor(id, props = {}) {
        super(id, props);
    }

    _createElement() {
        const el = document.createElement('div');
        el.id = `nu-${this.id}`;
        
        const { padding = '16px', margin = '0px', elevation = 1, variant = 'default',
                radius = '12px', background, width = '100%', height = 'auto',
                display = 'block', direction = 'row', wrap, align = 'start',
                justify = 'start', gap = '0px', overflow = 'visible',
                className, style } = this.props;
        
        el.className = `nu-panel nu-panel-${variant}`;
        if (className) el.classList.add(...className.split(' '));
        
        Object.assign(el.style, {
            padding,
            margin,
            width: typeof width === 'number' ? `${width}px` : width,
            height: typeof height === 'number' ? `${height}px` : height,
            borderRadius: radius,
            overflow,
            display,
            flexDirection: display === 'flex' ? direction : undefined,
            flexWrap: wrap ? 'wrap' : undefined,
            alignItems: display === 'flex' ? align : undefined,
            justifyContent: display === 'flex' ? justify : undefined,
            gap,
            background: background || undefined,
            ...style
        });
        
        // Apply elevation shadow
        if (variant === 'elevated' || elevation > 0) {
            const shadowIntensity = Math.min(elevation, 4);
            el.style.boxShadow = `0 ${shadowIntensity * 2}px ${shadowIntensity * 4}px var(--shadow)`;
        }
        
        if (variant === 'glass') {
            el.classList.add('nu-glass');
        }
        
        if (variant === 'outlined') {
            el.style.border = '1px solid var(--border)';
        }
        
        this._domElement = el;
        return el;
    }

    _onPropertyChange(key, value, oldValue) {
        super._onPropertyChange(key, value, oldValue);
        if (!this._domElement) return;
        // Panel-specific property updates
        switch (key) {
            case 'padding': this._domElement.style.padding = value; break;
            case 'gap': this._domElement.style.gap = value; break;
            case 'direction': this._domElement.style.flexDirection = value; break;
            case 'display': this._domElement.style.display = value; break;
            case 'alpha':
            case 'opacity':
                this._domElement.style.opacity = (100 - (value || 0)) / 100;
                break;
            case 'animation':
                if (oldValue) this._domElement.classList.remove(`nu-animate-${oldValue}`);
                if (value && value !== 'none') this._domElement.classList.add(`nu-animate-${value}`);
                break;
        }
    }
}

window.NovaUI.registerComponent('Panel', NovaUIPanel);
