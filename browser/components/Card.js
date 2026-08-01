/**
 * NovaUI - Card Component (JS)
 */

class NovaUICard extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const el = document.createElement('div');
        el.id = `nu-${this.id}`;
        
        const { title, subtitle, content, image, imagePosition = 'top', elevation = 1,
                variant = 'elevated', radius = '12px', padding = '16px',
                hoverable, clickable, showFooter, footerContent, className, style } = this.props;
        
        el.className = `nu-card nu-card-${variant}`;
        if (hoverable) el.classList.add('nu-card-hoverable');
        if (clickable) el.classList.add('nu-card-clickable');
        if (className) el.classList.add(...className.split(' '));
        
        Object.assign(el.style, {
            borderRadius: radius,
            padding: variant === 'outlined' || variant === 'elevated' ? '0' : padding,
            ...style
        });
        
        // Shadow based on elevation
        if (variant === 'elevated' || elevation > 0) {
            el.style.boxShadow = `0 ${elevation * 3}px ${elevation * 6}px var(--shadow)`;
        }
        if (variant === 'outlined') el.style.border = '1px solid var(--border)';
        
        // Image
        if (image) {
            const img = document.createElement('img');
            img.className = 'nu-card-image';
            img.src = image;
            img.style.objectFit = 'cover';
            if (imagePosition === 'top') { img.style.width = '100%'; img.style.borderRadius = `${radius} ${radius} 0 0`; }
            el.appendChild(img);
        }
        
        // Body
        const body = document.createElement('div');
        body.className = 'nu-card-body';
        body.style.padding = padding;
        
        if (title) {
            const titleEl = document.createElement('h3');
            titleEl.className = 'nu-card-title';
            titleEl.textContent = title;
            body.appendChild(titleEl);
        }
        if (subtitle) {
            const subEl = document.createElement('p');
            subEl.className = 'nu-card-subtitle';
            subEl.textContent = subtitle;
            body.appendChild(subEl);
        }
        if (content) {
            const contentEl = document.createElement('div');
            contentEl.className = 'nu-card-content';
            contentEl.innerHTML = content;
            body.appendChild(contentEl);
        }
        
        el.appendChild(body);
        
        // Footer
        if (showFooter || footerContent) {
            const footer = document.createElement('div');
            footer.className = 'nu-card-footer';
            footer.style.padding = `0 ${padding} ${padding}`;
            if (typeof footerContent === 'string') footer.innerHTML = footerContent;
            el.appendChild(footer);
        }
        
        // NOTA: Evento click NO se maneja aqui.
        // El Renderer lo gestiona via _handleAddEvent para evitar duplicacion.
        if (clickable) {
            el.style.cursor = 'pointer';
        }
        
        this._domElement = el;
        this._injectStyles();
        return el;
    }

    _injectStyles() {
        if (document.getElementById('nu-card-styles')) return;
        const s = document.createElement('style'); s.id = 'nu-card-styles'; s.textContent = `
            .nu-card { background: var(--card); border-radius: var(--radius-lg); overflow: hidden; transition: all var(--transition-normal); }
            .nu-card-hoverable:hover { transform: translateY(-2px); box-shadow: 0 8px 25px var(--shadow-lg); }
            .nu-card-clickable { cursor: pointer; }
            .nu-card-clickable:hover { transform: translateY(-2px); }
            .nu-card-body { }
            .nu-card-title { margin: 0 0 4px; font-size: var(--font-size-md); font-weight: 600; color: var(--text); }
            .nu-card-subtitle { margin: 0 0 8px; font-size: var(--font-size-sm); color: var(--text-secondary); }
            .nu-card-content { font-size: var(--font-size-base); color: var(--text-secondary); line-height: 1.6; }
            .nu-card-footer { display: flex; align-items: center; gap: 8px; }
            .nu-card-image { width: 100%; display: block; }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('Card', NovaUICard);

