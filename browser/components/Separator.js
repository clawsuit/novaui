/**
 * NovaUI - Separator Component (JS)
 * Simple horizontal/vertical divider line
 */

class NovaUISeparator extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const el = document.createElement('div');
        el.id = `nu-${this.id}`;
        
        const { orientation = 'horizontal', thickness = '1px', color = 'var(--border)',
                variant = 'solid', margin, className, style } = this.props;
        
        el.className = `nu-separator nu-separator-${orientation}`;
        if (className) el.classList.add(...className.split(' '));
        
        const baseStyle = {
            flexShrink: 0,
            border: 'none',
            backgroundColor: color
        };
        
        if (orientation === 'horizontal') {
            Object.assign(baseStyle, {
                width: '100%',
                height: thickness,
                minHeight: thickness
            });
        } else {
            Object.assign(baseStyle, {
                height: '100%',
                width: thickness,
                minWidth: thickness,
                alignSelf: 'stretch'
            });
        }
        
        if (margin) {
            if (orientation === 'horizontal') {
                baseStyle.margin = typeof margin === 'number' ? `${margin}px 0` : `${margin} 0`;
            } else {
                baseStyle.margin = typeof margin === 'number' ? `0 ${margin}px` : `0 ${margin}`;
            }
        }
        
        Object.assign(el.style, { ...baseStyle, ...style });
        
        this._domElement = el;
        return el;
    }
}
window.NovaUI.registerComponent('Separator', NovaUISeparator);

