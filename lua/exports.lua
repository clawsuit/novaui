--[[
    NovaUI - Export Functions
    Funciones accesibles via exports.novaui:
    Diseñado para funcionar 100% cross-resource con string IDs
    
    NOTA: MTA NO puede compartir metatables entre recursos via exports.
    Por eso todas las funciones trabajan con STRING IDs y eventos.
    
    USO DESDE OTRO RESOURCE:
        local novaui = exports.novaui
        local id = novaui:novaui_createEx("Button", { text = "Click" })
        novaui:novaui_setPropertyEx(id, "text", "Nuevo texto")
        novaui:novaui_onEx(id, "click", "onMyButtonClick")
        -- Escuchar el evento:
        addEvent("onNovaUIElementEvent", true)
        addEventHandler("onNovaUIElementEvent", root, function(elementId, eventName, data)
            if eventName == "click" and elementId == myButtonId then
                -- manejar click
            end
        end)
]]

-- ========================================
-- Creacion y destruccion (retornan STRING IDs)
-- ========================================

-- Crear un elemento UI (retorna STRING ID, NO objeto OOP)
function novaui_createEx(class, props)
    local id = ElementManager.createElement(class, props)
    if not id then return nil end
    
    Bridge.sendToBrowser({
        type = "create",
        id = id,
        class = class,
        props = props or {}
    })
    
    return id
end

-- Crear un elemento UI con retorno OOP (SOLO funciona dentro del mismo resource)
function novaui_create(class, props)
    return UIElement:create(class, props)
end

-- Destruir un elemento por ID
function novaui_destroyEx(id)
    if type(id) == "string" then
        ElementManager.destroyElement(id)
        return true
    end
    return false
end

-- Destruir (soporta ambos formatos)
function novaui_destroy(element)
    if type(element) == "string" then
        ElementManager.destroyElement(element)
    elseif type(element) == "table" and element.__id then
        ElementManager.destroyElement(element.__id)
        element.__destroyed = true
    end
end

-- ========================================
-- Propiedades (trabajan con string IDs)
-- ========================================

-- Setear propiedad por ID string
function novaui_setPropertyEx(id, key, value)
    if type(id) ~= "string" then return false end
    return ElementManager.setProperty(id, key, value)
end

-- Obtener propiedad por ID string
function novaui_getPropertyEx(id, key)
    if type(id) ~= "string" then return nil end
    return ElementManager.getProperty(id, key)
end

-- Setear propiedad (soporta ambos formatos)
function novaui_setProperty(element, key, value)
    if type(element) == "string" then
        return ElementManager.setProperty(element, key, value)
    elseif type(element) == "table" and element.__id then
        return ElementManager.setProperty(element.__id, key, value)
    end
    return false
end
 
-- Obtener propiedad (soporta ambos formatos)
function novaui_getProperty(element, key)
    if type(element) == "string" then
        return ElementManager.getProperty(element, key)
    elseif type(element) == "table" and element.__id then
        return ElementManager.getProperty(element.__id, key)
    end
    return nil
end

-- ========================================
-- Eventos cross-resource via triggerEvent
-- ========================================

-- Agregar evento por ID string
-- callbackRef: string que identifica el callback (se envia via evento onNovaUIElementEvent)
addEvent("onNovaUIElementEvent")
function novaui_onEx(id, eventName, callbackRef)
    if type(id) ~= "string" then return false end
     
    local callback
    if type(callbackRef) == "string" then
        -- Callback es una referencia string, se almacena para ser llamado via evento
        local _sourceResource = sourceResource and getResourceRootElement(sourceResource) or false
        callback = function(data)
            if _sourceResource then
                triggerEvent("onNovaUIElementEvent", _sourceResource, tostring(callbackRef), id, eventName, data)
            else
                triggerEvent("onNovaUIElementEvent", resourceRoot, id, eventName, data)
            end
        end
    elseif type(callbackRef) == "function" then
        callback = callbackRef
    else
        return false
    end
    
    return ElementManager.addEventListener(id, eventName, callback)
end

-- Quitar evento por ID string
function novaui_offEx(id, eventName, callbackId)
    if type(id) ~= "string" then return end
    ElementManager.removeEventListener(id, eventName, callbackId)
end

-- ========================================
-- Jerarquia padre-hijo con IDs
-- ========================================

-- Agregar hijo a un padre
-- parentId: string ID del padre
-- class: tipo de componente
-- props: propiedades (puede incluir parent para establecer jerarquia)
function novaui_addEx(parentId, class, props)
    if type(parentId) ~= "string" then return nil end
    props = props or {}
    props.parent = parentId
    
    local childId = novaui_createEx(class, props)
    if childId then
        ElementManager.setParent(childId, parentId)
    end
    return childId
end

function novaui_setParentEx(childId, parentId)
    if type(childId) ~= "string" then return false end
    UI_ELEMENTS[childId].props.parent = parentId;
    return ElementManager.setParent(childId, parentId)
end

-- Obtener hijos de un elemento por ID
function novaui_getChildrenEx(id)
    if type(id) ~= "string" then return {} end
    return ElementManager.getChildren(id) or {}
end

-- Obtener informacion completa del elemento
function novaui_getInfoEx(id)
    if type(id) ~= "string" then return nil end
    return ElementManager.getInfo(id)
end

-- ========================================
-- Utilidades cross-resource
-- ========================================

-- Setear el tema actual
function novaui_setTheme(themeName)
    return ThemeManager.setTheme(themeName)
end

-- Obtener el nombre del tema actual
function novaui_getTheme()
    return ThemeManager.getCurrentTheme()
end

-- Obtener lista de componentes registrados
function novaui_getComponentList()
    return NovaUI.getComponents()
end

-- Obtener todos los elementos activos (retorna lista de IDs)
function novaui_getAllElements()
    return ElementManager.getAllElements()
end

-- Registrar un componente personalizado
function novaui_registerComponent(name, constructor)
    NovaUI.registerComponent(name, constructor)
end

-- Llamar un metodo en un elemento (soporta OOP mismo resource)
function novaui_call(element, method, ...)
    if type(element) == "table" and element[method] then
        return element[method](element, ...)
    end
    return nil
end

-- NUEVO: Obtener propiedades default de un componente para el editor
function novaui_getDefaultProps(componentName)
    if ComponentProps and ComponentProps.getDefaultProps then
        return ComponentProps.getDefaultProps(componentName)
    end
    return {}
end

-- NUEVO: Obtener todos los IDs de elementos activos (para NovaEditor)
function novaui_getElementIDs()
    local ids = {}
    for id, _ in pairs(UI_ELEMENTS) do
        table.insert(ids, id)
    end
    return ids
end

outputDebugString("[NovaUI] Exports loaded. Cross-resource API con string IDs disponible.")
