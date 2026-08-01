--[[
    NovaUI - Event System
    Handles events propagation and keyboard/mouse hooks
]]

-- Event types supported by the system
UI_EVENT_TYPES = {
    -- Mouse events
    click = true,
    doubleClick = true,
    rightClick = true,
    mouseDown = true,
    mouseUp = true,
    mouseEnter = true,
    mouseLeave = true,
    mouseMove = true,
    mouseWheel = true,
    contextMenu = true,
    dragStart = true,
    drag = true,
    dragEnd = true,
    drop = true,
    
    -- Keyboard events
    keyDown = true,
    keyUp = true,
    keyPress = true,
    input = true,
    change = true,
    submit = true,
    
    -- Focus events
    focus = true,
    blur = true,
    focusIn = true,
    focusOut = true,
    
    -- Window events
    resize = true,
    move = true,
    close = true,
    minimize = true,
    maximize = true,
    restore = true,
    
    -- Animation events
    animationStart = true,
    animationEnd = true,
    animationIteration = true,
    
    -- Custom events
    custom = true,
    ready = true,
    update = true,
    destroy = true,
    error = true
}

-- Global keyboard state
UI_KEYBOARD_STATE = {
    keys = {},
    alt = false,
    control = false,
    shift = false,
    meta = false
}

-- Global mouse state
UI_MOUSE_STATE = {
    x = 0,
    y = 0,
    buttons = {},
    wheel = 0
}

-- ========================================
-- Event System
-- ========================================
UIEventSystem = {}

function UIEventSystem.isValidEvent(eventName)
    return UI_EVENT_TYPES[eventName] ~= nil
end

function UIEventSystem.getEventType(eventName)
    if eventName:sub(1, 5) == "mouse" then return "mouse" end
    if eventName:sub(1, 3) == "key" then return "keyboard" end
    if eventName:sub(1, 5) == "focus" then return "focus" end
    if eventName:sub(1, 4) == "anim" then return "animation" end
    if eventName == "resize" or eventName == "move" or eventName == "close"
       or eventName == "minimize" or eventName == "maximize" or eventName == "restore" then
        return "window"
    end
    return "custom"
end

-- Hook global keyboard input
function UIEventSystem.hookKeyboard()
    -- bindKey("all", "down", function(player, key)
    --     UI_KEYBOARD_STATE.keys[key] = true
    --     UI_KEYBOARD_STATE.alt = isKeyPressed("lalt") or isKeyPressed("ralt")
    --     UI_KEYBOARD_STATE.control = isKeyPressed("lctrl") or isKeyPressed("rctrl")
    --     UI_KEYBOARD_STATE.shift = isKeyPressed("lshift") or isKeyPressed("rshift")
    --     UI_KEYBOARD_STATE.meta = isKeyPressed("lmeta") or isKeyPressed("rmeta")
        
    --     Bridge.sendToBrowser({
    --         type = "keydown",
    --         key = key,
    --         alt = UI_KEYBOARD_STATE.alt,
    --         ctrl = UI_KEYBOARD_STATE.control,
    --         shift = UI_KEYBOARD_STATE.shift,
    --         meta = UI_KEYBOARD_STATE.meta
    --     })
    -- end)
    
    -- bindKey("all", "up", function(player, key)
    --     UI_KEYBOARD_STATE.keys[key] = nil
        
    --     Bridge.sendToBrowser({
    --         type = "keyup",
    --         key = key,
    --         alt = UI_KEYBOARD_STATE.alt,
    --         ctrl = UI_KEYBOARD_STATE.control,
    --         shift = UI_KEYBOARD_STATE.shift,
    --         meta = UI_KEYBOARD_STATE.meta
    --     })
    -- end)
end

-- Hook mouse buttons
-- NOTA: Los eventos de mouse/cursor/wheel se manejan directamente en client.lua
-- via injectBrowserMouseDown/Up/Move/Wheel para inyectarlos al CEF.
-- No se registran handlers adicionales aqui para evitar handlers vacios duplicados.
function UIEventSystem.hookMouse()
    -- Intencialmente vacio: mouse manejado en client.lua
end

-- Initialize event hooks
addEventHandler("onClientResourceStart", resourceRoot, function()
    UIEventSystem.hookKeyboard()
    UIEventSystem.hookMouse()
end)

outputDebugString("[NovaUI] Event System loaded.")

