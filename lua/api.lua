--[[
    NovaUI - Public API
    Main API for creating and managing UI elements
]]

NovaUI = {}

-- Component registry
NovaUI.components = {}
 
-- Register a component type
function NovaUI.registerComponent(name, constructor)
    UI_REGISTERED_COMPONENTS[name] = constructor
    NovaUI.components[name] = true
    outputDebugString("[NovaUI] Component registered: " .. name)
end

-- Create a UI element
function NovaUI.create(class, props)
    props = props or {}
    
    -- Create the element
    local element = UIElement:create(class, props)
    if not element then
        outputDebugString("[NovaUI] Failed to create element: " .. tostring(class), 2)
        return nil
    end
    
    -- NOTA BUG FIX: NO llamar ElementManager.setParent() aqui.
    -- UIElement:create ya incluye props.parent en el mensaje "create"
    -- a JS. Llamar setParent() envia un mensaje "setParent" DUPLICADO
    -- que causa que JS procese el mismo elemento 2 veces.
    
    return element
end

-- Destroy a UI element
function NovaUI.destroy(element)
    if type(element) == "table" and element.__id then
        ElementManager.destroyElement(element.__id)
        element.__destroyed = true
    elseif type(element) == "string" then
        ElementManager.destroyElement(element)
    end
end

-- Set a property on an element
function NovaUI.setProperty(element, key, value)
    if type(element) == "table" and element.__id then
        return ElementManager.setProperty(element.__id, key, value)
    elseif type(element) == "string" then
        return ElementManager.setProperty(element, key, value)
    end
    return false
end

-- Get a property from an element
function NovaUI.getProperty(element, key)
    if type(element) == "table" and element.__id then
        return ElementManager.getProperty(element.__id, key)
    elseif type(element) == "string" then
        return ElementManager.getProperty(element, key)
    end
    return nil
end

-- Add event listener
function NovaUI.on(element, eventName, callback)
    if type(element) == "table" and element.__id then
        return ElementManager.addEventListener(element.__id, eventName, callback)
    elseif type(element) == "string" then
        return ElementManager.addEventListener(element, eventName, callback)
    end
end

-- Remove event listener
function NovaUI.off(element, eventName, callbackId)
    if type(element) == "table" and element.__id then
        return ElementManager.removeEventListener(element.__id, eventName, callbackId)
    elseif type(element) == "string" then
        return ElementManager.removeEventListener(element, eventName, callbackId)
    end
end

-- Set the current theme
function NovaUI.setTheme(themeName)
    return ThemeManager.setTheme(themeName)
end

-- Get current theme info
function NovaUI.getTheme()
    return ThemeManager.getCurrentTheme()
end

-- Get all available themes
function NovaUI.getThemes()
    return ThemeManager.getAvailableThemes()
end

-- Get list of all registered components
function NovaUI.getComponents()
    local list = {}
    for name, _ in pairs(UI_REGISTERED_COMPONENTS) do
        table.insert(list, name)
    end
    return list
end

-- Get all active elements
function NovaUI.getElements()
    return ElementManager.getAllElements()
end

-- Get element info
function NovaUI.getElementInfo(id)
    return ElementManager.getInfo(id)
end

-- Inject custom CSS
function NovaUI.injectCSS(css)
    Bridge.injectCSS(css)
end

-- Inject custom JS
function NovaUI.injectJS(code)
    Bridge.injectJS(code)
end

-- Focus an element
function NovaUI.focus(element)
    if type(element) == "table" and element.__id then
        Bridge.sendToBrowser({type = "focus", id = element.__id})
    elseif type(element) == "string" then
        Bridge.sendToBrowser({type = "focus", id = element})
    end
end

-- Blur an element
function NovaUI.blur(element)
    if type(element) == "table" and element.__id then
        Bridge.sendToBrowser({type = "blur", id = element.__id})
    elseif type(element) == "string" then
        Bridge.sendToBrowser({type = "blur", id = element})
    end
end
