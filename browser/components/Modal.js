/**
 * NovaUI - Modal Component (JS)
 */

class NovaUIModal extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const wrapper = document.createElement('div');
        wrapper.id = `nu-${this.id}`;
        
        const { title = 'Modal', content, showFooter = true, confirmText = 'Confirm',
                cancelText = 'Cancel', showConfirm = true, showCancel = true,
                confirmVariant = 'primary', cancelVariant = 'ghost', size = 'md',
                closable = true, closeOnOverlay = true, closeOnEsc = true,
                showCloseButton = true, animation = 'scaleIn', centered = true,
                scrollable, draggable, className, style } = this.props;
        
        wrapper.className = `nu-modal-wrapper`;
        
        const backdrop = document.createElement('div');
        backdrop.className = 'nu-modal-backdrop';
        if (this.props.backdropBlur) backdrop.classList.add('nu-modal-backdrop-blur');
        if (closeOnOverlay) {
            backdrop.addEventListener('click', () => {
                this.dispatchEvent('close', { source: 'backdrop' });
            });
        }
        
        const dialog = document.createElement('div');
        dialog.className = `nu-modal nu-modal-${size}`;
        if (centered) dialog.classList.add('nu-modal-centered');
        if (scrollable) dialog.classList.add('nu-modal-scrollable');
        if (draggable) dialog.classList.add('nu-modal-draggable');
        if (className) dialog.classList.add(...className.split(' '));
        if (animation) dialog.classList.add(`nu-animate-${animation}`);
        Object.assign(dialog.style, style);
        
        // Header
        const header = document.createElement('div');
        header.className = 'nu-modal-header';
        const titleEl = document.createElement('h3');
        titleEl.className = 'nu-modal-title';
        titleEl.textContent = title;
        header.appendChild(titleEl);
        
        if (showCloseButton && closable) {
            const closeBtn = document.createElement('button');
            closeBtn.className = 'nu-modal-close-btn';
            closeBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/></svg>';
            closeBtn.addEventListener('click', () => {
                this.dispatchEvent('close', { source: 'closeBtn' });
            });
            header.appendChild(closeBtn);
        }
        dialog.appendChild(header);
        
        // Body
        const body = document.createElement('div');
        body.className = 'nu-modal-body';
        body.innerHTML = content || '';
        dialog.appendChild(body);
        
        // Footer
        if (showFooter) {
            const footer = document.createElement('div');
            footer.className = 'nu-modal-footer';
            
            if (showCancel) {
                const cancelBtn = document.createElement('button');
                cancelBtn.className = `nu-btn nu-btn-${cancelVariant} nu-btn-sm`;
                cancelBtn.textContent = cancelText;
                cancelBtn.addEventListener('click', () => {
                    this.dispatchEvent('cancel', {});
                });
                footer.appendChild(cancelBtn);
            }
            if (showConfirm) {
                const confirmBtn = document.createElement('button');
                confirmBtn.className = `nu-btn nu-btn-${confirmVariant} nu-btn-sm`;
                confirmBtn.textContent = confirmText;
                confirmBtn.addEventListener('click', () => {
                    this.dispatchEvent('confirm', {});
                });
                footer.appendChild(confirmBtn);
            }
            dialog.appendChild(footer);
        }
        
        wrapper.appendChild(backdrop);
        wrapper.appendChild(dialog);
        
        // ESC key
        if (closeOnEsc) {
            const escHandler = (e) => {
                if (e.key === 'Escape') {
                    this.dispatchEvent('close', { source: 'esc' });
                    document.removeEventListener('keydown', escHandler);
                }
            };
            document.addEventListener('keydown', escHandler);
        }
        
        this._dialog = dialog;
        this._body = body;
        this._domElement = wrapper;
        this._injectStyles();
        return wrapper;
    }

    getBody() { return this._body; }

    _injectStyles() {
        if (document.getElementById('nu-modal-styles')) return;
        const s = document.createElement('style'); s.id = 'nu-modal-styles'; s.textContent = `
            .nu-modal-wrapper { position: fixed; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; z-index: var(--z-modal); pointer-events: auto; }
            .nu-modal-backdrop { position: absolute; width: 100%; height: 100%; background: var(--overlay); }
            .nu-modal-backdrop-blur { backdrop-filter: blur(4px); }
            .nu-modal { position: relative; display: flex; flex-direction: column; background: var(--surface); border-radius: var(--radius-lg); box-shadow: var(--shadow-2xl); border: 1px solid var(--border); max-height: 90vh; z-index: 1; }
            .nu-modal-sm { width: 400px; }
            .nu-modal-md { width: 560px; }
            .nu-modal-lg { width: 720px; }
            .nu-modal-xl { width: 960px; }
            .nu-modal-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid var(--border); }
            .nu-modal-title { margin: 0; font-size: var(--font-size-lg); font-weight: 600; color: var(--text); }
            .nu-modal-close-btn { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border: none; border-radius: var(--radius-sm); background: transparent; color: var(--text-muted); cursor: pointer; transition: all var(--transition-fast); }
            .nu-modal-close-btn:hover { background: var(--card); color: var(--text); }
            .nu-modal-body { padding: 20px; overflow-y: auto; flex: 1; }
            .nu-modal-footer { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--border); }
            .nu-modal-centered { margin: auto; }
            .nu-modal-scrollable .nu-modal-body { overflow-y: auto; max-height: 60vh; }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('Modal', NovaUIModal);

