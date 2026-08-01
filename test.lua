--[[
    NovaUI - Test Suite Completo
    Prueba TODOS los componentes, eventos, funciones API y métodos OOP de la librería.
    Comandos:
        /nu       - Muestra ayuda
        /nutest   - Prueba completa: todos los componentes con eventos
        /nuapi    - Prueba todas las funciones de la API global
        /nuoop    - Prueba todos los métodos OOP (show, hide, set*, get*, animate, etc.)
        /nuchild  - Prueba jerarquía padre-hijo (find, getChildren, getParent)
        /nutheme  - Cambia entre temas (6 temas disponibles)
        /nuclear  - Destruye todo y limpia
        /nunotify - Prueba notificaciones
        /numodal  - Prueba modal con eventos
        /nutable  - Prueba tabla con todas las opciones
        /nudrop   - Prueba dropdown
        /nuslider - Prueba slider con bind
]]

local started = false
local windows = {}
local testObjects = {}
local testPanels = {}

-- ========================================
-- Helper: Limpiar todo
-- ========================================
local function cleanup()
    for i, obj in ipairs(testObjects) do
        if type(obj) == "table" and obj.__id and not obj.__destroyed then
            obj:destroy()
        end
    end
    testObjects = {}
    windows = {}
    testPanels = {}
    started = false
    outputChatBox("[NovaUI] Todo limpiado.", 100, 255, 100)
end

-- ========================================
-- Helper: Log de prueba
-- ========================================
local function log(msg, r, g, b)
    outputChatBox("[NovaUI] " .. tostring(msg), r or 200, g or 200, b or 200)
end

-- ========================================
-- Comando: Ayuda
-- ========================================
addCommandHandler("nu", function()
    outputChatBox("===== NovaUI Test Commands =====", 99, 102, 241)
    outputChatBox("/nutest   - Prueba completa: todos los componentes", 200, 200, 200)
    outputChatBox("/nuapi    - Prueba todas las funciones API globales", 200, 200, 200)
    outputChatBox("/nuoop    - Prueba todos los metodos OOP", 200, 200, 200)
    outputChatBox("/nuchild  - Prueba jerarquia padre-hijo", 200, 200, 200)
    outputChatBox("/nutheme  - Cambiar tema (6 temas)", 200, 200, 200)
    outputChatBox("/nuclear  - Destruir todo", 255, 100, 100)
    outputChatBox("/nunotify - Notificaciones", 200, 200, 200)
    outputChatBox("/numodal  - Modal", 200, 200, 200)
    outputChatBox("/nutable  - Tabla", 200, 200, 200)
    outputChatBox("/nudrop   - Dropdown", 200, 200, 200)
end)

-- ========================================
-- Comando: Probar API Global
-- ========================================
addCommandHandler("nuapi", function()
    if started then
        log("Ya hay una prueba activa. Usa /nuclear", 255, 200, 100)
        return
    end
    started = true
    
    log("===== NovaUI API Test =====", 99, 102, 241)
    
    -- 1. novaui_getComponentList() - lista de componentes
    local comps = novaui_getComponentList()
    log("(1) Componentes registrados (" .. #comps .. "): " .. table.concat(comps, ", "), 100, 255, 100)
    
    -- 2. novaui_setTheme() / novaui_getTheme()
    local currentTheme = novaui_getTheme()
    log("(2) Tema actual via novaui_getTheme(): " .. tostring(currentTheme), 100, 255, 100)
    
    -- 3. NovaUI.getThemes() - lista de temas disponibles
    local themes = NovaUI.getThemes()
    log("(3) Temas disponibles: " .. table.concat(themes, ", "), 100, 255, 100)
    
    -- 4. NovaUI.getElements() - elementos activos
    local elements = NovaUI.getElements()
    log("(4) Elementos activos: " .. #elements, 100, 255, 100)
    
    -- 5. Crear ventana via novaui_create()
    local win = novaui_create("Window", {
        title = "API Test",
        size = {500, 350},
        position = {"center", "center"},
        resizable = true,
        draggable = true,
        closable = true,
        minimizable = true,
        maximizable = true
    })
    table.insert(testObjects, win)
    table.insert(windows, win)
    log("(5) Ventana creada via novaui_create() - ID: " .. win.__id, 100, 255, 100)
    
    -- 6. OOP add() - agregar label
    local lbl = win:add("Label", {
        text = "Probando funciones API...",
        fontSize = "16px",
        color = "var(--text-secondary)",
        style = { marginBottom = "16px" }
    })
    table.insert(testObjects, lbl)
    log("(6) Label agregado via win:add()", 100, 255, 100)
    
    -- 7. novaui_setProperty() / novaui_getProperty()
    local setOk = novaui_setProperty(lbl, "fontSize", "18px")
    local getVal = novaui_getProperty(lbl, "fontSize")
    log("(7) setProperty(" .. tostring(setOk) .. ") | getProperty = " .. tostring(getVal), 100, 255, 100)
    
    -- 8. ElementManager.getInfo()
    local info = ElementManager.getInfo(lbl.__id)
    if info then
        log("(8) getInfo(): class=" .. info.class .. " parent=" .. tostring(info.parent), 100, 255, 100)
    end
    
    -- 9. novaui_registerComponent() - registrar componente custom
    novaui_registerComponent("CustomBox", function(props)
        props = props or {}
        return UIElement:create("CustomBox", props)
    end)
    local compsAfter = novaui_getComponentList()
    log("(9) Componentes despues de registrar CustomBox: " .. #compsAfter, 100, 255, 100)
    
    -- 10. NovaUI.injectCSS()
    NovaUI.injectCSS(".nu-api-test-border { border: 2px solid var(--primary) !important; }")
    log("(10) CSS injectado via NovaUI.injectCSS()", 100, 255, 100)
    
    -- 11. NovaUI.injectJS() - inyectar JS
    NovaUI.injectJS("console.log('[NovaUI] JS injected via API test');")
    log("(11) JavaScript injectado via NovaUI.injectJS()", 100, 255, 100)
    
    -- 12. NovaUI.getElementInfo()
    local winInfo = NovaUI.getElementInfo(win.__id)
    if winInfo then
        log("(12) getElementInfo(): " .. winInfo.class .. " - children: " .. #winInfo.children, 100, 255, 100)
    end
    
    -- 13. novaui_destroy() - probar destrucción directa
    local tmpLabel = win:add("Label", {
        text = "Este label sera destruido en 3 segundos...",
        color = "var(--text-muted)",
        style = { marginTop = "8px" }
    })
    table.insert(testObjects, tmpLabel)
    
    setTimer(function()
        if tmpLabel and not tmpLabel.__destroyed then
            novaui_destroy(tmpLabel)
            log("(13) Label destruido via novaui_destroy()", 100, 255, 100)
        end
    end, 3000, 1)
    
    -- Label de cierre
    win:add("Label", {
        text = "API Test completado. Revisa el chat.",
        fontSize = "12px",
        color = "var(--text-muted)",
        style = { marginTop = "16px", textAlign = "center" }
    })
    
    log("===== API Test Complete =====", 99, 102, 241)
end)

-- ========================================
-- Comando: Probar Métodos OOP
-- ========================================
addCommandHandler("nuoop", function()
    if started then
        log("Ya hay una prueba activa. Usa /nuclear", 255, 200, 100)
        return
    end
    started = true
    
    log("===== NovaUI OOP Methods Test =====", 99, 102, 241)
    
    -- Ventana principal
    local win = novaui_create("Window", {
        title = "OOP Methods Test",
        size = {650, 450},
        position = {"center", "center"},
        resizable = true,
        draggable = true,
        closable = false,
        minimizable = true,
        maximizable = true
    })
    table.insert(testObjects, win)
    table.insert(windows, win)
    
    -- 1. show() / hide() / toggle()
    local toggleLabel = win:add("Label", {
        text = "[show/hide/toggle] Este label se ocultara/mostrara",
        color = "var(--text-secondary)",
        style = { marginBottom = "8px" }
    })
    table.insert(testObjects, toggleLabel)
    
    toggleLabel:hide()
    log("(1) hide() ejecutado - label oculto", 100, 255, 100)
    
    setTimer(function()
        if toggleLabel and not toggleLabel.__destroyed then
            toggleLabel:show()
            log("(1) show() ejecutado - label visible", 100, 255, 100)
            
            setTimer(function()
                if toggleLabel and not toggleLabel.__destroyed then
                    toggleLabel:toggle()
                    log("(1) toggle() ejecutado - label oculto otra vez", 100, 255, 100)
                    
                    setTimer(function()
                        if toggleLabel and not toggleLabel.__destroyed then
                            toggleLabel:show()
                        end
                    end, 1000, 1)
                end
            end, 1000, 1)
        end
    end, 1500, 1)
    
    -- 2. set* / get* properties
    local propLabel = win:add("Label", {
        text = "[set/get] Propiedades",
        fontSize = "14px",
        style = { marginBottom = "8px", marginTop = "12px" }
    })
    table.insert(testObjects, propLabel)
    
    propLabel:setText("[set/get] Probando setters/getters")
    local txt = propLabel:getText()
    log("(2) setText() ejecutado | getText() = " .. tostring(txt), 100, 255, 100)
    
    propLabel:setColor("var(--success)")
    local col = propLabel:getColor()
    log("(2) setColor('var(--success)') | getColor() = " .. tostring(col), 100, 255, 100)
    
    -- 3. center()
    local centerBtn = win:add("Button", {
        text = "Center Me",
        variant = "outline",
        size = "sm",
        style = { marginBottom = "8px" }
    })
    table.insert(testObjects, centerBtn)
    centerBtn:center()
    log("(3) center() ejecutado en boton", 100, 255, 100)
    
    -- 4. is* methods
    local chk = win:add("Checkbox", {
        label = "Checkbox para test is*",
        size = "md",
        checked = true,
        style = { marginBottom = "8px", marginTop = "8px" }
    })
    table.insert(testObjects, chk)
    
    local isChecked = chk:isChecked()
    log("(4) isChecked() = " .. tostring(isChecked), 100, 255, 100)
    
    -- 5. focus() / blur()
    local inputTest = win:add("Input", {
        placeholder = "Input para test focus/blur",
        label = "Focus Test",
        size = "md",
        style = { marginBottom = "8px" }
    })
    table.insert(testObjects, inputTest)
    
    setTimer(function()
        if inputTest and not inputTest.__destroyed then
            inputTest:focus()
            log("(5) focus() ejecutado en input", 100, 255, 100)
            
            setTimer(function()
                if inputTest and not inputTest.__destroyed then
                    inputTest:blur()
                    log("(5) blur() ejecutado en input", 100, 255, 100)
                end
            end, 1500, 1)
        end
    end, 2000, 1)
    
    -- 6. animate()
    local animBtn = win:add("Button", {
        text = "Animado!",
        variant = "primary",
        size = "md",
        style = { marginBottom = "8px" }
    })
    table.insert(testObjects, animBtn)
    
    local animCount = 1
    animBtn:on("click", function()
        if animCount == 1 then
            animBtn:animate("fadeOut", 500)
            log("(6) animate('fadeOut', 500)", 100, 255, 100)
            animCount = 2
        elseif animCount == 2 then
            animBtn:animate("fadeIn", 500)
            log("(6) animate('fadeIn', 500)", 100, 255, 100)
            animCount = 1
        end
    end)
    
    -- 7. getValue()
    local valInput = win:add("Input", {
        placeholder = "Escribe algo...",
        label = "getValue Test",
        size = "md",
        style = { marginBottom = "8px", marginTop = "8px" }
    })
    table.insert(testObjects, valInput)
    
    local valBtn = win:add("Button", {
        text = "Obtener valor",
        variant = "secondary",
        size = "sm"
    })
    table.insert(testObjects, valBtn)
    
    valBtn:on("click", function()
        local v = valInput:getValue()
        log("(7) getValue() = " .. tostring(v or "vacio"), 100, 255, 100)
    end)
    
    -- 8. bind() - hotkey
    local bindLabel = win:add("Label", {
        text = "[bind] Presiona F en el input de abajo",
        color = "var(--text-muted)",
        fontSize = "12px",
        style = { marginTop = "12px" }
    })
    table.insert(testObjects, bindLabel)
    
    local bindInput = win:add("Input", {
        placeholder = "Input con bind a tecla F",
        size = "sm",
        style = { marginBottom = "8px" }
    })
    table.insert(testObjects, bindInput)
    bindInput:bind("f", function() log("(8) bind('f') - Tecla F presionada!", 100, 255, 100) end)
    
    -- 9. Direct property assignment via __newindex
    local directLabel = win:add("Label", {
        text = "[direct] Propiedad asignada directamente",
        style = { marginTop = "8px" }
    })
    table.insert(testObjects, directLabel)
    directLabel.text = "[direct] Texto cambiado via element.text = '...'"
    log("(9) Asignacion directa: element.text = 'nuevo texto'", 100, 255, 100)
    
    -- 10. off() - remove event listener
    local offBtn = win:add("Button", {
        text = "Click (event on/off)",
        variant = "ghost",
        size = "sm",
        style = { marginTop = "8px" }
    })
    table.insert(testObjects, offBtn)
    
    local cbId = offBtn:on("click", function()
        log("(10) Evento click disparado", 100, 255, 100)
    end)
    
    setTimer(function()
        if offBtn and not offBtn.__destroyed then
            offBtn:off("click")
            log("(10) off('click') - evento removido", 100, 255, 100)
        end
    end, 5000, 1)
    
    log("===== OOP Methods Test Complete =====", 99, 102, 241)
end)

-- ========================================
-- Comando: Probar Jerarquía Padre-Hijo
-- ========================================
addCommandHandler("nuchild", function()
    if started then
        log("Ya hay una prueba activa. Usa /nuclear", 255, 200, 100)
        return
    end
    started = true
    
    log("===== NovaUI Parent-Child Test =====", 99, 102, 241)
    
    local win = novaui_create("Window", {
        title = "Parent-Child Test",
        size = {450, 300},
        position = {"center", "center"},
        resizable = true,
        draggable = true
    })
    table.insert(testObjects, win)
    table.insert(windows, win)
    
    local btn1 = win:add("Button", { text = "Hijo 1", variant = "default", size = "sm", style = { marginBottom = "8px" } })
    table.insert(testObjects, btn1)
    
    local btn2 = win:add("Button", { text = "Hijo 2", variant = "secondary", size = "sm", style = { marginBottom = "8px" } })
    table.insert(testObjects, btn2)
    
    local lbl = win:add("Label", { text = "Label hijo", style = { marginBottom = "8px" } })
    table.insert(testObjects, lbl)
    
    -- 1. getChildren()
    local children = win:getChildren()
    log("(1) getChildren() = " .. #children .. " hijos", 100, 255, 100)
    for i, childId in ipairs(children) do
        log("   Hijo " .. i .. ": " .. tostring(childId), 200, 200, 200)
    end
    
    -- 2. getParent()
    local parentId = btn1:getParent()
    log("(2) btn1:getParent() = " .. tostring(parentId), 100, 255, 100)
    
    -- 3. getInfo()
    local info = btn1:getInfo()
    if info then
        log("(3) btn1:getInfo() - class=" .. info.class .. " parent=" .. tostring(info.parent), 100, 255, 100)
    end
    
    -- 4. find()
    if #children > 0 then
        local found = win:find(children[1])
        if found then
            log("(4) find() encontro hijo con ID: " .. found.__id, 100, 255, 100)
        end
    end
    
    -- 5. destroy via parent
    local tempChild = win:add("Label", { text = "Temporal (se autodestruye)", color = "var(--text-muted)" })
    table.insert(testObjects, tempChild)
    
    setTimer(function()
        if tempChild and not tempChild.__destroyed then
            local id = tempChild.__id
            tempChild:destroy()
            log("(5) Hijo destruido via :destroy() - ID: " .. id, 100, 255, 100)
        end
    end, 3000, 1)
    
    -- 6. setParent via ElementManager
    local newLabel = win:add("Label", { text = "Nuevo hijo agregado via win:add()", color = "var(--text-secondary)", style = { marginTop = "8px" } })
    table.insert(testObjects, newLabel)
    log("(6) Hijo agregado via win:add()", 100, 255, 100)
    
    log("===== Parent-Child Test Complete =====", 99, 102, 241)
end)

-- ========================================
-- Comando: Notificaciones
-- ========================================
addCommandHandler("nunotify", function()
    -- Probar notificaciones de diferentes tipos
    local notif1 = novaui_create("Notification", {
        title = "Bienvenido",
        message = "NovaUI esta funcionando correctamente!",
        variant = "success",
        duration = 4000
    })
    table.insert(testObjects, notif1)
    
    local notif2 = novaui_create("Notification", {
        title = "Info",
        message = "Este es un mensaje informativo.",
        variant = "info",
        duration = 3000
    })
    table.insert(testObjects, notif2)
    
    local notif3 = novaui_create("Notification", {
        title = "Advertencia",
        message = "Revisa tus datos antes de continuar.",
        variant = "warning",
        duration = 5000
    })
    table.insert(testObjects, notif3)
    
    local notif4 = novaui_create("Notification", {
        title = "Error",
        message = "Algo salio mal pero puedes cerrarlo.",
        variant = "danger",
        duration = 0
    })
    
    notif4:on("close", function(data)
        log("Notificacion cerrada por: " .. (data.source or "desconocido"), 100, 255, 100)
    end)
    table.insert(testObjects, notif4)
    
    log("4 notificaciones creadas!", 100, 255, 100)
end)

-- ========================================
-- Comando: Modal
-- ========================================
addCommandHandler("numodal", function()
    local modal = novaui_create("Modal", {
        title = "Confirmar accion",
        content = "<p style='color: var(--text-secondary); line-height: 1.6;'>¿Estas seguro de querer continuar con esta accion?</p><p style='color: var(--text-muted); font-size: var(--font-size-sm); margin-top: 8px;'>Esta accion no se puede deshacer.</p>",
        confirmText = "Aceptar",
        cancelText = "Cancelar",
        size = "md",
        closeOnEsc = true,
        closeOnOverlay = true,
        showCloseButton = true,
        animation = "scaleIn",
        backdropBlur = true
    })
    
    modal:on("confirm", function()
        log("Modal: Confirmado!", 100, 255, 100)
        modal:destroy()
    end)
    
    modal:on("cancel", function()
        log("Modal: Cancelado!", 255, 200, 100)
        modal:destroy()
    end)
    
    modal:on("close", function(data)
        log("Modal cerrado por: " .. tostring(data.source), 200, 200, 200)
    end)
    
    table.insert(testObjects, modal)
end)

-- ========================================
-- Comando: Tabla
-- ========================================
addCommandHandler("nutable", function()
    local win = novaui_create("Window", {
        title = "Tabla de prueba",
        size = {700, 450},
        position = {"center", "center"},
        resizable = true,
        draggable = true
    })
    table.insert(testObjects, win)
    table.insert(windows, win)
    
    local table = win:add("Table", {
        columns = {
            { key = "id", header = "ID", width = 60 },
            { key = "name", header = "Nombre", sortable = true },
            { key = "role", header = "Rol", sortable = true },
            { key = "level", header = "Nivel", sortable = true, align = "center" },
            { key = "status", header = "Estado", sortable = true }
        },
        data = {
            { id = 1, name = "Alex", role = "Admin", level = 100, status = "Online" },
            { id = 2, name = "Maria", role = "Moderador", level = 75, status = "Online" },
            { id = 3, name = "Juan", role = "Usuario", level = 42, status = "AFK" },
            { id = 4, name = "Ana", role = "Usuario", level = 28, status = "Online" },
            { id = 5, name = "Carlos", role = "Admin", level = 95, status = "Offline" },
            { id = 6, name = "Laura", role = "Moderador", level = 60, status = "Online" },
            { id = 7, name = "Pedro", role = "Usuario", level = 15, status = "AFK" },
            { id = 8, name = "Sofia", role = "Usuario", level = 33, status = "Online" }
        },
        searchable = true,
        sortable = true,
        striped = true,
        hoverable = true,
        bordered = true,
        pageSize = 5
    })
    
    table:on("click", function(data)
        if data.row then
            log("Fila clickeada - ID: " .. tostring(data.row.id or "?"), 100, 255, 100)
        end
    end)
    
    table:on("sort", function(data)
        log("Ordenado por: " .. tostring(data.key) .. " (" .. (data.asc and "ASC" or "DESC") .. ")", 200, 200, 200)
    end)
end)

-- ========================================
-- Comando: Dropdown
-- ========================================
addCommandHandler("nudrop", function()
    local win = novaui_create("Window", {
        title = "Dropdown de prueba",
        size = {350, 200},
        position = {"center", "center"}
    })
    table.insert(testObjects, win)
    table.insert(windows, win)
    
    local dropdown = win:add("Dropdown", {
        label = "Selecciona un color",
        placeholder = "Elige...",
        searchable = true,
        options = {
            { value = "red", label = "Rojo", description = "Color primario" },
            { value = "blue", label = "Azul", description = "Color frio" },
            { value = "green", label = "Verde", description = "Color natural" },
            { value = "yellow", label = "Amarillo", description = "Color brillante" },
            { value = "purple", label = "Purpura", description = "Color mezcla" }
        }
    })
    
    dropdown:on("change", function(data)
        log("Dropdown seleccionado: " .. tostring(data.label) .. " (valor: " .. tostring(data.value) .. ")", 100, 255, 100)
    end)
end)

-- ========================================
-- Comando: Slider
-- ========================================
addCommandHandler("nuslider", function()
    local win = novaui_create("Window", {
        title = "Slider Bind Test",
        size = {350, 200},
        position = {"center", "center"}
    })
    table.insert(testObjects, win)
    table.insert(windows, win)
    
    local progress = win:add("Progress", {
        value = 0,
        max = 100,
        label = "Valor actual",
        showValue = true,
        variant = "primary",
        size = "md",
        animated = true,
        style = { marginBottom = "20px" }
    })
    table.insert(testObjects, progress)
    
    local slider = win:add("Slider", {
        label = "Ajusta el valor",
        value = 0,
        min = 0,
        max = 100,
        step = 1,
        showValue = true,
        size = "md"
    })
    table.insert(testObjects, slider)
    
    slider:on("change", function(data)
        if progress and not progress.__destroyed then
            progress:setValue(data.value)
            log("Slider → Progress: " .. tostring(data.value), 100, 255, 100)
        end
    end)
end)

-- ========================================
-- Comando: Temas
-- ========================================
local themes = {"dark", "light", "purple", "cyberpunk", "glass", "liquidglass"}
local currentTheme = 1

addCommandHandler("nutheme", function()
    currentTheme = (currentTheme % #themes) + 1
    local themeName = themes[currentTheme]
    exports.novaui:novaui_setTheme(themeName)
    log("Tema cambiado a: " .. themeName, 100, 255, 100)
end)

-- ========================================
-- Comando: Limpiar
-- ========================================
addCommandHandler("nuclear", cleanup)

-- ========================================
-- Comando: Test completo
-- ========================================
addCommandHandler("nutest", function()
    if started then
        outputChatBox("[NovaUI] Test ya iniciado. Usa /nuclear para limpiar.", 255, 200, 100)
        return
    end
    started = true
    
    log("===== NovaUI Complete Test Suite =====", 99, 102, 241)
    log("Creando todos los componentes...", 100, 255, 100)
    
    setTimer(clearChatBox, 2000, 1)
    
    -- ========================================
    -- 1. VENTANA PRINCIPAL
    -- ========================================
    local win = novaui_create("Window", {
        title = "NovaUI - Complete Test",
        size = {850, 620},
        position = {"center", "center"},
        resizable = true,
        draggable = true,
        closable = true,
        minimizable = true,
        maximizable = true,
        scrollable = true,
        animation = "scaleIn"
    })
    
    win:on("close", function()
        log("Ventana cerrada.", 200, 200, 200)
        cleanup()
    end)
    
    win:on("resize", function(data)
        log("Ventana redimensionada", 200, 200, 200)
    end)
    
    win:on("minimize", function()
        log("Ventana minimizada", 200, 200, 200)
    end)
    
    win:on("restore", function()
        log("Ventana restaurada", 200, 200, 200)
    end)
    
    table.insert(testObjects, win)
    table.insert(windows, win)
    
    -- ========================================
    -- 2. LABELS
    -- ========================================
    log("Creando Labels...", 100, 255, 100)
    
    local title = win:add("Label", {
        text = "NovaUI - Test Completo",
        fontSize = "22px",
        fontWeight = "bold",
        color = "var(--primary)",
        style = { marginBottom = "4px" }
    })
    table.insert(testObjects, title)
    
    local subtitle = win:add("Label", {
        text = "Todos los componentes, eventos y funciones",
        fontSize = "14px",
        color = "var(--text-secondary)",
        style = { marginBottom = "16px" }
    })
    table.insert(testObjects, subtitle)
    
    -- Label con HTML
    local htmlLabel = win:add("Label", {
        text = "Label con <span style='color: var(--success)'>HTML</span> y <span style='color: var(--warning)'>colores</span>",
        fontSize = "13px",
        style = { marginBottom = "12px" }
    })
    table.insert(testObjects, htmlLabel)
    
    -- ========================================
    -- 3. INPUTS
    -- ========================================
    log("Creando Inputs...", 100, 255, 100)
    
    local inputGroup = win:add("Label", {
        text = "=== INPUTS ===",
        fontSize = "16px",
        fontWeight = "semibold",
        color = "var(--accent)",
        style = { marginTop = "8px", marginBottom = "8px" }
    })
    table.insert(testObjects, inputGroup)
    
    local input = win:add("Input", {
        placeholder = "Escribe tu nombre...",
        label = "Nombre de usuario",
        size = "md",
        clearable = true,
        style = { marginBottom = "8px" }
    })
    input:on("input", function(data)
        log("Input: " .. tostring(data.value or ""), 200, 200, 200)
    end)
    input:on("focus", function() log("Input focus", 200, 200, 200) end)
    input:on("blur", function() log("Input blur", 200, 200, 200) end)
    table.insert(testObjects, input)
    
    local passInput = win:add("Input", {
        placeholder = "Contrasena",
        label = "Contrasena",
        type = "password",
        showPasswordToggle = true,
        size = "md",
        style = { marginBottom = "8px" }
    })
    table.insert(testObjects, passInput)
    
    local textarea = win:add("Input", {
        placeholder = "Escribe aqui...",
        label = "Descripcion",
        type = "textarea",
        rows = 3,
        style = { marginBottom = "12px" }
    })
    table.insert(testObjects, textarea)
    
    -- ========================================
    -- 4. BOTONES CON EVENTOS
    -- ========================================
    log("Creando Botones...", 100, 255, 100)
    
    local btnGroup = win:add("Label", {
        text = "=== BOTONES ===",
        fontSize = "16px",
        fontWeight = "semibold",
        color = "var(--accent)",
        style = { marginTop = "8px", marginBottom = "8px" }
    })
    table.insert(testObjects, btnGroup)
    
    local btn1 = win:add("Button", { text = "Primario", variant = "default", size = "md" })
    btn1:on("click", function() log("Boton Primario clickeado!", 100, 255, 100) end)
    btn1:on("mouseEnter", function() log("Mouse entro al boton primario", 200, 200, 200) end)
    btn1:on("mouseLeave", function() log("Mouse salio del boton primario", 200, 200, 200) end)
    table.insert(testObjects, btn1)
    
    local btn2 = win:add("Button", { text = "Secundario", variant = "secondary", size = "md", style = { marginLeft = "8px" } })
    btn2:on("click", function() log("Boton Secundario clickeado!", 200, 200, 100) end)
    table.insert(testObjects, btn2)
    
    local btn3 = win:add("Button", { text = "Peligro", variant = "danger", size = "md", style = { marginLeft = "8px" } })
    btn3:on("click", function() log("Boton Danger clickeado!", 255, 100, 100) end)
    btn3:on("doubleClick", function() log("Doble click en danger!", 255, 200, 100) end)
    table.insert(testObjects, btn3)
    
    local btn4 = win:add("Button", { text = "Cargando...", variant = "ghost", size = "md", loading = true, style = { marginLeft = "8px" } })
    table.insert(testObjects, btn4)
    
    -- ========================================
    -- 5. CHECKBOX + SWITCH
    -- ========================================
    log("Creando Checkbox y Switch...", 100, 255, 100)
    
    local toggleGroup = win:add("Label", {
        text = "=== CHECKBOX & SWITCH ===",
        fontSize = "16px",
        fontWeight = "semibold",
        color = "var(--accent)",
        style = { marginTop = "12px", marginBottom = "8px" }
    })
    table.insert(testObjects, toggleGroup)
    
    local cb1 = win:add("Checkbox", { label = "Acepto los terminos", size = "md", style = { marginBottom = "8px" } })
    cb1:on("change", function(data)
        log("Checkbox: " .. tostring(data.checked and "✓ Activado" or "✗ Desactivado"), 200, 200, 200)
    end)
    table.insert(testObjects, cb1)
    
    local sw1 = win:add("Switch", {
        label = "Modo oscuro",
        checked = true,
        size = "md",
        showLabel = true,
        style = { marginBottom = "8px" }
    })
    sw1:on("change", function(data)
        if data.checked then
            exports.novaui:novaui_setTheme("dark")
            log("Modo oscuro activado", 200, 200, 200)
        else
            exports.novaui:novaui_setTheme("light")
            log("Modo claro activado", 200, 200, 200)
        end
    end)
    table.insert(testObjects, sw1)
    
    -- ========================================
    -- 6. SLIDER
    -- ========================================
    log("Creando Slider...", 100, 255, 100)
    
    local sliderGroup = win:add("Label", {
        text = "=== SLIDER ===",
        fontSize = "16px",
        fontWeight = "semibold",
        color = "var(--accent)",
        style = { marginTop = "8px", marginBottom = "8px" }
    })
    table.insert(testObjects, sliderGroup)
    
    local slider = win:add("Slider", {
        label = "Volumen",
        value = 50,
        min = 0,
        max = 100,
        step = 1,
        showValue = true,
        size = "md",
        style = { marginBottom = "12px" }
    })
    slider:on("change", function(data) log("Slider: " .. tostring(data.value), 200, 200, 200) end)
    slider:on("input", function(data) log("Slider input: " .. tostring(data.value), 200, 200, 200) end)
    table.insert(testObjects, slider)
    
    -- ========================================
    -- 7. PROGRESS BAR
    -- ========================================
    log("Creando Progress Bar...", 100, 255, 100)
    
    local progressGroup = win:add("Label", {
        text = "=== PROGRESS ===",
        fontSize = "16px",
        fontWeight = "semibold",
        color = "var(--accent)",
        style = { marginTop = "8px", marginBottom = "8px" }
    })
    table.insert(testObjects, progressGroup)
    
    local progress = win:add("Progress", {
        value = 65,
        max = 100,
        label = "Progreso",
        showValue = true,
        variant = "primary",
        size = "md",
        animated = true,
        style = { marginBottom = "12px" }
    })
    table.insert(testObjects, progress)
    
    -- ========================================
    -- 8. DROPDOWN
    -- ========================================
    log("Creando Dropdown...", 100, 255, 100)
    
    local dropdownGroup = win:add("Label", {
        text = "=== DROPDOWN ===",
        fontSize = "16px",
        fontWeight = "semibold",
        color = "var(--accent)",
        style = { marginTop = "8px", marginBottom = "8px" }
    })
    table.insert(testObjects, dropdownGroup)
    
    local dropdown = win:add("Dropdown", {
        label = "Rol de usuario",
        placeholder = "Selecciona un rol...",
        options = {
            { value = "admin", label = "Administrador", description = "Acceso total" },
            { value = "mod", label = "Moderador", description = "Gestion de usuarios" },
            { value = "user", label = "Usuario", description = "Acceso basico" },
            { value = "vip", label = "VIP", description = "Acceso premium" }
        },
        searchable = true,
        style = { marginBottom = "12px" }
    })
    dropdown:on("change", function(data)
        log("Dropdown: " .. tostring(data.label) .. " (" .. tostring(data.value) .. ")", 200, 200, 200)
    end)
    dropdown:on("open", function() log("Dropdown abierto", 200, 200, 200) end)
    dropdown:on("close", function() log("Dropdown cerrado", 200, 200, 200) end)
    table.insert(testObjects, dropdown)
    
    -- ========================================
    -- 9. CARD
    -- ========================================
    log("Creando Card...", 100, 255, 100)
    
    local cardGroup = win:add("Label", {
        text = "=== CARDS ===",
        fontSize = "16px",
        fontWeight = "semibold",
        color = "var(--accent)",
        style = { marginTop = "8px", marginBottom = "8px" }
    })
    table.insert(testObjects, cardGroup)
    
    local card = win:add("Card", {
        title = "Tarjeta de ejemplo",
        subtitle = "Subtitulo de la tarjeta",
        content = "Esta es una tarjeta con contenido de ejemplo. Puede contener HTML si se necesita.",
        variant = "elevated",
        elevation = 2,
        hoverable = true,
        clickable = true,
        style = { marginBottom = "12px" }
    })
    card:on("click", function() log("Card clickeada!", 200, 200, 200) end)
    card:on("mouseEnter", function() log("Mouse entro a la card", 200, 200, 200) end)
    card:on("mouseLeave", function() log("Mouse salio de la card", 200, 200, 200) end)
    table.insert(testObjects, card)
    
    -- ========================================
    -- 10. TABS
    -- ========================================
    log("Creando Tabs...", 100, 255, 100)
    
    local tabsGroup = win:add("Label", {
        text = "=== TABS ===",
        fontSize = "16px",
        fontWeight = "semibold",
        color = "var(--accent)",
        style = { marginTop = "8px", marginBottom = "8px" }
    })
    table.insert(testObjects, tabsGroup)
    
    local tabs = win:add("Tabs", {
        tabs = {
            { label = "General", content = "<div style='padding: 12px; color: var(--text-secondary);'>Contenido de la pestana General</div>" },
            { label = "Ajustes", content = "<div style='padding: 12px; color: var(--text-secondary);'>Ajustes de configuracion</div>" },
            { label = "Avanzado", content = "<div style='padding: 12px; color: var(--text-secondary);'>Opciones avanzadas del sistema</div>" }
        },
        variant = "default",
        defaultTab = 0,
        animated = true,
        style = { marginBottom = "12px" }
    })
    tabs:on("change", function(data) log("Tab seleccionado: " .. tostring(data.index), 200, 200, 200) end)
    table.insert(testObjects, tabs)
    
    -- ========================================
    -- 11. TOOLTIP
    -- ========================================
    log("Creando Tooltip...", 100, 255, 100)
    
    local tooltipGroup = win:add("Label", {
        text = "=== TOOLTIP ===",
        fontSize = "16px",
        fontWeight = "semibold",
        color = "var(--accent)",
        style = { marginTop = "8px", marginBottom = "8px" }
    })
    table.insert(testObjects, tooltipGroup)
    
    local btnWithTooltip = win:add("Button", { text = "Pasa el mouse", variant = "outline", size = "sm" })
    btnWithTooltip:on("click", function() log("Boton con tooltip clickeado", 200, 200, 200) end)
    table.insert(testObjects, btnWithTooltip)
    
    local tooltip = win:add("Tooltip", {
        text = "Este es un tooltip de ejemplo",
        position = "top",
        variant = "default",
        size = "sm",
        arrow = true
    })
    table.insert(testObjects, tooltip)
    
    -- ========================================
    -- 12. SCROLLVIEW
    -- ========================================
    log("Creando ScrollView...", 100, 255, 100)
    
    local scrollGroup = win:add("Label", {
        text = "=== SCROLLVIEW ===",
        fontSize = "16px",
        fontWeight = "semibold",
        color = "var(--accent)",
        style = { marginTop = "8px", marginBottom = "8px" }
    })
    table.insert(testObjects, scrollGroup)
    
    local scroll = win:add("ScrollView", {
        width = "100%",
        height = "80px",
        variant = "custom"
    })
    table.insert(testObjects, scroll)
    
    for i = 1, 10 do
        local item = scroll:add("Label", {
            text = "Item " .. i .. " de la lista",
            fontSize = "13px",
            color = "var(--text-secondary)",
            style = { padding = "6px 8px", borderBottom = "1px solid var(--border)" }
        })
        item:on("click", function() log("Item " .. i .. " clickeado!", 200, 200, 200) end)
        table.insert(testObjects, item)
    end
    
    -- ========================================
    -- 13. SEPARATOR
    -- ========================================
    local separator = win:add("Separator", {
        style = { marginTop = "16px", marginBottom = "16px" }
    })
    table.insert(testObjects, separator)
    
    -- ========================================
    -- 14. BADGE / LABEL DE CIERRE
    -- ========================================
    local badgeGroup = win:add("Label", {
        text = "=== TODOS LOS COMPONENTES FUNCIONANDO ===",
        fontSize = "18px",
        fontWeight = "bold",
        color = "var(--success)",
        style = { textAlign = "center", marginTop = "12px" }
    })
    table.insert(testObjects, badgeGroup)
    
    local summary = win:add("Label", {
        text = "/nuclear para limpiar | /nutheme para tema | /nuapi para API | /nuoop para OOP",
        fontSize = "12px",
        color = "var(--text-muted)",
        style = { textAlign = "center", marginTop = "4px" }
    })
    table.insert(testObjects, summary)
    
    -- ========================================
    -- 15. BOTON DE ACCION RAPIDA
    -- ========================================
    local actionBtn = win:add("Button", {
        text = "Mostrar Notificacion",
        variant = "success",
        size = "sm",
        style = { marginTop = "8px", width = "100%" }
    })
    actionBtn:on("click", function()
        local notif = novaui_create("Notification", {
            title = "Accion realizada",
            message = "Prueba de notificacion desde el boton de accion rapida.",
            variant = "success",
            duration = 3000
        })
        table.insert(testObjects, notif)
    end)
    table.insert(testObjects, actionBtn)
    
    log("Todos los componentes creados exitosamente!", 100, 255, 100)
    log("Prueba: /nutheme - /nuapi - /nuoop - /nuchild - /nuclear", 200, 200, 200)
end)

-- ========================================
-- Cleanup on resource stop
-- ========================================
addEventHandler("onClientResourceStop", resourceRoot, function()
    cleanup()
end)

