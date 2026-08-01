/**
 * NovaUI - Label Component (JS)
 */

class NovaUILabel extends NovaUIElement {
    constructor(id, props = {}) {
        super(id, props);
    }

    _createElement() {
        const el = document.createElement('span');
        el.id = `nu-${this.id}`;
        
        const { text = '', size = 'base', weight = 'normal', color = 'text',
                align = 'left', transform = 'none', truncate, maxLines,
                letterSpacing = 'normal', lineHeight = 'normal', html,
                className, style } = this.props;
        
        el.className = `nu-label nu-text-${size} nu-weight-${weight}`;
        
        if (color !== 'text') el.classList.add(`nu-text-${color}`);
        if (transform !== 'none') el.style.textTransform = transform;
        if (truncate) {
            el.classList.add('nu-text-truncate');
            if (maxLines) {
                el.style.display = '-webkit-box';
                el.style.webkitLineClamp = maxLines;
                el.style.webkitBoxOrient = 'vertical';
                el.style.overflow = 'hidden';
            }
        }
        if (className) el.classList.add(...className.split(' '));
        
        Object.assign(el.style, {
            textAlign: align,
            letterSpacing,
            lineHeight,
            ...style
        });
        
        if (html) {
            el.innerHTML = text;
        } else {
            el.textContent = text;
        }
        
        this._domElement = el;
        this._injectStyles();
        return el;
    }

    _onPropertyChange(key, value, oldValue) {
        super._onPropertyChange(key, value, oldValue);
        if (!this._domElement) return;
        if (key === 'text') this._domElement.textContent = value;
        if (key === 'html' && value) this._domElement.innerHTML = this.props.text || '';
        if (key === 'size') {
            if (oldValue) this._domElement.classList.remove(`nu-text-${oldValue}`);
            this._domElement.classList.add(`nu-text-${value}`);
        }
        if (key === 'weight') {
            if (oldValue) this._domElement.classList.remove(`nu-weight-${oldValue}`);
            this._domElement.classList.add(`nu-weight-${value}`);
        }
        if (key === 'color') {
            if (oldValue && oldValue !== 'text') this._domElement.classList.remove(`nu-text-${oldValue}`);
            if (value !== 'text') this._domElement.classList.add(`nu-text-${value}`);
        }
        if (key === 'align') {
            this._domElement.style.textAlign = value;
        }
    }

    _injectStyles() {
        if (document.getElementById('nu-label-styles')) return;
        const style = document.createElement('style');
        style.id = 'nu-label-styles';
        style.textContent = `
            .nu-label { display: inline-block; vertical-align: middle; }
            .nu-text-truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        `;
        document.head.appendChild(style);
    }
}

window.NovaUI.registerComponent('Label', NovaUILabel);
