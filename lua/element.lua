--[[
    NovaUI - Element OOP Wrapper
    Proporciona una interfaz OOP para los elementos UI vía metatables
]]

-- Lista de propiedades que pueden ser asignadas vía set* 
local settableProperties = {
    text = true, value = true, title = true, size = true, position = true,
    color = true, icon = true, visible = true, enabled = true, style = true,
    theme = true, class = true, width = true, height = true, x = true, y = true,
    min = true, max = true, step = true, placeholder = true, type = true,
    checked = true, disabled = true, loading = true, primary = true,
    secondary = true, danger = true, warning = true, success = true, info = true,
    rows = true, columns = true, data = true, header = true, items = true,
    options = true, progress = true, striped = true, animated = true,
    variant = true, elevation = true, radius = true, padding = true,
    margin = true, gap = true, wrap = true, direction = true, align = true,
    justify = true, shadow = true, border = true, background = true,
    opacity = true, zindex = true, overflow = true, scrollbar = true,
    resizable = true, draggable = true, closable = true, minimizable = true,
    maximizable = true, fullscreen = true, center = true, modal = true,
    backdrop = true, animation = true, transition = true, transform = true,
    filter = true, grayscale = true, blur = true, brightness = true,
    contrast = true, saturate = true, hue = true, invert = true, sepia = true,
    glow = true, neon = true, gradient = true, label = true, content = true,
    image = true, hoverable = true, clickable = true
}

-- Metatable personalizada para todos los elementos UI
local elementMetatable = {}

function elementMetatable.__index(self, key)
    -- Si el key es 'destroy', devolvemos una función que destruye el elemento
    if key == "destroy" then
        return function(self)
            ElementManager.destroyElement(self.__id)
            self.__destroyed = true
        end
    end
    
    -- Si el key empieza con 'set' y es una propiedad conocida
    if key:sub(1, 3) == "set" then
        local propName = key:sub(4):lower()
        if settableProperties[propName] then
            return function(self, value)
                ElementManager.setProperty(self.__id, propName, value)
                return self
            end
        end
        -- Si no es conocida, igual la intentamos (para props dinámicas)
        return function(self, value)
            ElementManager.setProperty(self.__id, propName, value)
            return self
        end
    end
    
    -- Si el key empieza con 'get', devolvemos el valor de la propiedad
    if key:sub(1, 3) == "get" then
        local propName = key:sub(4):lower()
        return function(self)
            return ElementManager.getProperty(self.__id, propName)
        end
    end
    
    -- Si el key empieza con 'is', chequeamos si la propiedad es true
    if key:sub(1, 2) == "is" then
        local propName = key:sub(3):lower()
        return function(self)
            return ElementManager.getProperty(self.__id, propName) == true
        end
    end
    
    -- Métodos especiales
    if key == "show" then
        return function(self)
            ElementManager.setProperty(self.__id, "visible", true)
            return self
        end
    end
    
    if key == "hide" then
        return function(self)
            ElementManager.setProperty(self.__id, "visible", false)
            return self
        end
    end
    
    if key == "toggle" then
        return function(self)
            local current = ElementManager.getProperty(self.__id, "visible")
            ElementManager.setProperty(self.__id, "visible", not current)
            return self
        end
    end
    
    if key == "center" then
        return function(self)
            ElementManager.setProperty(self.__id, "center", true)
            return self
        end
    end
    
    if key == "focus" then
        return function(self)
            Bridge.sendToBrowser({type = "focus", id = self.__id})
            return self
        end
    end
    
    if key == "blur" then
        return function(self)
            Bridge.sendToBrowser({type = "blur", id = self.__id})
            return self
        end
    end
    
    if key == "animate" then
        return function(self, animation, duration, callback)
            ElementManager.setProperty(self.__id, "animation", {
                name = animation,
                duration = duration or 300
            })
            if callback then
                -- Usar directamente addEventListener, que maneja el contador correctamente
                ElementManager.addEventListener(self.__id, "animationEnd", callback)
            end
            return self
        end
    end
    
    if key == "add" then
        return function(self, componentName, props)
            props = props or {}
            props.parent = self.__id
            local child = novaui_create(componentName, props)
            if child then
                ElementManager.setParent(child.__id, self.__id)
            end
            return child
        end
    end
    
    if key == "on" then
        return function(self, eventName, callback)
            ElementManager.addEventListener(self.__id, eventName, callback)
            return self
        end
    end
    
    if key == "off" then
        return function(self, eventName, callbackId)
            ElementManager.removeEventListener(self.__id, eventName, callbackId)
            return self
        end
    end
    
    if key == "find" then
        return function(self, childId)
            for _, child in ipairs(ElementManager.getChildren(self.__id)) do
                if child == childId then
                    return UIElement:new(child)
                end
            end
            return nil
        end
    end
    
    if key == "bind" then
        return function(self, keyName, callback)
            ElementManager.setProperty(self.__id, "hotkey", keyName)
            if callback then
                ElementManager.addEventListener(self.__id, "keydown", callback)
            end
            return self
        end
    end
    
    if key == "getValue" then
        return function(self)
            return ElementManager.getProperty(self.__id, "value")
        end
    end
    
    if key == "getChild" or key == "getChildren" then
        return function(self)
            return ElementManager.getChildren(self.__id)
        end
    end
    
    if key == "getInfo" then
        return function(self)
            return ElementManager.getInfo(self.__id)
        end
    end
    
    if key == "getParent" then
        return function(self)
            local info = ElementManager.getInfo(self.__id)
            if info and info.parent then
                return UIElement:new(info.parent)
            end
            return nil
        end
    end
    
    -- Si no reconocemos el método, devolvemos una función vacía
    outputDebugString("[NovaUI] Unknown method: " .. tostring(key), 1)
    return function() end
end

function elementMetatable.__newindex(self, key, value)
    -- Ignorar propiedades internas de Lua (empiezan con __)
    if type(key) == "string" and key:sub(1, 2) == "__" then
        rawset(self, key, value)
        return
    end
    -- Permitir asignar propiedades directamente: element.prop = value
    if type(key) == "string" then
        ElementManager.setProperty(self.__id, key, value)
    end
end

function elementMetatable.__tostring(self)
    return "NovaUI Element [" .. tostring(self.__class) .. "] id=" .. tostring(self.__id)
end

-- Constructor UIElement
UIElement = {}
UIElement.__index = UIElement

function UIElement:new(id, class)
    local instance = {
        __id = id,
        __class = class or "Unknown",
        __destroyed = false
    }
    setmetatable(instance, elementMetatable)
    return instance
end

-- Crear un elemento UI desde Lua con soporte OOP completo
function UIElement:create(class, props)
    local id = ElementManager.createElement(class, props)
    if not id then return nil end
    
    local instance = UIElement:new(id, class)
    
    -- Enviar creación a CEF
    Bridge.sendToBrowser({
        type = "create",
        id = id,
        class = class,
        props = props or {}
    })
    
    return instance
end

outputDebugString("[NovaUI] Element OOP system loaded.")

