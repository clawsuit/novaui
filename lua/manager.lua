--[[
    NovaUI - Element Manager
    Central registry for all UI elements, IDs, and callbacks
]]

-- Global element storage
UI_ELEMENTS = {}
UI_ELEMENT_COUNTER = 0
UI_CALLBACKS = {}
UI_CALLBACK_COUNTER = 0
UI_COMPONENT_REGISTRY = {}
 
-- Registry of component constructors
UI_REGISTERED_COMPONENTS = {}

-- ========================================
-- Element Manager Class
-- ========================================
ElementManager = {}

function ElementManager.generateId()
    UI_ELEMENT_COUNTER = UI_ELEMENT_COUNTER + 1
    return "novaui_" .. UI_ELEMENT_COUNTER
end

function ElementManager.createElement(class, props)
    local id = ElementManager.generateId()
    
    UI_ELEMENTS[id] = {
        id = id,
        class = class,
        props = props or {},
        parent = nil,
        children = {},
        properties = {},
        events = {},
        visible = true,
        enabled = true,
        created = getTickCount()
    }
    
    -- Apply default props
    if props then
        for k, v in pairs(props) do
            UI_ELEMENTS[id].properties[k] = v
        end
    end
    
    return id
end

function ElementManager.destroyElement(id)
    if not UI_ELEMENTS[id] then return end
    
    -- Destroy children first
    local children = UI_ELEMENTS[id].children
    for i = #children, 1, -1 do
        ElementManager.destroyElement(children[i])
    end
    
    -- Remove from parent
    local parent = UI_ELEMENTS[id].parent
    if parent and UI_ELEMENTS[parent] then
        local parentChildren = UI_ELEMENTS[parent].children
        for i = #parentChildren, 1, -1 do
            if parentChildren[i] == id then
                table.remove(parentChildren, i)
                break
            end
        end
    end
    
    -- Clear events
    UI_ELEMENTS[id].events = nil
    
    -- Remove from registry
    UI_ELEMENTS[id] = nil
    
    -- Send destroy to CEF
    Bridge.sendToBrowser({
        type = "destroy",
        id = id
    })
end

function ElementManager.setProperty(id, key, value)
    if not UI_ELEMENTS[id] then return false end
    
    UI_ELEMENTS[id].properties[key] = value
    
    Bridge.sendToBrowser({
        type = "setProperty",
        id = id,
        key = key,
        value = value
    })
    
    return true
end

function ElementManager.getProperty(id, key)
    if not UI_ELEMENTS[id] then return nil end
    return UI_ELEMENTS[id].properties[key]
end

function ElementManager.setParent(id, parentId)
    if not UI_ELEMENTS[id] or not UI_ELEMENTS[parentId] then return false end
    
    -- Remove from old parent
    local oldParent = UI_ELEMENTS[id].parent
    if oldParent and UI_ELEMENTS[oldParent] then
        local children = UI_ELEMENTS[oldParent].children
        for i = #children, 1, -1 do
            if children[i] == id then
                table.remove(children, i)
                break
            end
        end
    end
    
    -- Add to new parent
    UI_ELEMENTS[id].parent = parentId
    table.insert(UI_ELEMENTS[parentId].children, id)
    
    Bridge.sendToBrowser({
        type = "setParent",
        id = id,
        parentId = parentId
    })
    
    return true
end

function ElementManager.addEventListener(id, eventName, callback)
    if not UI_ELEMENTS[id] then return false end
    
    local callbackId = "cb_" .. (UI_CALLBACK_COUNTER + 1)
    UI_CALLBACK_COUNTER = UI_CALLBACK_COUNTER + 1
    
    UI_CALLBACKS[callbackId] = callback
    
    if not UI_ELEMENTS[id].events then
        UI_ELEMENTS[id].events = {}
    end
    
    if not UI_ELEMENTS[id].events[eventName] then
        UI_ELEMENTS[id].events[eventName] = {}
    end
    
    table.insert(UI_ELEMENTS[id].events[eventName], callbackId)
    
    -- Register event in CEF
    Bridge.sendToBrowser({
        type = "addEvent",
        id = id,
        event = eventName,
        callbackId = callbackId
    })
    
    return callbackId
end

function ElementManager.removeEventListener(id, eventName, callbackId)
    if not UI_ELEMENTS[id] or not UI_ELEMENTS[id].events then return end
    
    if eventName then
        if UI_ELEMENTS[id].events[eventName] then
            if callbackId then
                -- Remove specific callback
                local events = UI_ELEMENTS[id].events[eventName]
                for i = #events, 1, -1 do
                    if events[i] == callbackId then
                        table.remove(events, i)
                        break
                    end
                end
                UI_CALLBACKS[callbackId] = nil
            else
                -- Remove all callbacks for event
                for _, cbId in ipairs(UI_ELEMENTS[id].events[eventName]) do
                    UI_CALLBACKS[cbId] = nil
                end
                UI_ELEMENTS[id].events[eventName] = {}
            end
        end
    else
        -- Remove all events
        for event, callbacks in pairs(UI_ELEMENTS[id].events) do
            for _, cbId in ipairs(callbacks) do
                UI_CALLBACKS[cbId] = nil
            end
        end
        UI_ELEMENTS[id].events = {}
    end
    
    Bridge.sendToBrowser({
        type = "removeEvent",
        id = id,
        event = eventName,
        callbackId = callbackId
    })
end

function ElementManager.executeCallback(callbackId, ...)
    if UI_CALLBACKS[callbackId] then
        local success, err = pcall(UI_CALLBACKS[callbackId], ...)
        if not success then
            outputDebugString("[NovaUI] Callback error: " .. tostring(err), 2)
        end
    end
end

function ElementManager.getChildren(id)
    if not UI_ELEMENTS[id] then return {} end
    return UI_ELEMENTS[id].children
end

function ElementManager.getInfo(id)
    if not UI_ELEMENTS[id] then return nil end
    return {
        id = UI_ELEMENTS[id].id,
        class = UI_ELEMENTS[id].class,
        properties = UI_ELEMENTS[id].properties,
        parent = UI_ELEMENTS[id].parent,
        children = UI_ELEMENTS[id].children,
        visible = UI_ELEMENTS[id].visible
    }
end

function ElementManager.getAllElements()
    local list = {}
    for id, _ in pairs(UI_ELEMENTS) do
        table.insert(list, id)
    end
    return list
end

-- Create component from registry
function ElementManager.createComponent(componentName, props)
    local constructor = UI_REGISTERED_COMPONENTS[componentName]
    if not constructor then
        outputDebugString("[NovaUI] Component '" .. tostring(componentName) .. "' not registered.", 2)
        return nil
    end
    
    return constructor(props)
end

-- Register a component constructor
function ElementManager.registerComponent(name, constructor)
    UI_REGISTERED_COMPONENTS[name] = constructor
    outputDebugString("[NovaUI] Component registered: " .. name)
end

outputDebugString("[NovaUI] Element Manager loaded.")

