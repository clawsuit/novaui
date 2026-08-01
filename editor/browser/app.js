/**
 * NovaEditor - CEF Application
 * Editor visual de interfaces NovaUI con menú contextual y creación por arrastre.
 * Los componentes reales se crean via Lua en el browser de la UI.
 * El editor solo muestra overlays de selección/manipulación.
 */
(function () {
    'use strict';

    const state = {
        components: {},
        componentList: [],
        selectedId: null,
        contextTargetId: null,
        placementClass: null,
        parentId: null,
        canUndo: false,
        canRedo: false,
        dragging: null,
        resizing: null,
        creating: null
    };

    const PROP_TYPES = {
        text: 'text',
        number: 'number',
        boolean: 'boolean',
        select: 'select',
        textarea: 'textarea',
        slider: 'slider',
        position: 'position'
    };

    const $ = (sel) => document.querySelector(sel);
    const canvas = $('#canvas');
    const canvasHint = $('#canvas-hint');
    const contextMenu = $('#context-menu');
    const componentMenu = $('#component-menu');
    const propsPanel = $('#properties-panel');
    const propsBody = $('#props-body');
    const codePanel = $('#code-panel');
    const codeContent = $('#code-content');
    const sizePreview = $('#size-preview');
    const placementBadge = $('#placement-badge');
    const componentSubmenu = $('#component-submenu');
    const componentsListEl = $('#components-list');
    const compCountEl = $('#comp-count');

    // MTA toJSON/fromJSON no usa arrays JS estandar — normalizar como NovaUI
    function unwrapMtaData(data) {
        if (!data || typeof data !== 'object') return data;
        if (Array.isArray(data)) {
            if (data.length === 1 && typeof data[0] === 'object') return unwrapMtaData(data[0]);
            return data;
        }
        if (data[0] && typeof data[0] === 'object' && data.type === undefined) {
            return unwrapMtaData(data[0]);
        }
        if (data['0'] && typeof data['0'] === 'object' && data.type === undefined) {
            return unwrapMtaData(data['0']);
        }
        return data;
    }

    function normalizeArray(val) {
        if (!val) return [];
        const raw = unwrapMtaData(val);
        if (Array.isArray(raw)) return raw.map(unwrapMtaData);
        if (typeof raw === 'object') {
            const numKeys = Object.keys(raw).filter((k) => /^\d+$/.test(k)).sort((a, b) => Number(a) - Number(b));
            if (numKeys.length) return numKeys.map((k) => unwrapMtaData(raw[k]));
        }
        return [];
    }

    // ============================================================
    // Mapa de acciones: data-action (HTML) -> accion interna
    // ============================================================
    const ACTION_MAP = {
        'undo': 'undo',
        'redo': 'redo',
        'clear': 'clear',
        'save': 'save',
        'load': 'load',
        'code': 'toggleCode',
        'toggleCode': 'toggleCode',
        'close': 'close',
        'edit-props': 'editCode',
        'duplicate': 'duplicate',
        'bring-front': 'bringFront',
        'send-back': 'sendBack',
        'delete': 'delete',
        'addChild': 'addChild',
        'editCode': 'editCode'
    };

    // ============================================================
    // Bridge MTA <-> CEF
    // ============================================================

    const Bridge = {
        _ready: false,
        _queue: [],

        init() {
            window.__novaeditor_receive = (jsonStr) => {
                try {
                    const data = unwrapMtaData(JSON.parse(jsonStr));
                    this._handle(data);
                } catch (e) {
                    console.error('[NovaEditor] Error parseando mensaje Lua:', e);
                }
            };
            this._waitForMTA();
        },

        _waitForMTA(attempts = 0) {
            if (typeof mta !== 'undefined' && typeof mta.triggerEvent === 'function') {
                this._ready = true;
                this.send('ready');
                this._queue.forEach((msg) => this.send(msg.type, msg));
                this._queue = [];
                return;
            }
            if (attempts >= 50) {
                console.warn('[NovaEditor] Modo demo sin MTA');
                this._ready = true;
                this._queue.forEach((msg) => this.send(msg.type, msg));
                this._queue = [];
                return;
            }
            setTimeout(() => this._waitForMTA(attempts + 1), 100);
        },

        send(type, payload = {}) {
            const data = { type, ...payload };
            if (!this._ready) {
                this._queue.push(data);
                return;
            }
            if (typeof mta !== 'undefined' && typeof mta.triggerEvent === 'function') {
                mta.triggerEvent('onNovaEditorBridge', JSON.stringify(data));
            } else {
                console.log('[NovaEditor:demo]', data);
            }
        },

        _handle(data) {
            switch (data.type) {
                case 'init':
                    if (data.components) UI.setComponents(normalizeArray(data.components));
                    state.canUndo = !!data.canUndo;
                    state.canRedo = !!data.canRedo;
                    if (data.componentList) {
                        state.componentList = normalizeArray(data.componentList);
                        UI.buildComponentSubmenu();
                    }
                    UI.updateHistoryButtons();
                    break;
                case 'componentList':
                    state.componentList = normalizeArray(data.components);
                    UI.buildComponentSubmenu();
                    break;
                case 'componentCreated':
                    if (data.component) UI.addComponent(unwrapMtaData(data.component));
                    break;
                case 'componentUpdated':
                    if (data.component) UI.updateComponent(unwrapMtaData(data.component));
                    break;
                case 'componentRemoved':
                    if (data.id) UI.removeComponent(data.id);
                    break;
                case 'propertyUpdated':
                    if (data.id && data.key !== undefined) {
                        UI.applyProperty(data.id, data.key, data.value);
                    }
                    break;
                case 'componentProps':
                    if (data.class && data.definition) {
                        UI.renderProperties(data.class, unwrapMtaData(data.definition));
                    }
                    break;
                case 'designCode':
                    codeContent.textContent = data.code || '-- Vacio';
                    break;
                case 'savedDesigns':
                    UI.renderLoadList(data.designs || []);
                    break;
                case 'stateSync':
                    if (data.components) UI.setComponents(normalizeArray(data.components));
                    state.canUndo = !!data.canUndo;
                    state.canRedo = !!data.canRedo;
                    UI.updateHistoryButtons();
                    break;
                case 'designSaved':
                    UI.hideModal('save');
                    break;
                case 'designLoaded':
                    UI.hideModal('load');
                    break;
                case 'notification':
                    if (data.title && data.message) {
                        Notifications.show(
                            data.title,
                            data.message,
                            data.notificationType || 'info',
                            data.duration || 4000
                        );
                    }
                    break;
            }
        }
    };

    // ============================================================
    // Utilidades
    // ============================================================

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&')
            .replace(/</g, '<')
            .replace(/>/g, '>')
            .replace(/"/g, '"');
    }

    function getCanvasRect() {
        return canvas.getBoundingClientRect();
    }

    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    function hideMenus() {
        contextMenu.classList.add('hidden');
        componentMenu.classList.add('hidden');
        document.querySelectorAll('.menu-submenu.open').forEach((el) => el.classList.remove('open'));
    }

    function getComponent(id) {
        return state.components[id] || null;
    }

    // ============================================================
    // Notification System
    // ============================================================

    const Notifications = {
        container: null,
        counter: 0,

        init() {
            this.container = $('#notifications-container');
            if (!this.container) {
                this.container = document.createElement('div');
                this.container.id = 'notifications-container';
                this.container.className = 'notifications-container';
                document.body.appendChild(this.container);
            }
        },

        show(title, message, type = 'info', duration = 4000) {
            if (!this.container) this.init();

            this.counter++;
            const id = `notification-${this.counter}`;

            const icons = {
                success: '\u2713',
                error: '\u2715',
                warning: '\u26A0',
                info: '\u2139'
            };

            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.id = id;
            notification.innerHTML = `
                <span class="notification-icon">${icons[type] || icons.info}</span>
                <div class="notification-content">
                    <div class="notification-title">${escapeHtml(title)}</div>
                    <div class="notification-message">${escapeHtml(message)}</div>
                </div>
                <button class="notification-close" onclick="Notifications.remove('${id}')">\u2715</button>
            `;

            this.container.appendChild(notification);

            if (duration > 0) {
                setTimeout(() => this.remove(id), duration);
            }

            return id;
        },

        remove(id) {
            const notification = document.getElementById(id);
            if (notification) {
                notification.classList.add('removing');
                notification.addEventListener('animationend', () => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                });
            }
        },

        success(title, message, duration) {
            return this.show(title, message, 'success', duration);
        },

        error(title, message, duration) {
            return this.show(title, message, 'error', duration);
        },

        warning(title, message, duration) {
            return this.show(title, message, 'warning', duration);
        },

        info(title, message, duration) {
            return this.show(title, message, 'info', duration);
        }
    };

    // ============================================================
    // Confirm Dialog System
    // ============================================================

    const ConfirmDialog = {
        callback: null,

        show(message, title = 'Confirmar') {
            return new Promise((resolve) => {
                this.callback = resolve;
                $('#confirm-title').textContent = title;
                $('#confirm-message').textContent = message;
                $('#confirm-modal').classList.remove('hidden');
            });
        },

        hide() {
            $('#confirm-modal').classList.add('hidden');
        },

        confirm() {
            this.hide();
            if (this.callback) {
                this.callback(true);
                this.callback = null;
            }
        },

        cancel() {
            this.hide();
            if (this.callback) {
                this.callback(false);
                this.callback = null;
            }
        }
    };

    // ============================================================
    // UI
    // ============================================================

    const UI = {
        setComponents(list) {
            state.components = {};
            canvas.querySelectorAll('.canvas-component').forEach((el) => el.remove());
            normalizeArray(list).forEach((comp) => {
                const c = unwrapMtaData(comp);
                if (c && c.id) state.components[c.id] = c;
                if (c && c.id) this._createComponentEl(c);
            });
            this._updateHint();
            this.refreshComponentsList();
            if (state.selectedId && !state.components[state.selectedId]) {
                state.selectedId = null;
                propsPanel.classList.add('hidden');
            }
        },

        addComponent(comp) {
            const c = unwrapMtaData(comp);
            state.components[c.id] = c;
            this._createComponentEl(c);
            this._updateHint();
            this.refreshComponentsList();
            this.selectComponent(c.id);
        },

        updateComponent(comp) {
            state.components[comp.id] = comp;
            const el = canvas.querySelector(`[data-id="${comp.id}"]`);
            if (el) this._applyLayout(el, comp);
        },

        removeComponent(id) {
            delete state.components[id];
            const el = canvas.querySelector(`[data-id="${id}"]`);
            if (el) el.remove();
            if (state.selectedId === id) {
                state.selectedId = null;
                propsPanel.classList.add('hidden');
            }
            this._updateHint();
            this.refreshComponentsList();
        },

        applyProperty(id, key, value) {
            const comp = getComponent(id);
            if (!comp) return;
            comp.props[key] = value;
            const el = canvas.querySelector(`[data-id="${id}"]`);
            if (el) {
                if (['x', 'y', 'width', 'height'].includes(key)) {
                    this._applyLayout(el, comp);
                }
            }
        },

        selectComponent(id) {
            state.selectedId = id;
            canvas.querySelectorAll('.canvas-component').forEach((el) => {
                el.classList.toggle('selected', el.dataset.id === id);
            });
            this.refreshComponentsList();
        },

        _createComponentEl(comp) {
            const el = document.createElement('div');
            el.className = 'canvas-component';
            el.dataset.id = comp.id;
            el.style.zIndex = comp.zIndex || 1;
            el.innerHTML = [
                '<span class="comp-label">', escapeHtml(comp.class), '</span>',
                '<div class="comp-resize-handle"></div>'
            ].join('');
            this._applyLayout(el, comp);
            this._bindComponentEvents(el, comp.id);
            canvas.appendChild(el);
        },

        _applyLayout(el, comp) {
            const p = comp.props || {};
            el.style.left = (p.x || 0) + 'px';
            el.style.top = (p.y || 0) + 'px';
            el.style.width = (p.width || 120) + 'px';
            el.style.height = (p.height || 40) + 'px';
            el.style.zIndex = comp.zIndex || 1;
        },

        _renderPreview(comp) {
            return '';
        },

        _bindComponentEvents(el, id) {
            el.addEventListener('mousedown', (e) => {
                if (e.button !== 0) return;
                if (e.target.classList.contains('comp-resize-handle')) return;
                
                if (state.parentId && id === state.parentId) {
                    e.stopPropagation();
                    return;
                }
                
                e.stopPropagation();
                this.selectComponent(id);
                const comp = getComponent(id);
                if (!comp) return;
                const rect = getCanvasRect();
                state.dragging = {
                    id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: comp.props.x || 0,
                    origY: comp.props.y || 0
                };
            });

            el.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                e.stopPropagation();
                state.contextTargetId = id;
                this.selectComponent(id);
                Menus.showComponentMenu(e.clientX, e.clientY, getComponent(id));
            });

            const handle = el.querySelector('.comp-resize-handle');
            handle.addEventListener('mousedown', (e) => {
                e.stopPropagation();
                e.preventDefault();
                const comp = getComponent(id);
                if (!comp) return;
                state.resizing = {
                    id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origW: comp.props.width || 120,
                    origH: comp.props.height || 40
                };
                this.selectComponent(id);
            });
        },

        _updateHint() {
            const count = Object.keys(state.components).length;
            if (canvasHint) canvasHint.style.display = count === 0 ? 'block' : 'none';
        },

        _buildSubmenu(container, parentId) {
            if (!container) return;
            container.innerHTML = '';

            if (!state.componentList.length) {
                const empty = document.createElement('div');
                empty.className = 'submenu-empty';
                empty.textContent = 'Cargando componentes...';
                container.appendChild(empty);
                return;
            }

            let currentCat = '';

            state.componentList.forEach((raw) => {
                const ci = unwrapMtaData(raw);
                if (!ci || !ci.name) return;

                if (ci.category !== currentCat) {
                    currentCat = ci.category;
                    const cat = document.createElement('div');
                    cat.className = 'submenu-category';
                    cat.textContent = currentCat;
                    container.appendChild(cat);
                }
                const item = document.createElement('div');
                item.className = 'submenu-item';
                item.textContent = (ci.icon ? ci.icon + ' ' : '') + ci.name;
                item.title = ci.description || '';
                item.addEventListener('click', (e) => {
                    e.stopPropagation();
                    Placement.start(ci.name, parentId || null);
                    hideMenus();
                });
                container.appendChild(item);
            });
        },

        buildComponentSubmenu() {
            this._buildSubmenu(componentSubmenu, null);
        },

        refreshComponentsList() {
            if (!componentsListEl) return;

            const ids = Object.keys(state.components).sort((a, b) => {
                const za = state.components[a].zIndex || 0;
                const zb = state.components[b].zIndex || 0;
                return za - zb;
            });

            if (compCountEl) compCountEl.textContent = String(ids.length);

            if (!ids.length) {
                componentsListEl.innerHTML = '<div class="list-empty">Sin componentes</div>';
                return;
            }

            componentsListEl.innerHTML = '';
            ids.forEach((id) => {
                const comp = state.components[id];
                const item = document.createElement('div');
                item.className = 'list-item' + (state.selectedId === id ? ' selected' : '');
                item.innerHTML = ['<div class="list-item-name">', escapeHtml(comp.class), '</div><div class="list-item-id">', escapeHtml(id), '</div>'].join('');
                item.addEventListener('click', () => {
                    this.selectComponent(id);
                });
                item.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    state.contextTargetId = id;
                    this.selectComponent(id);
                    Menus.showComponentMenu(e.clientX, e.clientY, comp);
                });
                componentsListEl.appendChild(item);
            });
        },

        renderProperties(className, definition) {
            const comp = getComponent(state.selectedId);
            if (!comp) return;

            propsBody.innerHTML = '';
            const header = document.createElement('div');
            header.className = 'props-header-info';
            header.innerHTML = ['<strong>', escapeHtml(className), '</strong><span>', escapeHtml(comp.id), '</span>'].join('');
            propsBody.appendChild(header);

            this._addLayoutSection(comp);

            const props = (definition && definition.props) || [];
            const categories = {};

            props.forEach((prop) => {
                if (!prop.category) prop.category = 'General';
                if (!categories[prop.category]) categories[prop.category] = [];
                categories[prop.category].push(prop);
            });

            Object.keys(categories).forEach((cat) => {
                const catSection = document.createElement('div');
                catSection.className = 'props-category';
                catSection.innerHTML = '<div class="props-category-title">' + escapeHtml(cat) + '</div>';
                categories[cat].forEach((prop) => {
                    catSection.appendChild(this._createPropField(prop, comp));
                });
                propsBody.appendChild(catSection);
            });
        },

        _addLayoutSection(comp) {
            const section = document.createElement('div');
            section.className = 'props-category';
            section.innerHTML = '<div class="props-category-title">Layout</div>';

            const layoutFields = [
                { key: 'x', label: 'X', type: 'number' },
                { key: 'y', label: 'Y', type: 'number' },
                { key: 'width', label: 'Ancho', type: 'number' },
                { key: 'height', label: 'Alto', type: 'number' },
                { key: 'zIndex', label: 'Z-Index', type: 'number' }
            ];

            layoutFields.forEach((field) => {
                const value = comp.props[field.key] ?? '';
                const fieldEl = document.createElement('div');
                fieldEl.className = 'props-field';
                fieldEl.innerHTML = ['<label>', escapeHtml(field.label), '</label><input type="', field.type, '" value="', escapeHtml(String(value)), '" data-key="', field.key, '" />'].join('');
                const input = fieldEl.querySelector('input');
                input.addEventListener('change', () => {
                    Bridge.send('updateLayout', {
                        id: comp.id,
                        [field.key]: Number(input.value)
                    });
                });
                section.appendChild(fieldEl);
            });

            propsBody.appendChild(section);
        },

        _createPropField(prop, comp) {
            if (!prop || !prop.key) return document.createElement('div');

            const container = document.createElement('div');
            container.className = 'props-field';

            const currentValue = comp.props[prop.key] ?? prop.default ?? '';

            let inputHtml = '';
            const type = prop.type || 'text';

            switch (type) {
                case 'boolean':
                    inputHtml = '<input type="checkbox" ' + (currentValue ? 'checked' : '') + ' data-key="' + prop.key + '" />';
                    break;
                case 'select':
                    const options = (prop.options || []).map((opt) =>
                        '<option value="' + escapeHtml(opt.value ?? opt) + '" ' + (currentValue === (opt.value ?? opt) ? 'selected' : '') + '>' + escapeHtml(opt.label ?? opt) + '</option>'
                    ).join('');
                    inputHtml = '<select data-key="' + prop.key + '">' + options + '</select>';
                    break;
                case 'number':
                    inputHtml = '<input type="number" value="' + escapeHtml(String(currentValue)) + '" data-key="' + prop.key + '" />';
                    break;
                case 'textarea':
                    inputHtml = '<textarea data-key="' + prop.key + '">' + escapeHtml(String(currentValue)) + '</textarea>';
                    break;
                default:
                    inputHtml = '<input type="text" value="' + escapeHtml(String(currentValue)) + '" data-key="' + prop.key + '" />';
            }

            container.innerHTML = '<label>' + escapeHtml(prop.label || prop.key) + '</label>' + inputHtml;

            const input = container.querySelector('input, select, textarea');
            if (input) {
                input.addEventListener('change', () => {
                    let value = input.type === 'checkbox' ? input.checked : input.value;
                    if (input.type === 'number') value = Number(value);
                    Bridge.send('updateProperty', { id: comp.id, key: prop.key, value });
                });
            }

            return container;
        },

        renderLoadList(designs) {
            const list = $('#load-list');
            if (!list) return;
            list.innerHTML = '';

            if (!designs || !designs.length) {
                list.innerHTML = '<div class="list-empty">Sin dise\u00f1os guardados</div>';
                return;
            }

            designs.forEach((d) => {
                const item = document.createElement('div');
                item.className = 'load-item';
                item.innerHTML = '<strong>' + escapeHtml(d.name) + '</strong><span>' + escapeHtml(d.date || '') + '</span>';
                item.addEventListener('click', () => {
                    Bridge.send('loadDesign', { name: d.name });
                });
                list.appendChild(item);
            });
        },

        hideModal(type) {
            const modal = $(`#${type}-modal`);
            if (modal) modal.classList.add('hidden');
        },

        updateHistoryButtons() {
            const undoBtn = $('#undo-btn');
            const redoBtn = $('#redo-btn');
            if (undoBtn) undoBtn.classList.toggle('disabled', !state.canUndo);
            if (redoBtn) redoBtn.classList.toggle('disabled', !state.canRedo);
        },

        loadDemoData() {
            const demos = [
                { class: 'Window', props: { title: 'Mi Ventana', x: 100, y: 100, width: 600, height: 400 } },
                { class: 'Button', props: { text: 'Click me', x: 150, y: 150, width: 120, height: 40 } },
                { class: 'Label', props: { text: 'Hola Mundo', x: 150, y: 200, width: 200, height: 30 } }
            ];
            demos.forEach((d) => {
                Bridge.send('createComponent', { class: d.class, props: d.props });
            });
        }
    };

    // ============================================================
    // Menus
    // ============================================================

    const Menus = {
        showComponentMenu(x, y, comp) {
            if (!comp) return;
            const nameEl = $('#comp-menu-name');
            if (nameEl) nameEl.textContent = comp.class + ' (' + comp.id + ')';
            
            const childSubmenu = $('#child-component-submenu');
            if (childSubmenu) UI._buildSubmenu(childSubmenu, comp.id);
            
            componentMenu.style.left = x + 'px';
            componentMenu.style.top = y + 'px';
            componentMenu.classList.remove('hidden');
        },

        handleAction(action) {
            const id = state.contextTargetId;
            hideMenus();
            switch (action) {
                case 'bringFront':
                    if (id) Bridge.send('bringToFront', { id });
                    break;
                case 'sendBack':
                    if (id) Bridge.send('sendToBack', { id });
                    break;
                case 'duplicate':
                    if (id) Bridge.send('duplicateComponent', { id });
                    break;
                case 'delete':
                    if (id) {
                        ConfirmDialog.show('\u00bfEliminar componente?', 'Confirmar').then((ok) => {
                            if (ok) Bridge.send('removeComponent', { id });
                        });
                    }
                    break;
                case 'addChild':
                    if (id) {
                        state.parentId = id;
                        placementBadge.classList.remove('hidden');
                        Placement.start(null, id);
                    }
                    break;
                case 'editCode':
                    Bridge.send('getDesignCode');
                    codePanel.classList.remove('hidden');
                    break;
                case 'undo':
                    Bridge.send('undo');
                    break;
                case 'redo':
                    Bridge.send('redo');
                    break;
                case 'clear':
                    ConfirmDialog.show('\u00bfLimpiar todos los componentes?', 'Confirmar').then((ok) => {
                        if (ok) Bridge.send('clearDesign');
                    });
                    break;
                case 'save':
                    $('#save-modal').classList.remove('hidden');
                    break;
                case 'load':
                    Bridge.send('getSavedDesigns');
                    $('#load-modal').classList.remove('hidden');
                    break;
                case 'toggleCode':
                    codePanel.classList.toggle('hidden');
                    if (!codePanel.classList.contains('hidden')) {
                        Bridge.send('getDesignCode');
                    }
                    break;
                case 'close':
                    Bridge.send('close');
                    break;
            }
        }
    };

    // ============================================================
    // Manejador global de clicks en menus (data-action)
    // ============================================================
    document.addEventListener('click', (e) => {
        const item = e.target.closest('[data-action]');
        if (!item) return;
        const rawAction = item.dataset.action;
        const mappedAction = ACTION_MAP[rawAction];
        if (mappedAction) {
            e.preventDefault();
            e.stopPropagation();
            Menus.handleAction(mappedAction);
        }
    });

    // ============================================================
    // Expansi\u00f3n de submen\u00fas al pasar el mouse
    // ============================================================
    document.querySelectorAll('.menu-submenu').forEach((sub) => {
        sub.addEventListener('mouseenter', () => {
            document.querySelectorAll('.menu-submenu.open').forEach((el) => {
                if (el !== sub) el.classList.remove('open');
            });
            sub.classList.add('open');
        });
        sub.addEventListener('click', (e) => {
            e.stopPropagation();
            if (sub.classList.contains('open')) {
                sub.classList.remove('open');
            } else {
                document.querySelectorAll('.menu-submenu.open').forEach((el) => el.classList.remove('open'));
                sub.classList.add('open');
            }
        });
    });

    // ============================================================
    // Placement System
    // ============================================================

    const Placement = {
        start(className, parentId) {
            state.placementClass = className;
            state.parentId = parentId || null;
            canvas.classList.add('placement-mode');
            placementBadge.classList.remove('hidden');
            placementBadge.textContent = className
                ? 'Colocando: ' + className + (parentId ? ' (hijo)' : '')
                : 'Selecciona un componente';
        },

        cancel() {
            state.placementClass = null;
            state.parentId = null;
            canvas.classList.remove('placement-mode');
            placementBadge.classList.add('hidden');
        },

        place(x, y) {
            if (!state.placementClass) return;
            const className = state.placementClass;
            const parentId = state.parentId;
            this.cancel();
            Bridge.send('createComponent', {
                class: className,
                props: { x, y },
                parentId: parentId || undefined
            });
        }
    };

    // ============================================================
    // Canvas Events
    // ============================================================

    canvas.addEventListener('mousedown', (e) => {
        if (e.target === canvas || e.target === canvasHint) {
            state.selectedId = null;
            canvas.querySelectorAll('.canvas-component').forEach((el) => el.classList.remove('selected'));
            propsPanel.classList.add('hidden');
            hideMenus();
        }
    });

    canvas.addEventListener('contextmenu', (e) => {
        if (e.target === canvas || e.target === canvasHint) {
            e.preventDefault();
            hideMenus();
            contextMenu.style.left = e.clientX + 'px';
            contextMenu.style.top = e.clientY + 'px';
            contextMenu.classList.remove('hidden');
        }
    });

    canvas.addEventListener('click', (e) => {
        if (e.target === canvas || e.target === canvasHint) {
            if (state.placementClass) {
                const rect = getCanvasRect();
                Placement.place(e.clientX - rect.left, e.clientY - rect.top);
            }
        }
    });

    // ============================================================
    // Drag & Resize (global mouse events)
    // ============================================================

    document.addEventListener('mousemove', (e) => {
        if (state.dragging) {
            const d = state.dragging;
            const rect = getCanvasRect();
            const dx = e.clientX - d.startX;
            const dy = e.clientY - d.startY;
            const newX = Math.max(0, d.origX + dx);
            const newY = Math.max(0, d.origY + dy);
            const el = canvas.querySelector(`[data-id="${d.id}"]`);
            const comp = getComponent(d.id);
            if (el && comp) {
                el.style.left = newX + 'px';
                el.style.top = newY + 'px';
                comp.props.x = newX;
                comp.props.y = newY;
            }
            if (sizePreview) {
                sizePreview.textContent = Math.round(newX) + ' x ' + Math.round(newY);
                sizePreview.classList.remove('hidden');
            }
        }

        if (state.resizing) {
            const r = state.resizing;
            const dx = e.clientX - r.startX;
            const dy = e.clientY - r.startY;
            const newW = Math.max(20, r.origW + dx);
            const newH = Math.max(20, r.origH + dy);
            const el = canvas.querySelector(`[data-id="${r.id}"]`);
            const comp = getComponent(r.id);
            if (el && comp) {
                el.style.width = newW + 'px';
                el.style.height = newH + 'px';
                comp.props.width = newW;
                comp.props.height = newH;
            }
            if (sizePreview) {
                sizePreview.textContent = Math.round(newW) + ' x ' + Math.round(newH);
                sizePreview.classList.remove('hidden');
            }
        }
    });

    document.addEventListener('mouseup', (e) => {
        if (state.dragging) {
            const d = state.dragging;
            const comp = getComponent(d.id);
            if (comp) {
                Bridge.send('updateLayout', { id: d.id, x: Math.round(comp.props.x), y: Math.round(comp.props.y) });
            }
            state.dragging = null;
        }
        if (state.resizing) {
            const r = state.resizing;
            const comp = getComponent(r.id);
            if (comp) {
                Bridge.send('updateLayout', { id: r.id, width: Math.round(comp.props.width), height: Math.round(comp.props.height) });
            }
            state.resizing = null;
        }
        if (sizePreview) sizePreview.classList.add('hidden');
    });

    // ============================================================
    // Keyboard shortcuts
    // ============================================================

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (state.placementClass) {
                Placement.cancel();
            }
            hideMenus();
            codePanel.classList.add('hidden');
        }
        if (e.key === 'Delete' || e.key === 'Backspace') {
            if (state.selectedId && !e.target.closest('input, textarea, select')) {
                Menus.handleAction('delete');
            }
        }
        if (e.ctrlKey && e.key === 'z') {
            e.preventDefault();
            Bridge.send('undo');
        }
        if (e.ctrlKey && e.key === 'y') {
            e.preventDefault();
            Bridge.send('redo');
        }
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            $('#save-modal').classList.remove('hidden');
        }
    });

    // ============================================================
    // Init
    // ============================================================

    document.addEventListener('DOMContentLoaded', () => {
        Notifications.init();
        Bridge.init();
    });
})();