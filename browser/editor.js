/**
 * NovaEditor - Integrado en el CEF de NovaUI
 * Crea componentes directamente en JS (sin ir a Lua).
 * Lua solo se usa para guardar/cargar diseños y generar código.
 */
(function () {
    'use strict';

    // ============================================================
    // Lista de componentes disponibles
    // ============================================================
    var DEFAULT_COMPONENT_LIST = [
        { name: 'Window', icon: 'W', category: 'Contenedores', canBeParent: true, defaultProps: { title: 'Ventana', width: 400, height: 300, resizable: true, draggable: true, closable: true } },
        { name: 'Panel', icon: 'P', category: 'Contenedores', canBeParent: true, defaultProps: { width: 200, height: 150 } },
        { name: 'Card', icon: 'C', category: 'Contenedores', canBeParent: true, defaultProps: { title: 'Titulo', content: 'Contenido', width: 250, height: 180 } },
        { name: 'Button', icon: 'B', category: 'Interaccion', defaultProps: { text: 'Boton', variant: 'default', size: 'md', width: 120, height: 38 } },
        { name: 'Label', icon: 'A', category: 'Texto', defaultProps: { text: 'Texto', size: 'base', width: 100, height: 24 } },
        { name: 'Input', icon: 'I', category: 'Interaccion', defaultProps: { placeholder: 'Escribe...', width: 200, height: 38 } },
        { name: 'Checkbox', icon: 'V', category: 'Interaccion', defaultProps: { label: 'Opcion', width: 120, height: 28 } },
        { name: 'Switch', icon: 'S', category: 'Interaccion', defaultProps: { label: 'Switch', width: 120, height: 28 } },
        { name: 'Slider', icon: '~', category: 'Interaccion', defaultProps: { value: 50, min: 0, max: 100, width: 200, height: 40 } },
        { name: 'Dropdown', icon: 'D', category: 'Interaccion', defaultProps: { label: 'Selecciona', width: 180, height: 38 } },
        { name: 'Progress', icon: '%', category: 'Indicadores', defaultProps: { value: 50, width: 200, height: 20 } },
        { name: 'Separator', icon: '-', category: 'Decoracion', defaultProps: { width: 200, height: 2 } }
    ];

    // ============================================================
    // Estado
    // ============================================================
    var state = {
        components: {},
        componentList: DEFAULT_COMPONENT_LIST.slice(),
        selectedId: null,
        contextTargetId: null,
        placementClass: null,
        parentId: null,
        canUndo: false,
        canRedo: false,
        dragging: null,
        resizing: null,
        creating: null,
        componentCounter: 0,
        zIndexCounter: 1,
        history: [],
        historyIndex: -1,
        rafId: null,
        pendingMove: null
    };

    var ACTION_MAP = {
        'undo': 'undo', 'redo': 'redo', 'clear': 'clear', 'save': 'save',
        'load': 'load', 'code': 'toggleCode', 'toggleCode': 'toggleCode',
        'close': 'close', 'edit-props': 'editProps', 'duplicate': 'duplicate',
        'bring-front': 'bringFront', 'send-back': 'sendBack', 'delete': 'delete'
    };

    var editorEl, canvas, canvasHint, contextMenu, componentMenu, propsPanel, propsBody;
    var codePanel, codeContent, sizePreview, placementBadge, componentSubmenu, componentsListEl, compCountEl;
    var compPanel, compBtn, novauiRoot;

    function $(sel) { return document.querySelector(sel); }

    function escapeHtml(str) {
        var amp = '&' + 'amp;', lt = '&' + 'lt;', gt = '&' + 'gt;', quot = '&' + 'quot;';
        return String(str === null || str === undefined ? '' : str)
            .replace(/&/g, amp).replace(/</g, lt).replace(/>/g, gt).replace(/"/g, quot);
    }

    function getCanvasRect() { return canvas.getBoundingClientRect(); }

    function hideMenus() {
        contextMenu.classList.add('hidden');
        componentMenu.classList.add('hidden');
        document.querySelectorAll('.ne-menu-submenu.open').forEach(function (el) { el.classList.remove('open'); });
    }

    function showCompPanel() { if (compPanel) compPanel.style.display = 'flex'; }
    function hideCompPanel() { if (compPanel) compPanel.style.display = 'none'; }

    function getComponent(id) { return state.components[id] || null; }

    function getDefaultProps(className) {
        for (var i = 0; i < DEFAULT_COMPONENT_LIST.length; i++) {
            if (DEFAULT_COMPONENT_LIST[i].name === className) return Object.assign({}, DEFAULT_COMPONENT_LIST[i].defaultProps);
        }
        return { width: 120, height: 40 };
    }

    // ============================================================
    // Crear/destruir componentes reales de NovaUI en JS
    // ============================================================
    function createNovaUIElement(comp) {
        var ComponentClass = window.NovaUI ? window.NovaUI.getComponent(comp.class) : null;
        if (!ComponentClass) {
            console.warn('[NovaEditor] Componente no encontrado:', comp.class);
            return null;
        }
        var props = Object.assign({}, comp.props);
        delete props.x;
        delete props.y;
        delete props.zIndex;
        var id = comp.id;
        try {
            var instance = new ComponentClass(id, props);
            var container = canvas;
            if (comp.class === 'Notification') container = document.getElementById('novaui-notifications') || canvas;
            if (comp.class === 'Modal') container = document.getElementById('novaui-modals') || canvas;
            instance.mount(container);

            if (instance._domElement) {
                var el = instance._domElement;
                // Posicionamiento base
                el.style.setProperty('position', 'absolute', 'important');
                el.style.setProperty('left', (comp.props.x || 0) + 'px', 'important');
                el.style.setProperty('top', (comp.props.y || 0) + 'px', 'important');
                if (comp.props.width) el.style.setProperty('width', comp.props.width + 'px', 'important');
                if (comp.props.height) el.style.setProperty('height', comp.props.height + 'px', 'important');
                el.style.setProperty('z-index', (comp.zIndex || 1), 'important');
                el.style.setProperty('margin', '0', 'important');

                // Window: neutralizar position:fixed y drag propio
                if (comp.class === 'Window') {
                    neutralizeWindow(instance, comp);
                }
            }
            window.NovaUI._elements[id] = instance;
            return instance;
        } catch (e) {
            console.error('[NovaEditor] Error creando', comp.class, e);
            return null;
        }
    }

    // Neutralizar el comportamiento especial de Window para que funcione en el editor
    function neutralizeWindow(instance, comp) {
        var wrapper = instance._domElement;
        // El wrapper cubre toda la pantalla con pointer-events:none
        // Necesitamos que sea absolute y del tamaño del componente
        wrapper.style.setProperty('position', 'absolute', 'important');
        wrapper.style.setProperty('top', (comp.props.y || 0) + 'px', 'important');
        wrapper.style.setProperty('left', (comp.props.x || 0) + 'px', 'important');
        wrapper.style.setProperty('width', (comp.props.width || 400) + 'px', 'important');
        wrapper.style.setProperty('height', (comp.props.height || 300) + 'px', 'important');
        wrapper.style.setProperty('pointer-events', 'none', 'important');

        // El frame interno tiene position:fixed - cambiar a absolute
        var frame = wrapper.querySelector('.nu-window');
        if (frame) {
            frame.style.setProperty('position', 'absolute', 'important');
            frame.style.setProperty('top', '0', 'important');
            frame.style.setProperty('left', '0', 'important');
            frame.style.setProperty('width', '100%', 'important');
            frame.style.setProperty('height', '100%', 'important');
            frame.style.setProperty('transform', 'none', 'important');
            frame.style.setProperty('min-width', '0', 'important');
            frame.style.setProperty('min-height', '0', 'important');
            frame.style.setProperty('pointer-events', 'auto', 'important');
        }

        // Deshabilitar drag del header (interfiere con el editor)
        if (instance._frame) {
            var header = instance._frame.querySelector('.nu-window-header');
            if (header) {
                // Reemplazar el header con uno sin drag
                header.style.cursor = 'default';
            }
        }

        // Guardar referencia para updates
        instance._neutrFrame = frame;
    }

    function destroyNovaUIElement(id) {
        var instance = window.NovaUI ? window.NovaUI.getElement(id) : null;
        if (instance) instance.destroy();
    }

    function updateNovaUIProperty(id, key, value) {
        var instance = window.NovaUI ? window.NovaUI.getElement(id) : null;
        if (instance && typeof instance.setProperty === 'function') {
            instance.setProperty(key, value);
        }
    }

    function updateNovaUILayout(id, x, y, width, height) {
        var instance = window.NovaUI ? window.NovaUI.getElement(id) : null;
        if (!instance || !instance._domElement) return;
        var el = instance._domElement;

        if (x !== undefined) el.style.setProperty('left', x + 'px', 'important');
        if (y !== undefined) el.style.setProperty('top', y + 'px', 'important');
        if (width !== undefined) el.style.setProperty('width', width + 'px', 'important');
        if (height !== undefined) el.style.setProperty('height', height + 'px', 'important');

        // Window: actualizar también el frame interno
        if (instance._neutrFrame) {
            // El frame ya usa 100% del wrapper, no necesita actualización
        }
    }

    // ============================================================
    // Historial (undo/redo) en JS
    // ============================================================
    function saveHistory() {
        state.history = state.history.slice(0, state.historyIndex + 1);
        var snapshot = JSON.parse(JSON.stringify(state.components));
        state.history.push({ components: snapshot, counter: state.componentCounter, zIndex: state.zIndexCounter });
        state.historyIndex = state.history.length - 1;
        if (state.history.length > 50) { state.history.shift(); state.historyIndex--; }
        updateHistoryButtons();
    }

    function undo() {
        if (state.historyIndex <= 0) return;
        state.historyIndex--;
        restoreFromHistory();
    }

    function redo() {
        if (state.historyIndex >= state.history.length - 1) return;
        state.historyIndex++;
        restoreFromHistory();
    }

    function restoreFromHistory() {
        var snap = state.history[state.historyIndex];
        if (!snap) return;
        Object.keys(state.components).forEach(function (id) { destroyNovaUIElement(id); });
        state.components = JSON.parse(JSON.stringify(snap.components));
        state.componentCounter = snap.counter;
        state.zIndexCounter = snap.zIndex;
        canvas.querySelectorAll('.ne-canvas-component').forEach(function (el) { el.remove(); });
        Object.keys(state.components).forEach(function (id) {
            createNovaUIElement(state.components[id]);
            UI._createOverlay(state.components[id]);
        });
        UI._updateHint();
        UI.refreshComponentsList();
        updateHistoryButtons();
    }

    function updateHistoryButtons() {
        state.canUndo = state.historyIndex > 0;
        state.canRedo = state.historyIndex < state.history.length - 1;
        var undoBtn = $('#ne-btnUndo'), redoBtn = $('#ne-btnRedo');
        if (undoBtn) undoBtn.classList.toggle('disabled', !state.canUndo);
        if (redoBtn) redoBtn.classList.toggle('disabled', !state.canRedo);
    }

    // ============================================================
    // Bridge Lua (solo guardar/cargar/código)
    // ============================================================
    var Bridge = {
        _ready: false, _queue: [],

        init: function () {
            window.__novaeditor_receive = function (jsonStr) {
                try { Bridge._handle(JSON.parse(jsonStr)); } catch (e) { console.error('[NovaEditor] Parse error:', e); }
            };
            Bridge._waitForMTA();
        },

        _waitForMTA: function (attempts) {
            attempts = attempts || 0;
            if (typeof mta !== 'undefined' && typeof mta.triggerEvent === 'function') {
                Bridge._ready = true;
                Bridge.send('ready');
                return;
            }
            if (attempts >= 50) { Bridge._ready = true; return; }
            setTimeout(function () { Bridge._waitForMTA(attempts + 1); }, 100);
        },

        send: function (type, payload) {
            payload = payload || {};
            var data = { type: type };
            for (var k in payload) data[k] = payload[k];
            if (!Bridge._ready) { Bridge._queue.push(data); return; }
            if (typeof mta !== 'undefined' && typeof mta.triggerEvent === 'function') {
                mta.triggerEvent('onNovaEditorBridge', JSON.stringify(data));
            }
        },

        _handle: function (data) {
            switch (data.type) {
                case 'designCode':
                    codeContent.textContent = data.code || '-- Vacio';
                    break;
                case 'savedDesigns':
                    UI.renderLoadList(data.designs || []);
                    break;
                case 'designSaved':
                    UI.hideModal('save');
                    Notifications.show('Guardado', 'Diseno guardado', 'success');
                    break;
                case 'designLoaded':
                    UI.hideModal('load');
                    if (data.components) {
                        UI.loadFromData(data.components);
                    }
                    Notifications.show('Cargado', 'Diseno cargado', 'success');
                    break;
                case 'notification':
                    if (data.title && data.message) Notifications.show(data.title, data.message, data.notificationType || 'info');
                    break;
            }
        }
    };

    // ============================================================
    // Notificaciones
    // ============================================================
    var Notifications = {
        show: function (title, message, type, duration) {
            type = type || 'info'; duration = duration || 3000;
            var container = $('#ne-notifications-container');
            if (!container) return;
            var icons = { success: '\u2713', error: '\u2715', warning: '\u26A0', info: '\u2139' };
            var el = document.createElement('div');
            el.className = 'ne-notification ' + type;
            el.innerHTML = '<span class="ne-notification-icon">' + (icons[type] || icons.info) + '</span><div class="ne-notification-content"><div class="ne-notification-title">' + escapeHtml(title) + '</div><div class="ne-notification-message">' + escapeHtml(message) + '</div></div>';
            container.appendChild(el);
            setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, duration);
        }
    };

    // ============================================================
    // ConfirmDialog
    // ============================================================
    var ConfirmDialog = {
        callback: null,
        show: function (message, title) {
            return new Promise(function (resolve) {
                ConfirmDialog.callback = resolve;
                $('#ne-confirm-title').textContent = title || 'Confirmar';
                $('#ne-confirm-message').textContent = message;
                $('#ne-confirm-modal').classList.remove('hidden');
            });
        },
        hide: function () { $('#ne-confirm-modal').classList.add('hidden'); },
        confirm: function () { this.hide(); if (this.callback) { var cb = this.callback; this.callback = null; cb(true); } },
        cancel: function () { this.hide(); if (this.callback) { var cb = this.callback; this.callback = null; cb(false); } }
    };

    // ============================================================
    // UI
    // ============================================================
    var UI = {
        addComponent: function (className, props, parentId) {
            var defProps = getDefaultProps(className);
            var finalProps = Object.assign({}, defProps, props || {});
            state.componentCounter++;
            var compId = 'ne_' + state.componentCounter;
            var zIndex = state.zIndexCounter++;
            var comp = { id: compId, class: className, props: finalProps, zIndex: zIndex, children: [], parent: parentId || null };
            if (parentId && state.components[parentId]) state.components[parentId].children.push(compId);
            state.components[compId] = comp;
            createNovaUIElement(comp);
            UI._createOverlay(comp);
            UI._updateHint();
            UI.refreshComponentsList();
            UI.selectComponent(compId);
            saveHistory();
            return comp;
        },

        _createOverlay: function (comp) {
            var el = document.createElement('div');
            el.className = 'ne-canvas-component';
            el.dataset.id = comp.id;
            el.innerHTML = '<span class="ne-comp-label">' + escapeHtml(comp.class) + '</span><div class="ne-comp-resize-handle"></div>';
            UI._applyOverlayLayout(el, comp);
            UI._bindOverlayEvents(el, comp.id);
            canvas.appendChild(el);
        },

        _applyOverlayLayout: function (el, comp) {
            var p = comp.props;
            el.style.left = (p.x || 0) + 'px';
            el.style.top = (p.y || 0) + 'px';
            el.style.width = (p.width || 120) + 'px';
            el.style.height = (p.height || 40) + 'px';
            el.style.zIndex = (comp.zIndex || 1) + 10000;
        },

        _bindOverlayEvents: function (el, id) {
            el.addEventListener('mousedown', function (e) {
                // Si estamos en modo placement, NO interceptar el click
                // Dejar que el canvas reciba el evento para dibujar
                if (state.placementClass) {
                    // No stopPropagation, no preventDefault
                    // El evento llegará al canvas
                    return;
                }
                if (e.button !== 0) return;
                if (e.target.classList.contains('ne-comp-resize-handle')) return;
                e.stopPropagation();
                UI.selectComponent(id);
                var comp = getComponent(id);
                if (!comp) return;
                state.dragging = { id: id, startX: e.clientX, startY: e.clientY, origX: comp.props.x || 0, origY: comp.props.y || 0 };
            });
            el.addEventListener('contextmenu', function (e) {
                if (state.placementClass) return;
                e.preventDefault(); e.stopPropagation();
                state.contextTargetId = id;
                UI.selectComponent(id);
                Menus.showComponentMenu(e.clientX, e.clientY, getComponent(id));
            });
            var handle = el.querySelector('.ne-comp-resize-handle');
            handle.addEventListener('mousedown', function (e) {
                if (state.placementClass) return;
                e.stopPropagation(); e.preventDefault();
                var comp = getComponent(id);
                if (!comp) return;
                state.resizing = { id: id, startX: e.clientX, startY: e.clientY, origW: comp.props.width || 120, origH: comp.props.height || 40 };
                UI.selectComponent(id);
            });
        },

        selectComponent: function (id) {
            state.selectedId = id;
            canvas.querySelectorAll('.ne-canvas-component').forEach(function (el) {
                el.classList.toggle('selected', el.dataset.id === id);
            });
            UI.refreshComponentsList();
            UI._renderPropertiesPanel(id);
        },

        _renderPropertiesPanel: function (id) {
            var comp = getComponent(id);
            if (!comp) { propsPanel.classList.add('hidden'); return; }
            propsPanel.classList.remove('hidden');
            propsBody.innerHTML = '';
            var header = document.createElement('div');
            header.className = 'ne-props-header-info';
            header.innerHTML = '<strong>' + escapeHtml(comp.class) + '</strong><span>' + escapeHtml(comp.id) + '</span>';
            propsBody.appendChild(header);
            UI._addLayoutSection(comp);
            UI._addPropsSection(comp);
        },

        _addLayoutSection: function (comp) {
            var section = document.createElement('div');
            section.className = 'ne-props-category';
            section.innerHTML = '<div class="ne-props-category-title">Layout</div>';
            var fields = [
                { key: 'x', label: 'X' }, { key: 'y', label: 'Y' },
                { key: 'width', label: 'Ancho' }, { key: 'height', label: 'Alto' }
            ];
            fields.forEach(function (f) {
                var val = comp.props[f.key];
                var fieldEl = document.createElement('div');
                fieldEl.className = 'ne-props-field';
                fieldEl.innerHTML = '<label>' + f.label + '</label><input type="number" value="' + (val !== undefined ? val : '') + '" data-key="' + f.key + '" />';
                var input = fieldEl.querySelector('input');
                // Usar 'input' para feedback instantáneo
                input.addEventListener('input', function () {
                    var v = Number(input.value);
                    if (isNaN(v)) return;
                    comp.props[f.key] = v;
                    UI._updateOverlayAndReal(comp.id);
                });
                input.addEventListener('change', function () {
                    saveHistory();
                });
                section.appendChild(fieldEl);
            });
            propsBody.appendChild(section);
        },

        _addPropsSection: function (comp) {
            var section = document.createElement('div');
            section.className = 'ne-props-category';
            var categoryTitle = document.createElement('div');
            categoryTitle.className = 'ne-props-category-title';
            categoryTitle.textContent = 'Propiedades';
            section.appendChild(categoryTitle);
            
            var propsToShow = [];
            var animationOptions = ['none', 'fadeIn', 'slideInUp', 'slideInDown', 'scaleIn', 'zoomIn', 'bounceIn'];
            
            if (comp.class === 'Button') propsToShow = [
                { key: 'text', label: 'Texto' },
                { key: 'variant', label: 'Variante', options: ['default', 'secondary', 'ghost', 'danger', 'success', 'warning', 'outline'] },
                { key: 'size', label: 'Tamano', options: ['sm', 'md', 'lg'] },
                { key: 'disabled', label: 'Deshabilitado', type: 'boolean' }
            ];
            else if (comp.class === 'Label') propsToShow = [
                { key: 'text', label: 'Texto' },
                { key: 'size', label: 'Tamano', options: ['xs', 'sm', 'base', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'] },
                { key: 'color', label: 'Color', options: ['text', 'primary', 'secondary', 'success', 'warning', 'danger', 'info'] },
                { key: 'weight', label: 'Peso', options: ['thin', 'light', 'normal', 'medium', 'semibold', 'bold', 'black'] }
            ];
            else if (comp.class === 'Input') propsToShow = [
                { key: 'placeholder', label: 'Placeholder' },
                { key: 'value', label: 'Valor' },
                { key: 'disabled', label: 'Deshabilitado', type: 'boolean' }
            ];
            else if (comp.class === 'Window') propsToShow = [
                { key: 'title', label: 'Titulo' },
                { key: 'resizable', label: 'Redimensionable', type: 'boolean' },
                { key: 'draggable', label: 'Arrastrable', type: 'boolean' },
                { key: 'closable', label: 'Cerrable', type: 'boolean' },
                { key: 'minimizable', label: 'Minimizable', type: 'boolean' },
                { key: 'maximizable', label: 'Maximizable', type: 'boolean' },
                { key: 'animation', label: 'Animacion', options: animationOptions },
                { key: 'alpha', label: 'Alpha (%)', type: 'range', min: 0, max: 100, step: 5 }
            ];
            else if (comp.class === 'Card') propsToShow = [
                { key: 'title', label: 'Titulo' },
                { key: 'content', label: 'Contenido', type: 'textarea' }
            ];
            else if (comp.class === 'Checkbox') propsToShow = [
                { key: 'label', label: 'Texto' },
                { key: 'checked', label: 'Activado', type: 'boolean' }
            ];
            else if (comp.class === 'Switch') propsToShow = [
                { key: 'label', label: 'Texto' },
                { key: 'checked', label: 'Activado', type: 'boolean' }
            ];
            else if (comp.class === 'Slider') propsToShow = [
                { key: 'value', label: 'Valor' },
                { key: 'min', label: 'Minimo' },
                { key: 'max', label: 'Maximo' }
            ];
            else if (comp.class === 'Progress') propsToShow = [
                { key: 'value', label: 'Valor' },
                { key: 'max', label: 'Maximo' },
                { key: 'variant', label: 'Color', options: ['primary', 'secondary', 'success', 'warning', 'danger'] }
            ];
            else if (comp.class === 'Dropdown') propsToShow = [
                { key: 'label', label: 'Etiqueta' },
                { key: 'placeholder', label: 'Placeholder' }
            ];
            else if (comp.class === 'Panel') propsToShow = [
                { key: 'alpha', label: 'Alpha (%)', type: 'range', min: 0, max: 100, step: 5 },
                { key: 'animation', label: 'Animacion', options: animationOptions }
            ];
            else if (comp.class === 'Separator') propsToShow = [
                { key: 'variant', label: 'Estilo', options: ['default', 'dashed', 'dotted'] }
            ];
            
            var self = this;
            propsToShow.forEach(function (p) {
                var val = comp.props[p.key];
                var fieldEl = document.createElement('div');
                fieldEl.className = 'ne-props-field';
                
                var labelEl = document.createElement('label');
                labelEl.textContent = p.label;
                fieldEl.appendChild(labelEl);
                
                var input;
                
                if (p.type === 'boolean') {
                    input = document.createElement('input');
                    input.type = 'checkbox';
                    input.checked = !!val;
                } else if (p.type === 'range') {
                    var rangeWrapper = document.createElement('div');
                    rangeWrapper.style.cssText = 'display: flex; align-items: center; gap: 8px;';
                    
                    input = document.createElement('input');
                    input.type = 'range';
                    input.min = p.min || 0;
                    input.max = p.max || 100;
                    input.step = p.step || 1;
                    input.value = val !== undefined ? val : 50;
                    
                    var valueDisplay = document.createElement('span');
                    valueDisplay.style.cssText = 'font-size: 11px; color: #6a6a8a; min-width: 32px;';
                    valueDisplay.textContent = input.value + '%';
                    
                    input.addEventListener('input', function() {
                        valueDisplay.textContent = input.value + '%';
                    });
                    
                    rangeWrapper.appendChild(input);
                    rangeWrapper.appendChild(valueDisplay);
                    fieldEl.appendChild(rangeWrapper);
                } else if (p.options) {
                    input = document.createElement('select');
                    p.options.forEach(function(opt) {
                        var optEl = document.createElement('option');
                        optEl.value = opt;
                        optEl.textContent = opt;
                        if (val === opt) optEl.selected = true;
                        input.appendChild(optEl);
                    });
                } else if (p.type === 'textarea') {
                    input = document.createElement('textarea');
                    input.value = val || '';
                    input.rows = 3;
                } else {
                    input = document.createElement('input');
                    input.type = 'text';
                    input.value = val !== undefined ? val : '';
                }
                
                input.dataset.key = p.key;
                
                if (p.type !== 'range') {
                    fieldEl.appendChild(input);
                }
                
                if (input) {
                    var eventName = (input.type === 'checkbox' || input.tagName === 'SELECT') ? 'change' : 'input';
                    input.addEventListener(eventName, (function(key, inputEl) {
                        return function() {
                            var v = inputEl.type === 'checkbox' ? inputEl.checked : inputEl.value;
                            if (inputEl.type === 'number' || inputEl.type === 'range') v = Number(v);
                            comp.props[key] = v;
                            updateNovaUIProperty(comp.id, key, v);
                        };
                    })(p.key, input));
                    
                    input.addEventListener('change', function() {
                        saveHistory();
                    });
                }
                
                section.appendChild(fieldEl);
            });
            propsBody.appendChild(section);
        },

        _updateOverlayAndReal: function (id) {
            var comp = getComponent(id);
            if (!comp) return;
            var el = canvas.querySelector('[data-id="' + id + '"]');
            if (el) UI._applyOverlayLayout(el, comp);
            updateNovaUILayout(id, comp.props.x, comp.props.y, comp.props.width, comp.props.height);
        },

        removeComponent: function (id) {
            var comp = state.components[id];
            if (!comp) return;
            (comp.children || []).forEach(function (cid) { UI.removeComponent(cid); });
            destroyNovaUIElement(id);
            delete state.components[id];
            var el = canvas.querySelector('[data-id="' + id + '"]');
            if (el) el.remove();
            if (state.selectedId === id) { state.selectedId = null; propsPanel.classList.add('hidden'); }
            UI._updateHint();
            UI.refreshComponentsList();
            saveHistory();
        },

        duplicateComponent: function (id) {
            var comp = getComponent(id);
            if (!comp) return;
            var newProps = Object.assign({}, comp.props, { x: (comp.props.x || 0) + 20, y: (comp.props.y || 0) + 20 });
            UI.addComponent(comp.class, newProps, comp.parent);
        },

        bringToFront: function (id) {
            var comp = getComponent(id);
            if (!comp) return;
            comp.zIndex = state.zIndexCounter++;
            UI._updateOverlayAndReal(id);
            saveHistory();
        },

        sendToBack: function (id) {
            var comp = getComponent(id);
            if (!comp) return;
            var minZ = 1;
            Object.keys(state.components).forEach(function (k) { if (state.components[k].zIndex < minZ) minZ = state.components[k].zIndex; });
            comp.zIndex = minZ - 1;
            UI._updateOverlayAndReal(id);
            saveHistory();
        },

        clearDesign: function () {
            Object.keys(state.components).forEach(function (id) { destroyNovaUIElement(id); });
            state.components = {};
            state.componentCounter = 0;
            state.zIndexCounter = 1;
            canvas.querySelectorAll('.ne-canvas-component').forEach(function (el) { el.remove(); });
            state.selectedId = null;
            propsPanel.classList.add('hidden');
            UI._updateHint();
            UI.refreshComponentsList();
            saveHistory();
        },

        _updateHint: function () {
            var count = Object.keys(state.components).length;
            if (canvasHint) canvasHint.style.display = count === 0 ? 'block' : 'none';
        },

        _buildSubmenu: function (container, parentId) {
            if (!container) return;
            container.innerHTML = '';
            var currentCat = '';
            state.componentList.forEach(function (ci) {
                if (ci.category !== currentCat) {
                    currentCat = ci.category;
                    var cat = document.createElement('div');
                    cat.className = 'ne-submenu-category';
                    cat.textContent = currentCat;
                    container.appendChild(cat);
                }
                var item = document.createElement('div');
                item.className = 'ne-submenu-item';
                item.textContent = (ci.icon ? ci.icon + ' ' : '') + ci.name;
                item.addEventListener('click', function (e) {
                    e.stopPropagation();
                    Placement.start(ci.name, parentId || null);
                    hideMenus();
                });
                container.appendChild(item);
            });
        },

        buildComponentSubmenu: function () {
            UI._buildSubmenu(componentSubmenu, null);
            UI._buildSubmenu($('#ne-child-component-submenu'), null);
        },

        refreshComponentsList: function () {
            if (!componentsListEl) return;
            var ids = Object.keys(state.components).sort(function (a, b) {
                return (state.components[a].zIndex || 0) - (state.components[b].zIndex || 0);
            });
            if (compCountEl) compCountEl.textContent = String(ids.length);
            if (!ids.length) { componentsListEl.innerHTML = '<div class="ne-list-empty">Sin componentes</div>'; return; }
            componentsListEl.innerHTML = '';
            ids.forEach(function (id) {
                var comp = state.components[id];
                var item = document.createElement('div');
                item.className = 'ne-list-item' + (state.selectedId === id ? ' selected' : '');
                item.innerHTML = '<div class="ne-list-item-name">' + escapeHtml(comp.class) + '</div><div class="ne-list-item-id">' + escapeHtml(id) + '</div>';
                item.addEventListener('click', function () { UI.selectComponent(id); });
                item.addEventListener('contextmenu', function (e) {
                    e.preventDefault(); e.stopPropagation();
                    state.contextTargetId = id;
                    UI.selectComponent(id);
                    Menus.showComponentMenu(e.clientX, e.clientY, comp);
                });
                componentsListEl.appendChild(item);
            });
        },

        renderLoadList: function (designs) {
            var list = $('#ne-load-list');
            if (!list) return;
            list.innerHTML = '';
            if (!designs || !designs.length) { list.innerHTML = '<div class="ne-list-empty">Sin dise\u00f1os guardados</div>'; return; }
            designs.forEach(function (d) {
                var item = document.createElement('div');
                item.className = 'ne-load-item';
                item.innerHTML = '<strong>' + escapeHtml(d.name) + '</strong><span>' + escapeHtml(d.date || '') + '</span>';
                item.addEventListener('click', function () { Bridge.send('loadDesign', { name: d.name }); });
                list.appendChild(item);
            });
        },

        loadFromData: function (components) {
            UI.clearDesign();
            components.forEach(function (cd) {
                state.componentCounter++;
                var comp = { id: cd.id, class: cd.class, props: cd.props, zIndex: cd.zIndex || 1, children: cd.children || [], parent: cd.parent };
                state.components[comp.id] = comp;
                createNovaUIElement(comp);
                UI._createOverlay(comp);
            });
            UI._updateHint();
            UI.refreshComponentsList();
            saveHistory();
        },

        hideModal: function (type) { var m = $('#ne-' + type + '-modal'); if (m) m.classList.add('hidden'); },

        getComponentsArray: function () {
            var list = [];
            Object.keys(state.components).forEach(function (id) {
                var c = state.components[id];
                list.push({ id: c.id, class: c.class, props: c.props, zIndex: c.zIndex, children: c.children, parent: c.parent });
            });
            list.sort(function (a, b) { return (a.zIndex || 0) - (b.zIndex || 0); });
            return list;
        }
    };

    // ============================================================
    // Menus
    // ============================================================
    var Menus = {
        showComponentMenu: function (x, y, comp) {
            if (!comp) return;
            var nameEl = $('#ne-comp-menu-name');
            if (nameEl) nameEl.textContent = comp.class + ' (' + comp.id + ')';
            componentMenu.style.left = x + 'px';
            componentMenu.style.top = y + 'px';
            componentMenu.classList.remove('hidden');
        },

        handleAction: function (action) {
            var id = state.contextTargetId || state.selectedId;
            hideMenus();
            switch (action) {
                case 'bringFront': if (id) UI.bringToFront(id); break;
                case 'sendBack': if (id) UI.sendToBack(id); break;
                case 'duplicate': if (id) UI.duplicateComponent(id); break;
                case 'delete': if (id) ConfirmDialog.show('\u00bfEliminar componente?').then(function (ok) { if (ok) UI.removeComponent(id); }); break;
                case 'editProps': if (id) UI.selectComponent(id); break;
                case 'undo': undo(); break;
                case 'redo': redo(); break;
                case 'clear': ConfirmDialog.show('\u00bfLimpiar todo?').then(function (ok) { if (ok) UI.clearDesign(); }); break;
                case 'save': $('#ne-save-modal').classList.remove('hidden'); break;
                case 'load': Bridge.send('getSavedDesigns'); $('#ne-load-modal').classList.remove('hidden'); break;
                case 'toggleCode':
                    codePanel.classList.toggle('hidden');
                    if (!codePanel.classList.contains('hidden')) Bridge.send('getDesignCode', { components: UI.getComponentsArray() });
                    break;
                case 'close': NovaEditor.close(); break;
            }
        }
    };

    // ============================================================
    // Placement (crear componente con preview drag-to-draw)
    // ============================================================
    var Placement = {
        start: function (className, parentId) {
            state.placementClass = className;
            state.parentId = parentId || null;
            canvas.classList.add('ne-placement-mode');
            placementBadge.classList.remove('hidden');
            placementBadge.textContent = 'Click y arrastra para crear: ' + className;
        },

        cancel: function () {
            state.placementClass = null;
            state.parentId = null;
            canvas.classList.remove('ne-placement-mode');
            placementBadge.classList.add('hidden');
            if (state.creating && state.creating.ghostEl) state.creating.ghostEl.remove();
            state.creating = null;
        },

        beginDraw: function (x, y) {
            if (!state.placementClass) return;
            var ghost = document.createElement('div');
            ghost.className = 'ne-ghost-preview';
            ghost.style.left = x + 'px';
            ghost.style.top = y + 'px';
            ghost.style.width = '0px';
            ghost.style.height = '0px';
            canvas.appendChild(ghost);
            state.creating = { class: state.placementClass, startX: x, startY: y, ghostEl: ghost };
        },

        updateDraw: function (x, y) {
            if (!state.creating) return;
            var c = state.creating;
            var left = Math.min(c.startX, x);
            var top = Math.min(c.startY, y);
            var w = Math.abs(x - c.startX);
            var h = Math.abs(y - c.startY);
            c.ghostEl.style.left = left + 'px';
            c.ghostEl.style.top = top + 'px';
            c.ghostEl.style.width = w + 'px';
            c.ghostEl.style.height = h + 'px';
            sizePreview.textContent = Math.round(w) + ' x ' + Math.round(h);
            sizePreview.classList.remove('hidden');
        },

        endDraw: function (x, y) {
            if (!state.creating) return;
            var c = state.creating;
            var left = Math.min(c.startX, x);
            var top = Math.min(c.startY, y);
            var w = Math.abs(x - c.startX);
            var h = Math.abs(y - c.startY);
            if (w < 20) w = getDefaultProps(c.class).width || 120;
            if (h < 20) h = getDefaultProps(c.class).height || 40;
            c.ghostEl.remove();
            state.creating = null;
            sizePreview.classList.add('hidden');
            UI.addComponent(c.class, { x: left, y: top, width: w, height: h }, state.parentId);
            Placement.cancel();
        }
    };

    // ============================================================
    // Event binding - optimizado con requestAnimationFrame
    // ============================================================
    function processMove(e) {
        if (state.rafId) return;
        state.rafId = requestAnimationFrame(function () {
            state.rafId = null;
            var ev = state.pendingMove;
            if (!ev) return;
            var rect = getCanvasRect();
            var mx = ev.clientX - rect.left;
            var my = ev.clientY - rect.top;

            if (state.creating) {
                Placement.updateDraw(mx, my);
                return;
            }

            if (state.dragging) {
                var d = state.dragging;
                var newX = Math.max(0, d.origX + (ev.clientX - d.startX));
                var newY = Math.max(0, d.origY + (ev.clientY - d.startY));
                var comp = getComponent(d.id);
                var el = canvas.querySelector('[data-id="' + d.id + '"]');
                if (el && comp) {
                    el.style.left = newX + 'px';
                    el.style.top = newY + 'px';
                    comp.props.x = newX;
                    comp.props.y = newY;
                    updateNovaUILayout(d.id, newX, newY);
                }
                sizePreview.textContent = 'X:' + Math.round(newX) + ' Y:' + Math.round(newY);
                sizePreview.classList.remove('hidden');
            }

            if (state.resizing) {
                var r = state.resizing;
                var newW = Math.max(20, r.origW + (ev.clientX - r.startX));
                var newH = Math.max(20, r.origH + (ev.clientY - r.startY));
                var comp2 = getComponent(r.id);
                var el2 = canvas.querySelector('[data-id="' + r.id + '"]');
                if (el2 && comp2) {
                    el2.style.width = newW + 'px';
                    el2.style.height = newH + 'px';
                    comp2.props.width = newW;
                    comp2.props.height = newH;
                    updateNovaUILayout(r.id, undefined, undefined, newW, newH);
                }
                sizePreview.textContent = Math.round(newW) + ' x ' + Math.round(newH);
                sizePreview.classList.add('hidden');
                sizePreview.classList.remove('hidden');
            }
        });
    }

    function bindUI() {
        $('#ne-btnUndo').addEventListener('click', function () { Menus.handleAction('undo'); });
        $('#ne-btnRedo').addEventListener('click', function () { Menus.handleAction('redo'); });
        $('#ne-btnCode').addEventListener('click', function () { Menus.handleAction('toggleCode'); });
        $('#ne-btnSave').addEventListener('click', function () { Menus.handleAction('save'); });
        $('#ne-btnLoad').addEventListener('click', function () { Menus.handleAction('load'); });
        $('#ne-btnClear').addEventListener('click', function () { Menus.handleAction('clear'); });
        $('#ne-btnClose').addEventListener('click', function () { NovaEditor.close(); });

        compBtn = $('#ne-btnComponents');
        compPanel = $('#ne-components-list-panel');
        if (compBtn && compPanel) {
            compBtn.addEventListener('mouseenter', showCompPanel);
            compBtn.addEventListener('mouseleave', function () {
                setTimeout(function () { if (!compPanel.matches(':hover')) hideCompPanel(); }, 120);
            });
            compPanel.addEventListener('mouseenter', showCompPanel);
            compPanel.addEventListener('mouseleave', hideCompPanel);
        }

        document.addEventListener('click', function (e) {
            var item = e.target.closest('[data-action]');
            if (!item) return;
            var mapped = ACTION_MAP[item.dataset.action];
            if (mapped) { e.preventDefault(); e.stopPropagation(); Menus.handleAction(mapped); }
        });

        document.querySelectorAll('.ne-menu-submenu').forEach(function (sub) {
            sub.addEventListener('mouseenter', function () {
                document.querySelectorAll('.ne-menu-submenu.open').forEach(function (el) { if (el !== sub) el.classList.remove('open'); });
                sub.classList.add('open');
            });
        });

        // Canvas: mousedown inicia dibujo o seleccion
        // Usar mousedown en el canvas (no en document) para detectar clicks en el canvas
        // incluyendo clicks que pasan a través de los overlays (cuando placementClass está activo)
        canvas.addEventListener('mousedown', function (e) {
            // Si estamos en modo placement, iniciar dibujo sin importar dónde se hizo click
            if (state.placementClass) {
                var rect = getCanvasRect();
                Placement.beginDraw(e.clientX - rect.left, e.clientY - rect.top);
                e.preventDefault();
                return;
            }
            // Click en canvas vacío: deseleccionar
            if (e.target === canvas || e.target === canvasHint) {
                state.selectedId = null;
                canvas.querySelectorAll('.ne-canvas-component').forEach(function (el) { el.classList.remove('selected'); });
                propsPanel.classList.add('hidden');
                hideMenus();
            }
        });

        canvas.addEventListener('contextmenu', function (e) {
            if (e.target === canvas || e.target === canvasHint) {
                e.preventDefault();
                if (state.placementClass) { Placement.cancel(); return; }
                hideMenus();
                contextMenu.style.left = e.clientX + 'px';
                contextMenu.style.top = e.clientY + 'px';
                contextMenu.classList.remove('hidden');
            }
        });

        // Global mousemove con requestAnimationFrame para performance
        document.addEventListener('mousemove', function (e) {
            state.pendingMove = e;
            processMove(e);
        });

        document.addEventListener('mouseup', function (e) {
            if (state.creating) {
                var rect = getCanvasRect();
                Placement.endDraw(e.clientX - rect.left, e.clientY - rect.top);
                return;
            }
            if (state.dragging) {
                saveHistory();
                state.dragging = null;
            }
            if (state.resizing) {
                saveHistory();
                state.resizing = null;
            }
            sizePreview.classList.add('hidden');
        });

        // Modals
        $('#ne-save-confirm').addEventListener('click', function () {
            var name = ($('#ne-save-name').value || '').trim();
            if (name) Bridge.send('saveDesign', { name: name, components: UI.getComponentsArray() });
        });
        $('#ne-save-cancel').addEventListener('click', function () { UI.hideModal('save'); });
        $('#ne-save-close').addEventListener('click', function () { UI.hideModal('save'); });
        $('#ne-load-close').addEventListener('click', function () { UI.hideModal('load'); });
        $('#ne-load-cancel').addEventListener('click', function () { UI.hideModal('load'); });
        $('#ne-code-copy').addEventListener('click', function () {
            if (codeContent.textContent) { setClipboard(codeContent.textContent); Notifications.show('Copiado', 'Codigo copiado', 'success'); }
        });
        $('#ne-code-close').addEventListener('click', function () { codePanel.classList.add('hidden'); });
        $('#ne-props-close').addEventListener('click', function () { propsPanel.classList.add('hidden'); });
        $('#ne-confirm-ok').addEventListener('click', function () { ConfirmDialog.confirm(); });
        $('#ne-confirm-cancel').addEventListener('click', function () { ConfirmDialog.cancel(); });
        $('#ne-confirm-close').addEventListener('click', function () { ConfirmDialog.cancel(); });

        // Keyboard
        document.addEventListener('keydown', function (e) {
            if (!NovaEditor.isOpen()) return;
            if (e.key === 'Escape') {
                if (state.placementClass) Placement.cancel();
                hideMenus();
                codePanel.classList.add('hidden');
                propsPanel.classList.add('hidden');
            }
            if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedId && !e.target.closest('input, textarea, select')) {
                e.preventDefault();
                UI.removeComponent(state.selectedId);
            }
            if (e.ctrlKey && e.key === 'z') { e.preventDefault(); undo(); }
            if (e.ctrlKey && e.key === 'y') { e.preventDefault(); redo(); }
            if (e.ctrlKey && e.key === 's') { e.preventDefault(); $('#ne-save-modal').classList.remove('hidden'); }
        });
    }

    // ============================================================
    // API publica
    // ============================================================
    var NovaEditor = {
        _isOpen: false,

        init: function () {
            editorEl = $('#ne-editor');
            canvas = $('#ne-canvas');
            canvasHint = $('#ne-canvas-hint');
            contextMenu = $('#ne-context-menu');
            componentMenu = $('#ne-component-menu');
            propsPanel = $('#ne-properties-panel');
            propsBody = $('#ne-props-body');
            codePanel = $('#ne-code-panel');
            codeContent = $('#ne-code-content');
            sizePreview = $('#ne-size-preview');
            placementBadge = $('#ne-placement-badge');
            componentSubmenu = $('#ne-component-submenu');
            componentsListEl = $('#ne-components-list');
            compCountEl = $('#ne-comp-count');
            compPanel = $('#ne-components-list-panel');
            compBtn = $('#ne-btnComponents');
            novauiRoot = document.getElementById('novaui-root');

            bindUI();
            UI.buildComponentSubmenu();
            Bridge.init();
            saveHistory();
        },

        open: function () {
            editorEl.style.display = 'block';
            NovaEditor._isOpen = true;
        },

        close: function () {
            editorEl.style.display = 'none';
            NovaEditor._isOpen = false;
            hideMenus();
            hideCompPanel();
            propsPanel.classList.add('hidden');
            codePanel.classList.add('hidden');
            Placement.cancel();
        },

        isOpen: function () { return NovaEditor._isOpen; }
    };

    window.NovaEditor = NovaEditor;

    document.addEventListener('DOMContentLoaded', function () { NovaEditor.init(); });
})();