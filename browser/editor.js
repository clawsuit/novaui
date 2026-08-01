- no se si por el/**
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
        { name: 'Label', icon: 'A', category: 'Texto', defaultProps: { text: 'Texto', fontSize: 14, width: 100, height: 24 } },
        { name: 'Input', icon: 'I', category: 'Interaccion', defaultProps: { placeholder: 'Escribe...', width: 200, height: 38 } },
        { name: 'Checkbox', icon: 'V', category: 'Interaccion', defaultProps: { label: 'Opcion', width: 120, height: 28 } },
        { name: 'Switch', icon: 'S', category: 'Interaccion', defaultProps: { label: 'Switch', width: 120, height: 28 } },
        { name: 'Slider', icon: '~', category: 'Interaccion', defaultProps: { value: 50, min: 0, max: 100, width: 200, height: 40 } },
        { name: 'Dropdown', icon: 'D', category: 'Interaccion', canBeParent: false, defaultProps: { label: 'Selecciona', placeholder: 'Elige...', width: 180, height: 38 } },
        { name: 'Progress', icon: '%', category: 'Indicadores', defaultProps: { value: 50, width: 200, height: 20 } },
        { name: 'Separator', icon: '-', category: 'Decoracion', defaultProps: { width: 200, height: 2 } },
        { name: 'Tabs', icon: 'T', category: 'Contenedores', canBeParent: true, defaultProps: { width: 300, height: 200 } },
        { name: 'Table', icon: '#', category: 'Datos', canBeParent: false, defaultProps: { width: 400, height: 200 } },
        { name: 'ScrollView', icon: '^', category: 'Contenedores', canBeParent: true, defaultProps: { width: 200, height: 150 } },
        { name: 'Tooltip', icon: '?', category: 'Interaccion', defaultProps: { text: 'Tooltip', width: 100, height: 30 } },
        { name: 'Notification', icon: '!', category: 'Interaccion', defaultProps: { title: 'Notificacion', message: 'Mensaje', width: 300, height: 80 } },
        { name: 'Modal', icon: 'M', category: 'Contenedores', canBeParent: false, defaultProps: { title: 'Modal', content: 'Contenido', width: 400, height: 250 } }
    ];
    
    // Paleta de colores
    var COLOR_PALETTE = [
        '#FFFFFF', '#F8F9FA', '#E9ECEF', '#DEE2E6', '#CED4DA', '#ADB5BD', '#6C757D', '#495057', '#343A40', '#212529',
        '#FF0000', '#FF4444', '#FF6666', '#FF8888', '#CC0000', '#CC3333', '#AA0000', '#880000', '#660000', '#330000',
        '#FF8800', '#FFAA00', '#FFCC00', '#FFDD00', '#EEAA00', '#CC8800', '#996600', '#664400', '#332200', '#000000',
        '#00FF00', '#00CC00', '#00AA00', '#008800', '#006600', '#44FF44', '#66FF66', '#88FF88', '#AAFFAA', '#00FF88',
        '#00FFFF', '#00DDDD', '#00BBBB', '#009999', '#007777', '#44FFFF', '#66FFFF', '#88FFFF', '#AAFFFF', '#0088FF',
        '#0000FF', '#4444FF', '#6666FF', '#8888FF', '#AAAAFF', '#0000CC', '#0000AA', '#000088', '#000066', '#000044',
        '#FF00FF', '#FF44FF', '#FF66FF', '#FF88FF', '#CC00CC', '#AA00AA', '#880088', '#660066', '#440044', '#220022',
        '#FF00AA', '#FF0088', '#DD00AA', '#BB00CC', '#9900DD', '#8800AA', '#7700BB', '#6600CC', '#5500DD', '#4400EE'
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
        document.querySelectorAll('.ne-context-menu, .ne-component-menu').forEach(function(menu) {
            menu.classList.remove('menu-hover-active');
        });
    }

    function showCompPanel() { if (compPanel) compPanel.style.display = 'flex'; }
    function hideCompPanel() { if (compPanel) compPanel.style.display = 'none'; }

    function getComponent(id) { return state.components[id] || null; }
    
    // Ajustar posicion del menu para que no se salga de la pantalla
    function adjustMenuPosition(menu, flipHorizontal) {
        if (!menu) return;
        var rect = menu.getBoundingClientRect();
        var viewW = window.innerWidth;
        var viewH = window.innerHeight;
        
        // Ajustar horizontalmente
        if (rect.right > viewW) {
            if (flipHorizontal) {
                // Para submenus: mover a la izquierda del trigger (ne-submenu-trigger)
                var trigger = menu.parentElement ? menu.parentElement.querySelector('.ne-submenu-trigger') : null;
                if (trigger) {
                    var triggerRect = trigger.getBoundingClientRect();
                    menu.style.left = (triggerRect.left - rect.width - 2) + 'px';
                } else {
                    menu.style.left = (viewW - rect.width - 10) + 'px';
                }
            } else {
                menu.style.left = (viewW - rect.width - 10) + 'px';
            }
        }
        // Ajustar verticalmente (subir si se sale por abajo)
        if (rect.bottom > viewH) {
            menu.style.top = (parseFloat(menu.style.top) - (rect.bottom - viewH) - 10) + 'px';
        }
        // No permitir que se salga por arriba
        if (rect.top < 0) {
            menu.style.top = '10px';
        }
        // No permitir que se salga por izquierda
        if (rect.left < 0) {
            if (flipHorizontal) {
                // Para submenus: mover a la derecha del trigger
                var trigger = menu.parentElement ? menu.parentElement.querySelector('.ne-submenu-trigger') : null;
                if (trigger) {
                    var triggerRect = trigger.getBoundingClientRect();
                    menu.style.left = (triggerRect.right + 2) + 'px';
                } else {
                    menu.style.left = '10px';
                }
            } else {
                menu.style.left = '10px';
            }
        }
    }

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
            console.log('[NovaEditor] addComponent:', className, compId, 'Total componentes:', Object.keys(state.components).length);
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
            // NO abrir automaticamente el panel de propiedades
            // Se abre solo con click derecho > Editar propiedades
        },

        openPropertiesPanel: function (id) {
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
            
            var animationOptions = ['none', 'fadeIn', 'slideInUp', 'slideInDown', 'scaleIn', 'zoomIn', 'bounceIn'];
            var buttonVariants = ['default', 'secondary', 'ghost', 'danger', 'success', 'warning', 'outline'];
            
            // ===== COMPONENTES BASICOS =====
            if (comp.class === 'Button') {
                UI._addTextField(section, comp, 'text', 'Texto');
                UI._addSelectField(section, comp, 'variant', 'Variante', buttonVariants);
                UI._addSelectField(section, comp, 'size', 'Tamano', ['sm', 'md', 'lg']);
                UI._addColorField(section, comp, 'bgColor', 'Color Fondo');
                UI._addColorField(section, comp, 'textColor', 'Color Texto');
                UI._addFontSizeField(section, comp, 'fontSize', 'Tamano Fuente');
                UI._addBooleanField(section, comp, 'disabled', 'Deshabilitado');
            }
            else if (comp.class === 'Label') {
                UI._addTextField(section, comp, 'text', 'Texto');
                UI._addFontSizeField(section, comp, 'fontSize', 'Tamano Fuente');
                UI._addSelectField(section, comp, 'weight', 'Grosor', ['thin', 'light', 'normal', 'medium', 'semibold', 'bold', 'black']);
                UI._addColorField(section, comp, 'color', 'Color');
                UI._addSelectField(section, comp, 'align', 'Alineacion', ['left', 'center', 'right']);
            }
            else if (comp.class === 'Input') {
                UI._addTextField(section, comp, 'placeholder', 'Placeholder');
                UI._addTextField(section, comp, 'value', 'Valor');
                UI._addColorField(section, comp, 'borderColor', 'Color Borde');
                UI._addFontSizeField(section, comp, 'fontSize', 'Tamano Fuente');
                UI._addBooleanField(section, comp, 'disabled', 'Deshabilitado');
            }
            else if (comp.class === 'Checkbox') {
                UI._addTextField(section, comp, 'label', 'Texto');
                UI._addColorField(section, comp, 'color', 'Color');
                UI._addFontSizeField(section, comp, 'fontSize', 'Tamano Fuente');
                UI._addBooleanField(section, comp, 'checked', 'Activado');
            }
            else if (comp.class === 'Switch') {
                UI._addTextField(section, comp, 'label', 'Texto');
                UI._addColorField(section, comp, 'color', 'Color');
                UI._addFontSizeField(section, comp, 'fontSize', 'Tamano Fuente');
                UI._addBooleanField(section, comp, 'checked', 'Activado');
            }
            else if (comp.class === 'Slider') {
                UI._addRangeField(section, comp, 'value', 'Valor', 0, 100, 1);
                UI._addNumberField(section, comp, 'min', 'Minimo');
                UI._addNumberField(section, comp, 'max', 'Maximo');
                UI._addColorField(section, comp, 'color', 'Color');
            }
            // ===== CONTENEDORES =====
            else if (comp.class === 'Window') {
                UI._addTextField(section, comp, 'title', 'Titulo');
                UI._addColorField(section, comp, 'bgColor', 'Color Fondo');
                UI._addColorField(section, comp, 'titleColor', 'Color Titulo');
                UI._addRangeField(section, comp, 'alpha', 'Alpha (%)', 0, 100, 5);
                UI._addSelectField(section, comp, 'animation', 'Animacion', animationOptions);
                UI._addBooleanField(section, comp, 'draggable', 'Arrastrable');
                UI._addBooleanField(section, comp, 'resizable', 'Redimensionable');
                UI._addBooleanField(section, comp, 'closable', 'Cerrable');
                UI._addBooleanField(section, comp, 'minimizable', 'Minimizable');
                UI._addBooleanField(section, comp, 'maximizable', 'Maximizable');
            }
            else if (comp.class === 'Panel') {
                UI._addColorField(section, comp, 'bgColor', 'Color Fondo');
                UI._addRangeField(section, comp, 'alpha', 'Alpha (%)', 0, 100, 5);
                UI._addSelectField(section, comp, 'animation', 'Animacion', animationOptions);
                UI._addNumberField(section, comp, 'padding', 'Padding (px)');
            }
            else if (comp.class === 'Card') {
                UI._addTextField(section, comp, 'title', 'Titulo');
                UI._addTextField(section, comp, 'subtitle', 'Subtitulo');
                UI._addTextareaField(section, comp, 'content', 'Contenido');
                UI._addColorField(section, comp, 'bgColor', 'Color Fondo');
                UI._addRangeField(section, comp, 'alpha', 'Alpha (%)', 0, 100, 5);
            }
            else if (comp.class === 'Tabs') {
                UI._addTabsEditor(section, comp);
            }
            else if (comp.class === 'ScrollView') {
                UI._addColorField(section, comp, 'bgColor', 'Color Fondo');
                UI._addRangeField(section, comp, 'alpha', 'Alpha (%)', 0, 100, 5);
            }
            // ===== DATOS =====
            else if (comp.class === 'Table') {
                UI._addTableEditor(section, comp);
            }
            // ===== INDICADORES =====
            else if (comp.class === 'Progress') {
                UI._addRangeField(section, comp, 'value', 'Valor', 0, 100, 1);
                UI._addNumberField(section, comp, 'max', 'Maximo');
                UI._addColorField(section, comp, 'color', 'Color');
                UI._addBooleanField(section, comp, 'showValue', 'Mostrar Valor');
            }
            else if (comp.class === 'Separator') {
                UI._addSelectField(section, comp, 'variant', 'Estilo', ['default', 'dashed', 'dotted']);
                UI._addColorField(section, comp, 'color', 'Color');
                UI._addNumberField(section, comp, 'height', 'Grosor (px)');
            }
            // ===== INTERACCION =====
            else if (comp.class === 'Dropdown') {
                UI._addTextField(section, comp, 'label', 'Etiqueta');
                UI._addTextField(section, comp, 'placeholder', 'Placeholder');
                UI._addDropdownItemsEditor(section, comp);
            }
            else if (comp.class === 'Tooltip') {
                UI._addTextField(section, comp, 'text', 'Texto');
                UI._addSelectField(section, comp, 'position', 'Posicion', ['top', 'bottom', 'left', 'right']);
            }
            else if (comp.class === 'Notification') {
                UI._addTextField(section, comp, 'title', 'Titulo');
                UI._addTextField(section, comp, 'message', 'Mensaje');
                UI._addSelectField(section, comp, 'variant', 'Tipo', ['info', 'success', 'warning', 'danger']);
            }
            else if (comp.class === 'Modal') {
                UI._addTextField(section, comp, 'title', 'Titulo');
                UI._addTextareaField(section, comp, 'content', 'Contenido');
                UI._addBooleanField(section, comp, 'closable', 'Cerrable');
            }
            
            propsBody.appendChild(section);
        },

        // ===== HELPERS PARA CREAR CAMPOS =====
        _addTextField: function(section, comp, key, label) {
            var val = comp.props[key] || '';
            var fieldEl = document.createElement('div');
            fieldEl.className = 'ne-props-field';
            
            var labelEl = document.createElement('label');
            labelEl.textContent = label;
            fieldEl.appendChild(labelEl);
            
            var input = document.createElement('input');
            input.type = 'text';
            input.value = val;
            input.dataset.key = key;
            fieldEl.appendChild(input);
            
            input.addEventListener('input', function() {
                comp.props[key] = input.value;
                updateNovaUIProperty(comp.id, key, input.value);
            });
            input.addEventListener('change', function() { saveHistory(); });
        },

        _addNumberField: function(section, comp, key, label) {
            var val = comp.props[key];
            var fieldEl = document.createElement('div');
            fieldEl.className = 'ne-props-field';
            
            var labelEl = document.createElement('label');
            labelEl.textContent = label;
            fieldEl.appendChild(labelEl);
            
            var input = document.createElement('input');
            input.type = 'number';
            input.value = val !== undefined ? val : '';
            input.dataset.key = key;
            fieldEl.appendChild(input);
            
            input.addEventListener('input', function() {
                var v = parseFloat(input.value);
                comp.props[key] = isNaN(v) ? 0 : v;
                updateNovaUIProperty(comp.id, key, comp.props[key]);
            });
            input.addEventListener('change', function() { saveHistory(); });
        },

        _addRangeField: function(section, comp, key, label, min, max, step) {
            var val = comp.props[key];
            var fieldEl = document.createElement('div');
            fieldEl.className = 'ne-props-field';
            
            var labelEl = document.createElement('label');
            labelEl.textContent = label;
            fieldEl.appendChild(labelEl);
            
            var rangeWrapper = document.createElement('div');
            rangeWrapper.style.cssText = 'display: flex; align-items: center; gap: 8px;';
            
            var input = document.createElement('input');
            input.type = 'range';
            input.min = min;
            input.max = max;
            input.step = step || 1;
            input.value = val !== undefined ? val : (min + max) / 2;
            input.dataset.key = key;
            
            var valueDisplay = document.createElement('span');
            valueDisplay.style.cssText = 'font-size: 11px; color: #6a6a8a; min-width: 36px;';
            valueDisplay.textContent = input.value + '%';
            
            input.addEventListener('input', function() {
                valueDisplay.textContent = input.value + '%';
                var v = parseFloat(input.value);
                comp.props[key] = v;
                updateNovaUIProperty(comp.id, key, v);
            });
            input.addEventListener('change', function() { saveHistory(); });
            
            rangeWrapper.appendChild(input);
            rangeWrapper.appendChild(valueDisplay);
            fieldEl.appendChild(rangeWrapper);
        },

        _addFontSizeField: function(section, comp, key, label) {
            var val = comp.props[key] || 14;
            var fieldEl = document.createElement('div');
            fieldEl.className = 'ne-props-field';
            
            var labelEl = document.createElement('label');
            labelEl.textContent = label;
            fieldEl.appendChild(labelEl);
            
            var wrapper = document.createElement('div');
            wrapper.style.cssText = 'display: flex; align-items: center; gap: 8px;';
            
            var input = document.createElement('input');
            input.type = 'number';
            input.min = 8;
            input.max = 72;
            input.value = val;
            input.dataset.key = key;
            input.style.cssText = 'width: 60px;';
            
            var pxLabel = document.createElement('span');
            pxLabel.textContent = 'px';
            pxLabel.style.cssText = 'font-size: 11px; color: #6a6a8a;';
            
            input.addEventListener('input', function() {
                var v = parseFloat(input.value) || 14;
                comp.props[key] = v;
                updateNovaUIProperty(comp.id, key, v + 'px');
            });
            input.addEventListener('change', function() { saveHistory(); });
            
            wrapper.appendChild(input);
            wrapper.appendChild(pxLabel);
            fieldEl.appendChild(wrapper);
            section.appendChild(fieldEl);
        },

        _addSelectField: function(section, comp, key, label, options) {
            var val = comp.props[key];
            var fieldEl = document.createElement('div');
            fieldEl.className = 'ne-props-field';
            
            var labelEl = document.createElement('label');
            labelEl.textContent = label;
            fieldEl.appendChild(labelEl);
            
            var input = document.createElement('select');
            input.dataset.key = key;
            
            options.forEach(function(opt) {
                var optEl = document.createElement('option');
                optEl.value = opt;
                optEl.textContent = opt;
                if (val === opt) optEl.selected = true;
                input.appendChild(optEl);
            });
            
            fieldEl.appendChild(input);
            
            input.addEventListener('change', function() {
                comp.props[key] = input.value;
                updateNovaUIProperty(comp.id, key, input.value);
                saveHistory();
            });
            section.appendChild(fieldEl);
        },

        _addBooleanField: function(section, comp, key, label) {
            var val = comp.props[key];
            var fieldEl = document.createElement('div');
            fieldEl.className = 'ne-props-field';
            fieldEl.style.cssText = 'flex-direction: row; align-items: center; justify-content: space-between;';
            
            var labelEl = document.createElement('label');
            labelEl.textContent = label;
            labelEl.style.cssText = 'margin: 0;';
            fieldEl.appendChild(labelEl);
            
            var input = document.createElement('input');
            input.type = 'checkbox';
            input.checked = !!val;
            input.dataset.key = key;
            input.style.cssText = 'width: 18px; height: 18px;';
            
            fieldEl.appendChild(input);
            
            input.addEventListener('change', function() {
                comp.props[key] = input.checked;
                updateNovaUIProperty(comp.id, key, input.checked);
                saveHistory();
            });
            section.appendChild(fieldEl);
        },

        _addTextareaField: function(section, comp, key, label) {
            var val = comp.props[key] || '';
            var fieldEl = document.createElement('div');
            fieldEl.className = 'ne-props-field';
            
            var labelEl = document.createElement('label');
            labelEl.textContent = label;
            fieldEl.appendChild(labelEl);
            
            var input = document.createElement('textarea');
            input.value = val;
            input.rows = 3;
            input.dataset.key = key;
            fieldEl.appendChild(input);
            
            input.addEventListener('input', function() {
                comp.props[key] = input.value;
                updateNovaUIProperty(comp.id, key, input.value);
            });
            input.addEventListener('change', function() { saveHistory(); });
            section.appendChild(fieldEl);
        },

        _addColorField: function(section, comp, key, label) {
            var val = comp.props[key] || '#6366f1';
            var fieldEl = document.createElement('div');
            fieldEl.className = 'ne-props-field';
            
            var labelEl = document.createElement('label');
            labelEl.textContent = label;
            fieldEl.appendChild(labelEl);
            
            var wrapper = document.createElement('div');
            wrapper.style.cssText = 'display: flex; align-items: center; gap: 8px;';
            
            var colorInput = document.createElement('input');
            colorInput.type = 'color';
            colorInput.value = val.startsWith('#') ? val : '#6366f1';
            colorInput.dataset.key = key;
            colorInput.style.cssText = 'width: 40px; height: 28px; padding: 0; border: 1px solid #2a2a4a; border-radius: 4px; cursor: pointer;';
            
            var hexInput = document.createElement('input');
            hexInput.type = 'text';
            hexInput.value = val;
            hexInput.style.cssText = 'flex: 1; font-family: monospace; font-size: 11px;';
            
            // Sincronizar color picker con texto
            colorInput.addEventListener('input', function() {
                hexInput.value = colorInput.value;
                comp.props[key] = colorInput.value;
                updateNovaUIProperty(comp.id, key, colorInput.value);
            });
            hexInput.addEventListener('input', function() {
                if (/^#[0-9A-Fa-f]{6}$/.test(hexInput.value)) {
                    colorInput.value = hexInput.value;
                    comp.props[key] = hexInput.value;
                    updateNovaUIProperty(comp.id, key, hexInput.value);
                }
            });
            hexInput.addEventListener('change', function() { saveHistory(); });
            
            wrapper.appendChild(colorInput);
            wrapper.appendChild(hexInput);
            fieldEl.appendChild(wrapper);
            section.appendChild(fieldEl);
        },

        _addDropdownItemsEditor: function(section, comp) {
            var fieldEl = document.createElement('div');
            fieldEl.className = 'ne-props-field';
            
            var labelEl = document.createElement('label');
            labelEl.textContent = 'Items de Lista';
            fieldEl.appendChild(labelEl);
            
            var container = document.createElement('div');
            container.style.cssText = 'margin-top: 4px;';
            
            var items = comp.props.items || [
                { value: 'opt1', label: 'Opcion 1' },
                { value: 'opt2', label: 'Opcion 2' },
                { value: 'opt3', label: 'Opcion 3' }
            ];
            comp.props.items = items;
            
            function renderItems() {
                container.innerHTML = '';
                items.forEach(function(item, index) {
                    var row = document.createElement('div');
                    row.className = 'ne-item-row';
                    row.style.cssText = 'display: flex; gap: 4px; margin-bottom: 4px;';
                    
                    var labelInput = document.createElement('input');
                    labelInput.type = 'text';
                    labelInput.value = item.label;
                    labelInput.placeholder = 'Label';
                    labelInput.className = 'ne-item-label';
                    labelInput.style.cssText = 'background: #0d0d1a; border: 1px solid #2a2a4a; color: #e0e0f0; border-radius: 4px; padding: 4px 6px; font-size: 11px; flex: 2;';
                    
                    var valueInput = document.createElement('input');
                    valueInput.type = 'text';
                    valueInput.value = item.value;
                    valueInput.placeholder = 'Value';
                    valueInput.style.cssText = 'background: #0d0d1a; border: 1px solid #2a2a4a; color: #e0e0f0; border-radius: 4px; padding: 4px 6px; font-size: 11px; flex: 1; font-family: monospace;';
                    
                    var delBtn = document.createElement('button');
                    delBtn.textContent = 'X';
                    delBtn.style.cssText = 'background: transparent; border: 1px solid #ef4444; color: #ef4444; border-radius: 4px; cursor: pointer; width: 24px; height: 24px; flex-shrink: 0;';
                    delBtn.addEventListener('click', function() {
                        items.splice(index, 1);
                        renderItems();
                        updateNovaUIProperty(comp.id, 'items', items);
                        saveHistory();
                    });
                    
                    labelInput.addEventListener('input', function() {
                        item.label = labelInput.value;
                        item.value = valueInput.value || labelInput.value.toLowerCase().replace(/\s+/g, '_');
                        updateNovaUIProperty(comp.id, 'items', items);
                    });
                    valueInput.addEventListener('input', function() {
                        item.value = valueInput.value;
                        updateNovaUIProperty(comp.id, 'items', items);
                    });
                    
                    row.appendChild(labelInput);
                    row.appendChild(valueInput);
                    row.appendChild(delBtn);
                    container.appendChild(row);
                });
                
                var addBtn = document.createElement('button');
                addBtn.textContent = '+ Agregar Item';
                addBtn.style.cssText = 'width: 100%; background: rgba(99,102,241,0.1); border: 1px dashed #6366f1; color: #6366f1; border-radius: 4px; padding: 6px; font-size: 11px; cursor: pointer;';
                addBtn.addEventListener('click', function() {
                    items.push({ value: 'new_opt', label: 'Nueva Opcion' });
                    renderItems();
                    updateNovaUIProperty(comp.id, 'items', items);
                    saveHistory();
                });
                container.appendChild(addBtn);
            }
            
            renderItems();
            fieldEl.appendChild(container);
        },

        _addTableEditor: function(section, comp) {
            var fieldEl = document.createElement('div');
            fieldEl.className = 'ne-props-field';
            
            var labelEl = document.createElement('label');
            labelEl.textContent = 'Columnas y Filas';
            fieldEl.appendChild(labelEl);
            
            var container = document.createElement('div');
            container.style.cssText = 'margin-top: 4px;';
            
            var columns = comp.props.columns || ['Columna 1', 'Columna 2', 'Columna 3'];
            var rows = comp.props.rows || 5;
            comp.props.columns = columns;
            comp.props.rows = rows;
            
            // Columnas
            var colsLabel = document.createElement('div');
            colsLabel.textContent = 'Columnas:';
            colsLabel.style.cssText = 'font-size: 11px; color: #6a6a8a; margin-bottom: 4px;';
            container.appendChild(colsLabel);
            
            var colsContainer = document.createElement('div');
            colsContainer.style.cssText = 'margin-bottom: 8px;';
            
            columns.forEach(function(col, index) {
                var row = document.createElement('div');
                row.className = 'ne-item-row';
                row.style.cssText = 'display: flex; gap: 4px; margin-bottom: 4px;';
                
                var colInput = document.createElement('input');
                colInput.type = 'text';
                colInput.value = col;
                colInput.style.cssText = 'background: #0d0d1a; border: 1px solid #2a2a4a; color: #e0e0f0; border-radius: 4px; padding: 4px 6px; font-size: 11px; flex: 1;';
                
                var delBtn = document.createElement('button');
                delBtn.textContent = 'X';
                delBtn.style.cssText = 'background: transparent; border: 1px solid #ef4444; color: #ef4444; border-radius: 4px; cursor: pointer; width: 24px; height: 24px; flex-shrink: 0;';
                delBtn.addEventListener('click', function() {
                    columns.splice(index, 1);
                    renderColumns();
                    updateNovaUIProperty(comp.id, 'columns', columns);
                    saveHistory();
                });
                
                colInput.addEventListener('input', function() {
                    columns[index] = colInput.value;
                    updateNovaUIProperty(comp.id, 'columns', columns);
                });
                
                row.appendChild(colInput);
                row.appendChild(delBtn);
                colsContainer.appendChild(row);
            });
            
            function renderColumns() {
                colsContainer.innerHTML = '';
                columns.forEach(function(col, index) {
                    var row = document.createElement('div');
                    row.className = 'ne-item-row';
                    row.style.cssText = 'display: flex; gap: 4px; margin-bottom: 4px;';
                    
                    var colInput = document.createElement('input');
                    colInput.type = 'text';
                    colInput.value = col;
                    colInput.style.cssText = 'background: #0d0d1a; border: 1px solid #2a2a4a; color: #e0e0f0; border-radius: 4px; padding: 4px 6px; font-size: 11px; flex: 1;';
                    
                    var delBtn = document.createElement('button');
                    delBtn.textContent = 'X';
                    delBtn.style.cssText = 'background: transparent; border: 1px solid #ef4444; color: #ef4444; border-radius: 4px; cursor: pointer; width: 24px; height: 24px; flex-shrink: 0;';
                    delBtn.addEventListener('click', function() {
                        columns.splice(index, 1);
                        renderColumns();
                        updateNovaUIProperty(comp.id, 'columns', columns);
                        saveHistory();
                    });
                    
                    colInput.addEventListener('input', function() {
                        columns[index] = colInput.value;
                        updateNovaUIProperty(comp.id, 'columns', columns);
                    });
                    
                    row.appendChild(colInput);
                    row.appendChild(delBtn);
                    colsContainer.appendChild(row);
                });
            }
            
            renderColumns();
            container.appendChild(colsContainer);
            
            var addColBtn = document.createElement('button');
            addColBtn.textContent = '+ Agregar Columna';
            addColBtn.style.cssText = 'width: 100%; background: rgba(99,102,241,0.1); border: 1px dashed #6366f1; color: #6366f1; border-radius: 4px; padding: 6px; font-size: 11px; cursor: pointer; margin-bottom: 8px;';
            addColBtn.addEventListener('click', function() {
                columns.push('Nueva Columna');
                renderColumns();
                updateNovaUIProperty(comp.id, 'columns', columns);
                saveHistory();
            });
            container.appendChild(addColBtn);
            
            // Filas
            var rowsLabel = document.createElement('div');
            rowsLabel.textContent = 'Cantidad de filas:';
            rowsLabel.style.cssText = 'font-size: 11px; color: #6a6a8a; margin-bottom: 4px;';
            container.appendChild(rowsLabel);
            
            var rowsWrapper = document.createElement('div');
            rowsWrapper.style.cssText = 'display: flex; align-items: center; gap: 8px;';
            
            var rowsInput = document.createElement('input');
            rowsInput.type = 'number';
            rowsInput.min = 1;
            rowsInput.max = 50;
            rowsInput.value = rows;
            rowsInput.style.cssText = 'width: 60px; background: #0d0d1a; border: 1px solid #2a2a4a; color: #e0e0f0; border-radius: 4px; padding: 4px 6px; font-size: 11px;';
            rowsInput.addEventListener('input', function() {
                rows = parseInt(rowsInput.value) || 5;
                comp.props.rows = rows;
                updateNovaUIProperty(comp.id, 'rows', rows);
            });
            rowsInput.addEventListener('change', function() { saveHistory(); });
            
            rowsWrapper.appendChild(rowsInput);
            container.appendChild(rowsWrapper);
            
            fieldEl.appendChild(container);
        },

        _addTabsEditor: function(section, comp) {
            var fieldEl = document.createElement('div');
            fieldEl.className = 'ne-props-field';
            
            var labelEl = document.createElement('label');
            labelEl.textContent = 'Pestanas (Tabs)';
            fieldEl.appendChild(labelEl);
            
            var container = document.createElement('div');
            container.style.cssText = 'margin-top: 4px;';
            
            var tabs = comp.props.tabs || [
                { label: 'Tab 1', content: 'Contenido 1' },
                { label: 'Tab 2', content: 'Contenido 2' }
            ];
            comp.props.tabs = tabs;
            
            function renderTabs() {
                container.innerHTML = '';
                tabs.forEach(function(tab, index) {
                    var tabBox = document.createElement('div');
                    tabBox.style.cssText = 'background: #0d0d1a; border: 1px solid #2a2a4a; border-radius: 4px; padding: 8px; margin-bottom: 8px;';
                    
                    var header = document.createElement('div');
                    header.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;';
                    
                    var tabLabel = document.createElement('span');
                    tabLabel.textContent = 'Tab ' + (index + 1);
                    tabLabel.style.cssText = 'font-size: 11px; color: #6366f1; font-weight: 600;';
                    
                    var delBtn = document.createElement('button');
                    delBtn.textContent = 'X';
                    delBtn.style.cssText = 'background: transparent; border: 1px solid #ef4444; color: #ef4444; border-radius: 4px; cursor: pointer; width: 20px; height: 20px; font-size: 10px;';
                    delBtn.addEventListener('click', function() {
                        tabs.splice(index, 1);
                        renderTabs();
                        updateNovaUIProperty(comp.id, 'tabs', tabs);
                        saveHistory();
                    });
                    
                    header.appendChild(tabLabel);
                    header.appendChild(delBtn);
                    tabBox.appendChild(header);
                    
                    var labelInput = document.createElement('input');
                    labelInput.type = 'text';
                    labelInput.value = tab.label;
                    labelInput.placeholder = 'Titulo del tab';
                    labelInput.style.cssText = 'width: 100%; background: #1a1a2e; border: 1px solid #2a2a4a; color: #e0e0f0; border-radius: 4px; padding: 4px 6px; font-size: 11px; margin-bottom: 4px;';
                    labelInput.addEventListener('input', function() {
                        tab.label = labelInput.value;
                        updateNovaUIProperty(comp.id, 'tabs', tabs);
                    });
                    
                    var contentInput = document.createElement('textarea');
                    contentInput.value = tab.content || '';
                    contentInput.placeholder = 'Contenido HTML';
                    contentInput.rows = 2;
                    contentInput.style.cssText = 'width: 100%; background: #1a1a2e; border: 1px solid #2a2a4a; color: #e0e0f0; border-radius: 4px; padding: 4px 6px; font-size: 11px;';
                    contentInput.addEventListener('input', function() {
                        tab.content = contentInput.value;
                        updateNovaUIProperty(comp.id, 'tabs', tabs);
                    });
                    
                    tabBox.appendChild(labelInput);
                    tabBox.appendChild(contentInput);
                    container.appendChild(tabBox);
                });
                
                var addBtn = document.createElement('button');
                addBtn.textContent = '+ Agregar Tab';
                addBtn.style.cssText = 'width: 100%; background: rgba(99,102,241,0.1); border: 1px dashed #6366f1; color: #6366f1; border-radius: 4px; padding: 6px; font-size: 11px; cursor: pointer;';
                addBtn.addEventListener('click', function() {
                    tabs.push({ label: 'Nuevo Tab', content: 'Contenido' });
                    renderTabs();
                    updateNovaUIProperty(comp.id, 'tabs', tabs);
                    saveHistory();
                });
                container.appendChild(addBtn);
            }
            
            renderTabs();
            fieldEl.appendChild(container);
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
            console.log('[NovaEditor] getComponentsArray:', list.length, 'componentes');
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
            
            // Ajustar posicion si se sale de la pantalla
            requestAnimationFrame(function() {
                adjustMenuPosition(componentMenu);
                componentMenu.classList.add('menu-hover-active');
            });
        },

        handleAction: function (action) {
            var id = state.contextTargetId || state.selectedId;
            hideMenus();
            switch (action) {
                case 'bringFront': if (id) UI.bringToFront(id); break;
                case 'sendBack': if (id) UI.sendToBack(id); break;
                case 'duplicate': if (id) UI.duplicateComponent(id); break;
                case 'delete': if (id) ConfirmDialog.show('\u00bfEliminar componente?').then(function (ok) { if (ok) UI.removeComponent(id); }); break;
                case 'editProps': if (id) UI.openPropertiesPanel(id); break;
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
                
                // Ajustar posicion del submenu si se sale de la pantalla
                // Pasar true para invertir horizontalmente (abrir hacia la izquierda)
                requestAnimationFrame(function() {
                    var subContent = sub.querySelector('.ne-submenu-content');
                    if (subContent) {
                        adjustMenuPosition(subContent, true);
                    }
                });
            });
            
            // Cerrar submenu cuando el mouse sale
            sub.addEventListener('mouseleave', function() {
                setTimeout(function() {
                    if (!sub.matches(':hover') && !sub.querySelector('.ne-submenu-content:hover')) {
                        sub.classList.remove('open');
                    }
                }, 100);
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
                
                // Ajustar posicion si se sale de la pantalla
                requestAnimationFrame(function() {
                    adjustMenuPosition(contextMenu);
                    // Agregar clase para tracking de hover
                    contextMenu.classList.add('menu-hover-active');
                });
            }
        });
        
        // Menu hover behavior - cerrar cuando el mouse sale del menu
        contextMenu.addEventListener('mouseleave', function() {
            contextMenu.classList.remove('menu-hover-active');
            // Pequeño delay para permitir moverse a submenus
            setTimeout(function() {
                if (!contextMenu.matches(':hover') && !contextMenu.querySelector(':hover')) {
                    if (!document.querySelector('.ne-menu-submenu.open:hover')) {
                        hideMenus();
                    }
                }
            }, 100);
        });
        
        // Mantener abierto si hay submenu abierto
        contextMenu.addEventListener('mouseenter', function() {
            contextMenu.classList.add('menu-hover-active');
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
            
            // Hover behavior para componentMenu
            if (componentMenu) {
                componentMenu.addEventListener('mouseleave', function() {
                    componentMenu.classList.remove('menu-hover-active');
                    setTimeout(function() {
                        if (!componentMenu.matches(':hover') && !componentMenu.querySelector(':hover')) {
                            hideMenus();
                        }
                    }, 100);
                });
                componentMenu.addEventListener('mouseenter', function() {
                    componentMenu.classList.add('menu-hover-active');
                });
            }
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