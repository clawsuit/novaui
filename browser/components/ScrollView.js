/**
 * NovaUI - ScrollView Component (JS)
 */

class NovaUIScrollView extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const el = document.createElement('div');
        el.id = `nu-${this.id}`;
        
        const { width = '100%', height = '200px', maxHeight, orientation = 'both',
                showScrollbar = true, variant = 'default', padding = '0px',
                className, style } = this.props;
        
        el.className = `nu-scrollview nu-scrollview-${variant}`;
        if (!showScrollbar) el.classList.add('nu-scrollview-hidden');
        if (className) el.classList.add(...className.split(' '));
        
        Object.assign(el.style, {
            width: typeof width === 'number' ? `${width}px` : width,
            height: typeof height === 'number' ? `${height}px` : height,
            maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight,
            padding,
            ...style
        });
        
        if (orientation === 'x' || orientation === 'horizontal') {
            el.style.overflowX = 'auto';
            el.style.overflowY = 'hidden';
            el.style.whiteSpace = 'nowrap';
        } else if (orientation === 'y' || orientation === 'vertical') {
            el.style.overflowX = 'hidden';
            el.style.overflowY = 'auto';
        } else {
            el.style.overflow = 'auto';
        }
        
        this._domElement = el;
        this._injectStyles();
        return el;
    }

    scrollTo(x, y) {
        if (this._domElement) {
            this._domElement.scrollLeft = x || 0;
            this._domElement.scrollTop = y || 0;
        }
    }

    scrollToBottom() {
        if (this._domElement) {
            this._domElement.scrollTop = this._domElement.scrollHeight;
        }
    }

    _injectStyles() {
        if (document.getElementById('nu-scrollview-styles')) return;
        const s = document.createElement('style'); s.id = 'nu-scrollview-styles'; s.textContent = `
            .nu-scrollview { position: relative; overflow: auto; }
            .nu-scrollview::-webkit-scrollbar { width: 6px; height: 6px; }
            .nu-scrollview::-webkit-scrollbar-track { background: transparent; }
            .nu-scrollview::-webkit-scrollbar-thumb { background: var(--scrollbar); border-radius: 3px; }
            .nu-scrollview::-webkit-scrollbar-thumb:hover { background: var(--scrollbar-hover); }
            .nu-scrollview-hidden::-webkit-scrollbar { width: 0; height: 0; }
            .nu-scrollview-minimal::-webkit-scrollbar { width: 3px; height: 3px; }
            .nu-scrollview-thin::-webkit-scrollbar { width: 4px; height: 4px; }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('ScrollView', NovaUIScrollView);
