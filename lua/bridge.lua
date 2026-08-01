--[[
    NovaUI - Bridge between Lua and CEF
    Handles all communication Lua <-> JavaScript
    - Lua to JS: executeBrowserJavascript
    - JS to Lua: mta.triggerEvent -> onNovaUIBridgeEvent
]]

Bridge = {}

-- Queue for pending messages (before browser is ready)
local messageQueue = {}
local isBrowserReady = false

-- Register the event that JS will trigger via mta.triggerEvent
addEvent("onNovaUIBridgeEvent", true)
addEventHandler("onNovaUIBridgeEvent", root, function(jsonData)
    if not jsonData then return end
    
    local success, data = pcall(fromJSON, jsonData)
    if not success or not data then return end
    
    if data.type == "callback" then
        -- Execute stored Lua callback from JS event
        if data.callbackId then
            ElementManager.executeCallback(data.callbackId, data.data)
        end
    elseif data.type == "event" then
        -- Trigger MTA event for other resources
        if data.eventName then
            triggerEvent(data.eventName, resourceRoot, data.data or {})
        end
    elseif data.type == "ready" then
        -- Browser is ready, flush queue
        isBrowserReady = true
        for _, msg in ipairs(messageQueue) do
            Bridge.sendToBrowser(msg)
        end
        messageQueue = {}
        --print("[NovaUI] Browser ready, flushed messages")

    elseif data.type == "elementEvent" then
        -- Element event from CEF (click, hover, input, etc)
        if data.elementId and data.eventName then
            local eventKey = "element_" .. data.elementId .. "_" .. data.eventName
            ElementManager.executeCallback(eventKey, data.data or {})
        end
    elseif data.type == "log" then
        -- Log from browser
        if data.level == "error" then
            outputDebugString("[NovaUI:CEF] " .. tostring(data.message), 2)
        elseif data.level == "warn" then
            outputDebugString("[NovaUI:CEF] " .. tostring(data.message), 1)
        else
            outputDebugString("[NovaUI:CEF] " .. tostring(data.message))
        end
    end
end)

function Bridge.initialize()
    outputDebugString("[NovaUI] Bridge initializing...")
end

function Bridge.sendToBrowser(data)
    if not __novaui_browser or not isElement(__novaui_browser) then return false end
    
    local json = toJSON(data)
    --iprint(json)
    if not json then return false end
    --iprint('jajaj')
    
    if not isBrowserReady then
        table.insert(messageQueue, data)
        return true
    end
    
    
    -- Escapar backticks y backslashes para inyeccion via template literal JS
    -- Se usa `...` en JS para evitar problemas con comillas simples y dobles en el JSON
    local escaped = json:gsub("\\", "\\\\"):gsub("`", "\\`"):gsub("%${", "\\${")
    local jsCode = "window.__novaui_receive(`" .. escaped .. "`)"
    
    -- NOTA IMPORTANTE: executeBrowserJavascript frecuentemente retorna false
    -- en MTA incluso cuando el mensaje SI se envio correctamente a CEF.
    -- Por eso NO re-encolamos cuando retorna false, porque causaria
    -- mensajes DUPLICADOS en JS (el bug del "undefined novaui_2").
    executeBrowserJavascript(__novaui_browser, jsCode)
    
    return true
end

function Bridge.isReady()
    return isBrowserReady
end

-- Utility to inject CSS into browser
function Bridge.injectCSS(css)
    Bridge.sendToBrowser({
        type = "injectCSS",
        css = css
    })
end

-- Utility to inject JS into browser
function Bridge.injectJS(code)
    Bridge.sendToBrowser({
        type = "injectJS",
        code = code
    })
end

-- Initialize bridge on resource start
addEventHandler("onClientResourceStart", resourceRoot, function()
    Bridge.initialize()
end)

outputDebugString("[NovaUI] Bridge loaded. JS->Lua via onNovaUIBridgeEvent event.")
