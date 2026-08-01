/**
 * NovaUI - Window Component (JS)
 * Con barra de tareas estilo Windows 12
 */

// ============================================
// GLOBAL TASKBAR (singleton)
// ============================================
window.NovaUITaskbar = {
    _element: null,
    _itemsContainer: null,
    _previewEl: null,
    _items: {},
    _itemCount: 0,
    _taskbarH: 64,
    _previewTimer: null,

    init() {
        if (this._element) return;
        
        // Create taskbar container
        const tb = document.createElement('div');
        tb.id = 'nu-taskbar';
        tb.className = 'nu-taskbar';
        tb.style.display = 'none'; // hidden until first window minimized
        
        // Items container (centered)
        const container = document.createElement('div');
        container.className = 'nu-taskbar-items';
        tb.appendChild(container);
        this._itemsContainer = container;
        
        document.body.appendChild(tb);
        this._element = tb;
        
        // Preview popup (must be OUTSIDE taskbar to avoid transform issues)
        const preview = document.createElement('div');
        preview.className = 'nu-taskbar-preview';
        preview.style.display = 'none';
        document.body.appendChild(preview);
        this._previewEl = preview;
    },

    show() {
        if (this._element) {
            this._element.style.display = '';
            this._element.classList.add('nu-taskbar-visible');
        }
    },

    hide() {
        this.hidePreview();
        if (this._element) {
            this._element.style.display = 'none';
            this._element.classList.remove('nu-taskbar-visible');
        }
    },

    addWindow(windowId, title, icon, frame) {
        this.init();
        
        // Create taskbar item
        const item = document.createElement('div');
        item.className = 'nu-taskbar-item';
        item.dataset.windowId = windowId;
        
        // Icon or first letter
        if (icon) {
            const iconEl = document.createElement('span');
            iconEl.className = 'nu-taskbar-item-icon';
            iconEl.innerHTML = icon;
            item.appendChild(iconEl);
        } else {
            const letterEl = document.createElement('span');
            letterEl.className = 'nu-taskbar-item-letter';
            letterEl.textContent = title.charAt(0).toUpperCase();
            item.appendChild(letterEl);
        }
        
        // Label
        const label = document.createElement('span');
        label.className = 'nu-taskbar-item-label';
        label.textContent = title;
        item.appendChild(label);
        
        // Click to restore
        item.addEventListener('click', () => {
            const winEl = window.NovaUI._elements[windowId];
            if (winEl && winEl._isMinimized) {
                winEl._restore(winEl._frame);
            }
        });
        
        // Hover preview
        item.addEventListener('mouseenter', () => {
            this._showPreview(windowId, item, frame);
        });
        item.addEventListener('mouseleave', (e) => {
            // Don't hide immediately - give time to move to preview
            this._startHideTimer();
        });
        
        this._items[windowId] = { element: item, title, frame };
        this._itemCount = Object.keys(this._items).length;
        
        this._itemsContainer.appendChild(item);
        this._updateLayout();
        this.show();
    },

    removeWindow(windowId) {
        const item = this._items[windowId];
        if (item && item.element.parentNode) {
            item.element.parentNode.removeChild(item.element);
        }
        delete this._items[windowId];
        this._itemCount = Object.keys(this._items).length;
        
        this._updateLayout();
        
        if (this._itemCount === 0) {
            this.hide();
        }
    },

    _updateLayout() {
        // Items are already centered via flexbox CSS
    },

_showPreview(windowId, itemEl, frame) {
        if (this._previewTimer) {
            clearTimeout(this._previewTimer);
            this._previewTimer = null;
        }
        
        const preview = this._previewEl;
        if (!preview) return;
        
        // Keep preview visible while mouse is over it
        preview.addEventListener('mouseenter', () => {
            if (this._previewTimer) {
                clearTimeout(this._previewTimer);
                this._previewTimer = null;
            }
        });
        preview.addEventListener('mouseleave', () => {
            this._startHideTimer();
        });
        
        // Clone the window frame for preview
        const clone = frame.cloneNode(true);
        clone.style.position = '';
        clone.style.top = '';
        clone.style.left = '';
        clone.style.transform = '';
        clone.style.width = '';
        clone.style.height = '';
        clone.style.minWidth = '';
        clone.style.minHeight = '';
        clone.style.borderRadius = 'var(--radius-lg)';
        
        // Show all hidden elements in the clone
        const hiddenElements = clone.querySelectorAll('[style*="display: none"]');
        hiddenElements.forEach(el => el.style.display = '');
        
        preview.innerHTML = '';
        preview.appendChild(clone);
        
        // Close button in preview
        const closeBtn = document.createElement('button');
        closeBtn.className = 'nu-taskbar-preview-close';
        closeBtn.innerHTML = '<svg width="10" height="10" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/></svg>';
        closeBtn.title = 'Cerrar ventana';
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this._closeWindow(windowId);
        });
        preview.appendChild(closeBtn);
        
        // Show title in preview
        const titleEl = document.createElement('div');
        titleEl.className = 'nu-taskbar-preview-title';
        const title = this._items[windowId]?.title || 'Window';
        titleEl.textContent = title;
        preview.appendChild(titleEl);
        
        // Position the preview ABOVE the item (directly on top of it)
        const itemRect = itemEl.getBoundingClientRect();
        const previewW = 320;
        const previewH = 200;
        const gap = 8; // gap between preview and item
        
        // Center horizontally over the item
        let left = itemRect.left + (itemRect.width / 2) - (previewW / 2);
        // Keep within bounds
        if (left < 10) left = 10;
        if (left + previewW > window.innerWidth - 10) left = window.innerWidth - previewW - 10;
        
        // Position just above the item (itemRect.top - previewH - gap)
        let top = itemRect.top - previewH - gap;
        // If would go off-screen top, position below the item instead
        if (top < 10) {
            top = itemRect.bottom + gap;
        }
        
        preview.style.width = `${previewW}px`;
        preview.style.height = `${previewH}px`;
        preview.style.left = `${left}px`;
        preview.style.top = `${top}px`;
        preview.style.bottom = 'auto';
        preview.style.display = '';
    },

    _closeWindow(windowId) {
        const winEl = window.NovaUI._elements[windowId];
        if (winEl) {
            // dispatchEvent 'close' which triggers Lua callback and local events
            winEl.dispatchEvent('close', { source: 'taskbarClose' });
            // Remove from taskbar immediately
            this.removeWindow(windowId);
            // Destroy the window element
            winEl.destroy();
        }
    },

_startHideTimer() {
        if (this._previewTimer) clearTimeout(this._previewTimer);
        this._previewTimer = setTimeout(() => {
            if (this._previewEl) {
                this._previewEl.style.display = 'none';
                this._previewEl.innerHTML = '';
            }
        }, 300);
    },

    _hidePreview() {
        if (this._previewTimer) clearTimeout(this._previewTimer);
        this._previewTimer = setTimeout(() => {
            if (this._previewEl) {
                this._previewEl.style.display = 'none';
                this._previewEl.innerHTML = '';
            }
        }, 150);
    },

    hidePreview() {
        if (this._previewTimer) {
            clearTimeout(this._previewTimer);
            this._previewTimer = null;
        }
        if (this._previewEl) {
            this._previewEl.style.display = 'none';
            this._previewEl.innerHTML = '';
        }
    }
};

// ============================================
// WINDOW COMPONENT
// ============================================
class NovaUIWindow extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const wrapper = document.createElement('div');
        wrapper.id = `nu-${this.id}`;
        wrapper.className = 'nu-window-wrapper';
        
        const { title = 'Window', size = [800, 500], position = ['center', 'center'],
                resizable = true, draggable = true, closable = true,
                minimizable = true, maximizable = true,
                showHeader = true, animation = 'scaleIn', className, style } = this.props;
        
        // Backdrop
        if (this.props.modal) {
            const backdrop = document.createElement('div');
            backdrop.className = 'nu-window-backdrop';
            if (this.props.backdropBlur) backdrop.classList.add('nu-window-backdrop-blur');
            wrapper.appendChild(backdrop);
        }
        
        // Window frame
        const frame = document.createElement('div');
        frame.className = 'nu-window';
        if (className) frame.classList.add(...className.split(' '));
        if (this.props.glassEffect) frame.classList.add('nu-glass');
        if (!this.props.transparent) frame.style.background = 'var(--surface)';
        
        Object.assign(frame.style, {
            width: Array.isArray(size) ? `${size[0]}px` : size,
            height: Array.isArray(size) ? `${size[1]}px` : size,
            ...style
        });
        
        // Header
        if (showHeader) {
            const header = document.createElement('div');
            header.className = 'nu-window-header';
            
            const titleEl = document.createElement('span');
            titleEl.className = 'nu-window-title';
            titleEl.innerHTML = this.props.icon ? `<span class="nu-window-icon">${this.props.icon}</span>` : '';
            titleEl.appendChild(document.createTextNode(title));
            
            const controls = document.createElement('div');
            controls.className = 'nu-window-controls';
            
            if (minimizable) {
                const minBtn = document.createElement('button');
                minBtn.className = 'nu-window-btn nu-window-minimize';
                minBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" stroke-width="2"/></svg>';
                minBtn.addEventListener('click', () => this._toggleMinimize(frame));
                controls.appendChild(minBtn);
            }
            if (maximizable) {
                const maxBtn = document.createElement('button');
                maxBtn.className = 'nu-window-btn nu-window-maximize';
                maxBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
                maxBtn.addEventListener('click', () => this._toggleMaximize(frame));
                controls.appendChild(maxBtn);
            }
            if (closable) {
                const closeBtn = document.createElement('button');
                closeBtn.className = 'nu-window-btn nu-window-close';
                closeBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/></svg>';
                closeBtn.addEventListener('click', () => {
                    this.dispatchEvent('close', { source: 'closeBtn' });
                    if (this._isMinimized) {
                        window.NovaUITaskbar.removeWindow(this.id);
                    }
                    this.destroy();
                });
                controls.appendChild(closeBtn);
            }
            
            header.appendChild(titleEl);
            header.appendChild(controls);
            frame.appendChild(header);
            
            // Dragging
            if (draggable) this._makeDraggable(frame, header);
        }
        
        // Content area
        const content = document.createElement('div');
        content.className = 'nu-window-content';
        if (this.props.scrollable) content.style.overflow = 'auto';
        frame.appendChild(content);
        
        // Footer
        if (this.props.showFooter) {
            const footer = document.createElement('div');
            footer.className = 'nu-window-footer';
            frame.appendChild(footer);
        }
        
        wrapper.appendChild(frame);
        
        // Position
        if (position[0] === 'center') {
            frame.style.position = 'fixed';
            frame.style.top = '50%';
            frame.style.left = '50%';
            frame.style.transform = 'translate(-50%, -50%)';
        } else {
            frame.style.position = 'fixed';
            frame.style.top = `${position[1]}px`;
            frame.style.left = `${position[0]}px`;
        }
        
        // Animation
        if (animation) {
            frame.classList.add(`nu-animate-${animation}`);
        }
        
        // Resizable
        if (resizable) this._makeResizable(frame);
        
        this._frame = frame;
        this._content = content;
        this._isMaximized = false;
        this._isMinimized = false;
        this._prevRect = null;
        
        this._domElement = wrapper;
        this._injectStyles();
        return wrapper;
    }

    _onPropertyChange(key, value) {
        super._onPropertyChange(key, value);
        if (!this._domElement) return;
        
        if (key === 'title') {
            const titleEl = this._domElement.querySelector('.nu-window-title');
            if (titleEl) {
                // Preserve icon if exists
                const iconEl = titleEl.querySelector('.nu-window-icon');
                titleEl.textContent = '';
                if (iconEl) titleEl.appendChild(iconEl);
                titleEl.appendChild(document.createTextNode(value || 'Window'));
            }
        }
        
        if (key === 'alpha' || key === 'opacity') {
            const frame = this._domElement.querySelector('.nu-window');
            if (frame) {
                frame.style.opacity = (100 - (value || 0)) / 100;
            }
        }
        
        if (key === 'animation') {
            const frame = this._domElement.querySelector('.nu-window');
            if (frame) {
                // Remove all animation classes
                frame.className = frame.className.split(' ')
                    .filter(c => !c.startsWith('nu-animate-'))
                    .join(' ');
                // Add new animation class
                if (value) {
                    frame.classList.add(`nu-animate-${value}`);
                }
            }
        }
    }

    getBody() { return this._content; }

    _makeDraggable(frame, handle) {
        let isDragging = false, startX, startY, startLeft, startTop;
        handle.addEventListener('mousedown', (e) => {
            if (e.target.closest('.nu-window-controls')) return;
            isDragging = true;
            const rect = frame.getBoundingClientRect();
            startX = e.clientX; startY = e.clientY;
            startLeft = rect.left; startTop = rect.top;
            frame.style.cursor = 'grabbing';
        });
        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const dx = e.clientX - startX, dy = e.clientY - startY;
            frame.style.left = `${startLeft + dx}px`;
            frame.style.top = `${startTop + dy}px`;
            frame.style.transform = 'none';
        });
        document.addEventListener('mouseup', () => {
            if (!isDragging) return;
            isDragging = false;
            frame.style.cursor = '';
        });
    }

    _makeResizable(frame) {
        const handles = ['nw', 'ne', 'sw', 'se', 'n', 's', 'w', 'e'];
        handles.forEach(dir => {
            const h = document.createElement('div');
            h.className = `nu-window-resize nu-window-resize-${dir}`;
            frame.appendChild(h);
            
            let isResizing = false, startX, startY, startW, startH, startL, startT;
            h.addEventListener('mousedown', (e) => {
                isResizing = true;
                const rect = frame.getBoundingClientRect();
                startX = e.clientX; startY = e.clientY;
                startW = rect.width; startH = rect.height;
                startL = rect.left; startT = rect.top;
                e.preventDefault();
            });
            document.addEventListener('mousemove', (e) => {
                if (!isResizing) return;
                const dx = e.clientX - startX, dy = e.clientY - startY;
                if (dir.includes('e')) frame.style.width = `${Math.max(300, startW + dx)}px`;
                if (dir.includes('s')) frame.style.height = `${Math.max(200, startH + dy)}px`;
                if (dir.includes('w')) { frame.style.width = `${Math.max(300, startW - dx)}px`; frame.style.left = `${startL + dx}px`; }
                if (dir.includes('n')) { frame.style.height = `${Math.max(200, startH - dy)}px`; frame.style.top = `${startT + dy}px`; }
            });
            document.addEventListener('mouseup', () => { isResizing = false; });
        });
    }

    _toggleMaximize(frame) {
        if (this._isMaximized) {
            const r = this._prevRect;
            frame.style.position = 'fixed';
            frame.style.top = `${r.top}px`;
            frame.style.left = `${r.left}px`;
            frame.style.width = typeof r.width === 'number' ? `${r.width}px` : r.width;
            frame.style.height = typeof r.height === 'number' ? `${r.height}px` : r.height;
            frame.style.transform = r.transform || 'none';
            frame.style.minWidth = '300px';
            frame.style.minHeight = '200px';
            this._isMaximized = false;
        } else {
            const rect = frame.getBoundingClientRect();
            const transform = frame.style.transform;
            const isCentering = transform && transform.includes('%');
            this._prevRect = {
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height,
                transform: isCentering ? 'none' : (transform || 'none')
            };
            frame.style.position = 'fixed';
            frame.style.top = '0';
            frame.style.left = '0';
            frame.style.width = '100%';
            frame.style.height = '100%';
            frame.style.transform = 'none';
            frame.style.minWidth = 'auto';
            frame.style.minHeight = 'auto';
            this._isMaximized = true;
        }
        if (this._isMinimized) {
            this._isMinimized = false;
            frame.classList.remove('nu-minimized');
            frame.style.display = '';
            const content = frame.querySelector('.nu-window-content');
            const footer = frame.querySelector('.nu-window-footer');
            if (content) content.style.display = '';
            if (footer) footer.style.display = '';
            frame.querySelectorAll('.nu-window-resize').forEach(el => el.style.display = '');
            window.NovaUITaskbar.removeWindow(this.id);
        }
    }

    _toggleMinimize(frame) {
        if (this._isMinimized) {
            this._restore(frame);
        } else {
            this._minimize(frame);
        }
    }

    _minimize(frame) {
        // Save current state
        const rect = frame.getBoundingClientRect();
        const transform = frame.style.transform;
        const isCentering = transform && transform.includes('%');
        this._prevRect = {
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            transform: isCentering ? 'none' : (transform || 'none')
        };

        this._isMinimized = true;
        this._isMaximized = false;

        // Hide the window completely
        frame.style.display = 'none';
        frame.classList.add('nu-minimized');

        // Add to taskbar
        window.NovaUITaskbar.addWindow(
            this.id,
            this.props.title || 'Window',
            this.props.icon || null,
            frame
        );

        this.dispatchEvent('minimize', {});
    }

    _restore(frame) {
        if (!this._prevRect) return;

        const r = this._prevRect;
        frame.style.position = 'fixed';
        frame.style.top = `${r.top}px`;
        frame.style.left = `${r.left}px`;
        frame.style.width = typeof r.width === 'number' ? `${r.width}px` : r.width;
        frame.style.height = typeof r.height === 'number' ? `${r.height}px` : r.height;
        frame.style.transform = r.transform || 'none';
        frame.style.minWidth = '300px';
        frame.style.minHeight = '200px';
        frame.style.display = '';

        // Remove minimized state
        frame.classList.remove('nu-minimized');

        this._isMinimized = false;

        // Remove from taskbar
        window.NovaUITaskbar.removeWindow(this.id);

        this.dispatchEvent('restore', {});
    }

    destroy() {
        // If minimized, remove from taskbar first
        if (this._isMinimized) {
            window.NovaUITaskbar.removeWindow(this.id);
        }
        super.destroy();
    }

    _injectStyles() {
        if (document.getElementById('nu-window-styles')) return;
        const s = document.createElement('style'); s.id = 'nu-window-styles'; s.textContent = `
            .nu-window-wrapper { position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: var(--z-modal); pointer-events: none; }
            .nu-window-backdrop { position: absolute; width: 100%; height: 100%; background: var(--overlay); pointer-events: auto; }
            .nu-window-backdrop-blur { backdrop-filter: blur(4px); }
            .nu-window { position: fixed; display: flex; flex-direction: column; border-radius: var(--radius-lg); box-shadow: var(--shadow-xl); border: 1px solid var(--border); pointer-events: auto; overflow: hidden; min-width: 300px; min-height: 200px; }
            .nu-window-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--border); cursor: default; flex-shrink: 0; background: var(--surface); }
            .nu-window-title { display: flex; align-items: center; gap: 8px; font-size: var(--font-size-base); font-weight: 600; color: var(--text); }
            .nu-window-icon { display: flex; }
            .nu-window-controls { display: flex; gap: 6px; }
            .nu-window-btn { display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: none; border-radius: var(--radius-sm); cursor: pointer; background: transparent; color: var(--text-secondary); transition: all var(--transition-fast); }
            .nu-window-btn:hover { background: var(--card); }
            .nu-window-close:hover { background: var(--danger); color: white; }
            .nu-window-content { flex: 1; padding: 16px; overflow: hidden; position: relative; }
            .nu-window-footer { padding: 12px 16px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-shrink: 0; background: var(--surface); }
            .nu-window-resize { position: absolute; z-index: 100; }
            .nu-window-resize-n { top: -3px; left: 8px; right: 8px; height: 6px; cursor: n-resize; }
            .nu-window-resize-s { bottom: -3px; left: 8px; right: 8px; height: 6px; cursor: s-resize; }
            .nu-window-resize-w { left: -3px; top: 8px; bottom: 8px; width: 6px; cursor: w-resize; }
            .nu-window-resize-e { right: -3px; top: 8px; bottom: 8px; width: 6px; cursor: e-resize; }
            .nu-window-resize-nw { top: -3px; left: -3px; width: 12px; height: 12px; cursor: nw-resize; }
            .nu-window-resize-ne { top: -3px; right: -3px; width: 12px; height: 12px; cursor: ne-resize; }
            .nu-window-resize-sw { bottom: -3px; left: -3px; width: 12px; height: 12px; cursor: sw-resize; }
            .nu-window-resize-se { bottom: -3px; right: -3px; width: 12px; height: 12px; cursor: se-resize; }

            /* ===== TASKBAR STYLES ===== */
            .nu-taskbar {
                position: fixed;
                bottom: 12px;
                left: 50%;
                transform: translateX(-50%);
                height: 64px;
                background: rgba(30, 41, 59, 0.65);
                backdrop-filter: blur(20px);
                -webkit-backdrop-filter: blur(20px);
                border: 1px solid rgba(255, 255, 255, 0.08);
                border-radius: 16px;
                padding: 0 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 9999;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
                pointer-events: auto;
                min-width: 60px;
                transition: opacity 0.2s ease, transform 0.2s ease;
                opacity: 0;
                transform: translateX(-50%) translateY(10px);
            }
            .nu-taskbar.nu-taskbar-visible {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
            }
            .nu-taskbar-items {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 6px;
                height: 100%;
            }
            .nu-taskbar-item {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 6px 14px;
                border-radius: 10px;
                cursor: pointer;
                transition: all 0.15s ease;
                background: transparent;
                max-width: 160px;
                height: 48px;
                border: 1px solid transparent;
            }
            .nu-taskbar-item:hover {
                background: rgba(255, 255, 255, 0.08);
                border-color: rgba(255, 255, 255, 0.12);
            }
            .nu-taskbar-item:active {
                background: rgba(255, 255, 255, 0.04);
                transform: scale(0.96);
            }
            .nu-taskbar-item-icon {
                font-size: 18px;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 28px;
                height: 28px;
                flex-shrink: 0;
            }
            .nu-taskbar-item-letter {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 28px;
                height: 28px;
                border-radius: 8px;
                background: var(--primary);
                color: white;
                font-size: 13px;
                font-weight: 700;
                flex-shrink: 0;
            }
            .nu-taskbar-item-label {
                font-size: 12px;
                color: var(--text);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                flex: 1;
                min-width: 0;
                font-weight: 500;
            }
            /* Preview */
            .nu-taskbar-preview {
                position: fixed;
                background: var(--surface);
                border: 1px solid var(--border);
                border-radius: 12px;
                box-shadow: 0 16px 48px rgba(0, 0, 0, 0.5);
                overflow: hidden;
                z-index: 9998;
                pointer-events: auto;
            }
            .nu-taskbar-preview .nu-window {
                position: relative !important;
                transform: none !important;
                top: auto !important;
                left: auto !important;
                width: 100% !important;
                height: calc(100% - 32px) !important;
                min-width: auto !important;
                min-height: auto !important;
                border: none !important;
                box-shadow: none !important;
                border-radius: 0 !important;
                background: transparent !important;
            }
            .nu-taskbar-preview .nu-window-header {
                cursor: default !important;
            }
            .nu-taskbar-preview-title {
                position: absolute;
                bottom: 0;
                left: 0;
                right: 0;
                height: 32px;
                display: flex;
                align-items: center;
                padding: 0 12px;
                font-size: 12px;
                color: var(--text-secondary);
                background: var(--surface);
                border-top: 1px solid var(--border);
            }
            .nu-taskbar-preview-close {
                position: absolute;
                top: 6px;
                right: 6px;
                width: 22px;
                height: 22px;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                background: rgba(0, 0, 0, 0.5);
                color: #fff;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.15s ease;
                z-index: 10;
                opacity: 0;
                pointer-events: auto;
            }
            .nu-taskbar-preview:hover .nu-taskbar-preview-close {
                opacity: 1;
            }
            .nu-taskbar-preview-close:hover {
                background: var(--danger);
            }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('Window', NovaUIWindow);



