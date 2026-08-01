/**
 * NovaUI - Tooltip Component (JS)
 */

class NovaUITooltip extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const wrapper = document.createElement('div');
        wrapper.id = `nu-${this.id}`;
        
        const { content, text, position = 'top', delay = 200, maxWidth = '200px',
                variant = 'default', size = 'sm', arrow = true, trigger = 'hover',
                className, style } = this.props;
        
        wrapper.className = 'nu-tooltip-wrapper';
        if (className) wrapper.classList.add(...className.split(' '));
        Object.assign(wrapper.style, style);
        
        // Tooltip element
        const tooltip = document.createElement('div');
        tooltip.className = `nu-tooltip nu-tooltip-${position} nu-tooltip-${variant} nu-tooltip-${size}`;
        if (arrow) tooltip.classList.add('nu-tooltip-arrow');
        tooltip.innerHTML = content || text || '';
        tooltip.style.maxWidth = maxWidth;
        
        wrapper.appendChild(tooltip);
        
        let timeout;
        const show = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => tooltip.classList.add('nu-tooltip-visible'), delay);
        };
        const hide = () => {
            clearTimeout(timeout);
            tooltip.classList.remove('nu-tooltip-visible');
        };
        
        if (trigger === 'hover') {
            wrapper.addEventListener('mouseenter', show);
            wrapper.addEventListener('mouseleave', hide);
        } else if (trigger === 'click') {
            wrapper.addEventListener('click', () => tooltip.classList.toggle('nu-tooltip-visible'));
        } else if (trigger === 'focus') {
            const parentInput = wrapper.closest('input, textarea, button');
            if (parentInput) {
                parentInput.addEventListener('focus', show);
                parentInput.addEventListener('blur', hide);
            }
        }
        
        this._tooltip = tooltip;
        this._domElement = wrapper;
        this._injectStyles();
        return wrapper;
    }

    _onPropertyChange(key, value) {
        super._onPropertyChange(key, value);
        if ((key === 'content' || key === 'text') && this._tooltip) {
            this._tooltip.innerHTML = value;
        }
    }

    _injectStyles() {
        if (document.getElementById('nu-tooltip-styles')) return;
        const s = document.createElement('style'); s.id = 'nu-tooltip-styles'; s.textContent = `
            .nu-tooltip-wrapper { position: relative; display: inline-flex; }
            .nu-tooltip {
                position: absolute; z-index: var(--z-tooltip); padding: 6px 10px;
                border-radius: var(--radius-sm); font-size: var(--font-size-xs);
                background: var(--text); color: var(--background);
                pointer-events: none; opacity: 0; white-space: nowrap;
                transition: opacity var(--transition-fast), transform var(--transition-fast);
            }
            .nu-tooltip-visible { opacity: 1; }
            .nu-tooltip-top { bottom: calc(100% + 6px); left: 50%; transform: translateX(-50%) translateY(4px); }
            .nu-tooltip-top.nu-tooltip-visible { transform: translateX(-50%) translateY(0); }
            .nu-tooltip-bottom { top: calc(100% + 6px); left: 50%; transform: translateX(-50%) translateY(-4px); }
            .nu-tooltip-bottom.nu-tooltip-visible { transform: translateX(-50%) translateY(0); }
            .nu-tooltip-left { right: calc(100% + 6px); top: 50%; transform: translateY(-50%) translateX(4px); }
            .nu-tooltip-left.nu-tooltip-visible { transform: translateY(-50%) translateX(0); }
            .nu-tooltip-right { left: calc(100% + 6px); top: 50%; transform: translateY(-50%) translateX(-4px); }
            .nu-tooltip-right.nu-tooltip-visible { transform: translateY(-50%) translateX(0); }
            .nu-tooltip-arrow::after { content: ''; position: absolute; width: 6px; height: 6px; background: var(--text); transform: rotate(45deg); }
            .nu-tooltip-top.nu-tooltip-arrow::after { bottom: -3px; left: 50%; margin-left: -3px; }
            .nu-tooltip-bottom.nu-tooltip-arrow::after { top: -3px; left: 50%; margin-left: -3px; }
            .nu-tooltip-left.nu-tooltip-arrow::after { right: -3px; top: 50%; margin-top: -3px; }
            .nu-tooltip-right.nu-tooltip-arrow::after { left: -3px; top: 50%; margin-top: -3px; }
            .nu-tooltip-sm { padding: 4px 8px; font-size: var(--font-size-xs); }
            .nu-tooltip-md { padding: 8px 12px; font-size: var(--font-size-sm); }
            .nu-tooltip-light { background: var(--surface); color: var(--text); border: 1px solid var(--border); }
            .nu-tooltip-light.nu-tooltip-arrow::after { background: var(--surface); }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('Tooltip', NovaUITooltip);

