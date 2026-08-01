/**
 * NovaUI - Notification Component (JS)
 */

class NovaUINotification extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const el = document.createElement('div');
        el.id = `nu-${this.id}`;
        
        const { title, message, variant = 'info', duration = 3000, closable = true,
                showIcon = true, icon, animation = 'slideInRight', className, style } = this.props;
        
        el.className = `nu-notification nu-notification-${variant}`;
        if (animation) el.classList.add(`nu-animate-${animation}`);
        if (className) el.classList.add(...className.split(' '));
        Object.assign(el.style, style);
        
        if (showIcon) {
            const iconEl = document.createElement('span');
            iconEl.className = 'nu-notification-icon';
            const icons = {
                info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
                success: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
                warning: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
                danger: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
            };
            iconEl.innerHTML = icon || icons[variant] || icons.info;
            el.appendChild(iconEl);
        }
        
        const contentEl = document.createElement('div');
        contentEl.className = 'nu-notification-content';
        
        if (title) {
            const titleEl = document.createElement('strong');
            titleEl.className = 'nu-notification-title';
            titleEl.textContent = title;
            contentEl.appendChild(titleEl);
        }
        if (message) {
            const msgEl = document.createElement('span');
            msgEl.className = 'nu-notification-message';
            msgEl.textContent = message;
            contentEl.appendChild(msgEl);
        }
        el.appendChild(contentEl);
        
        if (closable) {
            const closeBtn = document.createElement('button');
            closeBtn.className = 'nu-notification-close';
            closeBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/></svg>';
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this._closeNotification();
            });
            el.appendChild(closeBtn);
        }
        
        // Auto-close despues de duration
        if (duration > 0) {
            this._autoCloseTimer = setTimeout(() => {
                this._closeNotification('auto');
            }, duration);
        }
        
        // Guardar referencia al elemento y contenedor para poder eliminarlo
        this._el = el;
        
        this._domElement = el;
        this._injectStyles();
        return el;
    }

    /**
     * Cierra la notificacion: elimina el DOM, notifica a Lua via dispatchEvent,
     * y limpia el timer de auto-close.
     */
    _closeNotification(source) {
        // Determinar la fuente del cierre
        const closeSource = source || (this._autoCloseTimer ? 'auto' : 'closeBtn');
        
        // Limpiar timer de auto-close si existe
        if (this._autoCloseTimer) {
            clearTimeout(this._autoCloseTimer);
            this._autoCloseTimer = null;
        }
        
        // Animar salida primero
        if (this._el) {
            this._el.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            this._el.style.opacity = '0';
            this._el.style.transform = 'translateX(100%)';
            
            // Eliminar del DOM despues de la animacion
            setTimeout(() => {
                if (this._el && this._el.parentNode) {
                    this._el.parentNode.removeChild(this._el);
                }
            }, 300);
        }
        
        // Notificar a Lua via dispatchEvent
        this.dispatchEvent('close', { source: closeSource });
    }

    _injectStyles() {
        if (document.getElementById('nu-notification-styles')) return;
        const s = document.createElement('style'); s.id = 'nu-notification-styles'; s.textContent = `
            .nu-notification { display: flex; align-items: flex-start; gap: 12px; padding: 14px 16px; border-radius: var(--radius-md); min-width: 320px; max-width: 420px; box-shadow: var(--shadow-lg); pointer-events: auto; border: 1px solid transparent; }
            .nu-notification-info { background: var(--surface); border-color: var(--info); }
            .nu-notification-success { background: var(--surface); border-color: var(--success); }
            .nu-notification-warning { background: var(--surface); border-color: var(--warning); }
            .nu-notification-danger { background: var(--surface); border-color: var(--danger); }
            .nu-notification-icon { flex-shrink: 0; display: flex; margin-top: 2px; }
            .nu-notification-info .nu-notification-icon { color: var(--info); }
            .nu-notification-success .nu-notification-icon { color: var(--success); }
            .nu-notification-warning .nu-notification-icon { color: var(--warning); }
            .nu-notification-danger .nu-notification-icon { color: var(--danger); }
            .nu-notification-content { flex: 1; display: flex; flex-direction: column; gap: 4px; }
            .nu-notification-title { font-size: var(--font-size-base); font-weight: 600; color: var(--text); }
            .nu-notification-message { font-size: var(--font-size-sm); color: var(--text-secondary); line-height: 1.4; }
            .nu-notification-close { display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: 24px; height: 24px; border: none; border-radius: var(--radius-sm); background: transparent; color: var(--text-muted); cursor: pointer; transition: all var(--transition-fast); }
            .nu-notification-close:hover { background: var(--card); color: var(--text); }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('Notification', NovaUINotification);

