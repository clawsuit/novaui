--[[
    NovaUI - OOP Class Library for Cross-Resource
    Basado en el sistema de DGS (classlib.lua)
    
    Se carga via:
        loadstring(exports.novaui:novaui_importOOP())()
    
    Despues de cargar:
        local win = NovaUI.Window({ title = "Mi Ventana", size = {800, 500} })
        win:setText("Nuevo texto")
        win:on("click", function() outputChatBox("Click!") end)
]]

local loadstring = loadstring
if not novauiImportHead then
    loadstring(exports.novaui:novaui_import())()
end
if novauiOOP and novauiOOP.novauiRes and isElement(getResourceRootElement(novauiOOP.novauiRes)) then return end

local getmetatable = getmetatable
local setmetatable = setmetatable
local tostring = tostring
local tonumber = tonumber
local _call = call
local function call(...)
    local _source = source
    local retValue = {_call(...)}
    source = _source
    return unpack(retValue)
end

novauiOOP = {
    classes = {},
    instances = setmetatable({}, {__mode = "kv"}),
    eventHandlers = {},
    novauiRes = getResourceFromName("novaui"),
    novauiRoot = getResourceRootElement(getResourceFromName("novaui")),
    transformEventName = function(eventName)
        return "on" .. eventName:sub(1,1):upper() .. eventName:sub(2)
    end,
    deepCopy = function(obj)
        if type(obj) ~= "table" then return obj end
        local copy = {}
        for k, v in pairs(obj) do
            copy[k] = novauiOOP.deepCopy(v)
        end
        return setmetatable(copy, getmetatable(obj))
    end,
    shallowCopy = function(obj)
        local copy = {}
        for k, v in pairs(obj) do copy[k] = v end
        return copy
    end
}

addEventHandler("onNovaUIElementEvent", resourceRoot,
    function(callbackRef, id, eventName, data)
        local element = novauiOOP.instances[id]
        if element then
            local events = element._events[eventName]
            if events then
                events[callbackRef](data)
            end
        end
    end
)

do
    local function __eq(self, other)
        if type(other) == "table" then
            return self.__id == other.__id
        end
        return false
    end

    local function class(tab)
        novauiOOP.classes[tab.type] = tab
        local meta = {
            __call = function(self, ...)
                local meta = getmetatable(self)
                setmetatable(self, nil)
                local newMeta = novauiOOP.deepCopy(self)
                setmetatable(self, meta)
                local newInstance = {}

                if newMeta._create then
                    local result = newMeta._create(...)
                    if type(result) == "string" then
                        newInstance.__id = result
                        newInstance.__class = tab.type
                        newInstance._events = {}
                    end
                end

                novauiOOP.instances[newInstance.__id] = newInstance

                newMeta._create = nil
                newMeta._methods = newMeta._methods or {}
                newMeta.__index = function(instance, key)
                    if key == "destroy" then
                        return function(self)
                            if self.__id then
                                NovaUI.novaui_destroyEx(self.__id)
                            end
                        end
                    end

                    if key == "on" then
                        return function(self, eventName, callback)
                            if self.__id then
                                self._events[eventName] = self._events[eventName] or {}
                                self._events[eventName][tostring(callback)] = callback
                                NovaUI.novaui_onEx(self.__id, eventName, tostring(callback))
                            end
                            return self
                        end
                    end

                    if key == "off" then
                        return function(self, eventName, callbackId)
                            if self.__id then
                                NovaUI.novaui_offEx(self.__id, eventName, callbackId)
                            end
                            return self
                        end
                    end

                    if key == "show" then
                        return function(self)
                            if self.__id then
                                NovaUI.novaui_setPropertyEx(self.__id, "visible", true)
                            end
                            return self
                        end
                    end

                    if key == "hide" then
                        return function(self)
                            if self.__id then
                                NovaUI.novaui_setPropertyEx(self.__id, "visible", false)
                            end
                            return self
                        end
                    end

                    if key == "toggle" then
                        return function(self)
                            if self.__id then
                                local vis = NovaUI.novaui_getPropertyEx(self.__id, "visible")
                                NovaUI.novaui_setPropertyEx(self.__id, "visible", not vis)
                            end
                            return self
                        end
                    end

                    if key == "add" then
                        return function(self, componentClass, props)
                            if self.__id then
                                if novauiOOP.classes[componentClass] then
                                    local child = novauiOOP.classes[componentClass](props)
                                    if child then
                                        child.parent = self.__id
                                    end
                                    return child
                                end
                            end
                            return nil
                        end
                    end

                    if key == "setParent" then
                        return function(self, parentId)
                            if self.__id then
                                return NovaUI.novaui_setParentEx(self.__id, parentId)
                            end
                        end
                    end

                    if key == "getChildren" then
                        return function(self)
                            if self.__id then
                                return NovaUI.novaui_getChildrenEx(self.__id)
                            end
                            return {}
                        end
                    end

                    if key == "getInfo" then
                        return function(self)
                            if self.__id then
                                return NovaUI.novaui_getInfoEx(self.__id)
                            end
                            return nil
                        end
                    end

                    if key == "getId" then
                        return function(self) return self.__id end
                    end

                    if key == "getClass" then
                        return function(self) return self.__class end
                    end

                    if key:sub(1, 3) == "set" then
                        local propName = key:sub(4):lower()
                        return function(self, value)
                            if self.__id then
                                NovaUI.novaui_setPropertyEx(self.__id, propName, value)
                            end
                            return self
                        end
                    end

                    if key:sub(1, 3) == "get" then
                        local propName = key:sub(4):lower()
                        return function(self)
                            if self.__id then
                                return NovaUI.novaui_getPropertyEx(self.__id, propName)
                            end
                            return nil
                        end
                    end

                    if key:sub(1, 2) == "is" then
                        local propName = key:sub(3):lower()
                        return function(self)
                            if self.__id then
                                return NovaUI.novaui_getPropertyEx(self.__id, propName) == true
                            end
                            return false
                        end
                    end

                    return nil
                end

                newMeta.__newindex = function(instance, key, value)
                    if type(key) == "string" then
                        if instance.__id then
                            if key == 'parent' then
                                NovaUI.novaui_setParentEx(instance.__id, value)
                            else
                                NovaUI.novaui_setPropertyEx(instance.__id, key, value)
                            end
                        end
                    end
                end

                newMeta.__tostring = function(instance)
                    return "NovaUI[" .. tostring(instance.__class) .. "] id=" .. tostring(instance.__id)
                end

                newMeta.__eq = __eq

                setmetatable(newInstance, newMeta)

                if newMeta._init then
                    newMeta._init(newInstance)
                end

                return newInstance
            end,
            __index = function(self, elementId)
                local meta = getmetatable(self)
                setmetatable(self, nil)
                local newMeta = novauiOOP.deepCopy(self)
                setmetatable(self, meta)
                local newInstance = {
                    __id = elementId,
                    __class = tab.type
                }

                novauiOOP.instances[newInstance.__id] = newInstance

                newMeta._create = nil
                newMeta.__index = meta.__index
                newMeta.__newindex = meta.__newindex
                newMeta.__tostring = meta.__tostring
                newMeta.__eq = __eq

                setmetatable(newInstance, newMeta)
                return newInstance
            end
        }

        setmetatable(tab, meta)
        novauiOOP[tab.type] = tab
    end

    novauiOOP.class = class

    -- ========================================
    -- Definir todos los componentes como clases OOP
    -- ========================================

    class { type = "Panel", _create = function(props) return NovaUI.novaui_createEx("Panel", props) end }
    class { type = "Window", _create = function(props) return NovaUI.novaui_createEx("Window", props) end }
    class { type = "Button", _create = function(props) return NovaUI.novaui_createEx("Button", props) end }
    class { type = "Label", _create = function(props) return NovaUI.novaui_createEx("Label", props) end }
    class { type = "Input", _create = function(props) return NovaUI.novaui_createEx("Input", props) end }
    class { type = "Checkbox", _create = function(props) return NovaUI.novaui_createEx("Checkbox", props) end }
    class { type = "Switch", _create = function(props) return NovaUI.novaui_createEx("Switch", props) end }
    class { type = "Slider", _create = function(props) return NovaUI.novaui_createEx("Slider", props) end }
    class { type = "Dropdown", _create = function(props) return NovaUI.novaui_createEx("Dropdown", props) end }
    class { type = "Progress", _create = function(props) return NovaUI.novaui_createEx("Progress", props) end }
    class { type = "Card", _create = function(props) return NovaUI.novaui_createEx("Card", props) end }
    class { type = "Modal", _create = function(props) return NovaUI.novaui_createEx("Modal", props) end }
    class { type = "Notification", _create = function(props) return NovaUI.novaui_createEx("Notification", props) end }
    class { type = "Tabs", _create = function(props) return NovaUI.novaui_createEx("Tabs", props) end }
    class { type = "Separator", _create = function(props) return NovaUI.novaui_createEx("Separator", props) end }
    class { type = "ScrollView", _create = function(props) return NovaUI.novaui_createEx("ScrollView", props) end }

    -- ========================================
    -- COPIAR CONSTRUCTORES A NovaUI GLOBAL
    -- Para que NovaUI.Window({...}) funcione
    -- ========================================

    if type(NovaUI) ~= "table" then NovaUI = {} end

    for typeName, classTable in pairs(novauiOOP) do
        if type(typeName) == "string" and type(classTable) == "table" and classTable._create then
            NovaUI[typeName] = classTable
        end
    end

    if novauiOOP.NovaUIElement and not NovaUI.Panel then
        NovaUI.Panel = novauiOOP.NovaUIElement
    end
end
