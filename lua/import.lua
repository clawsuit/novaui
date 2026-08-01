--[[
    NovaUI - Import System for Cross-Resource OOP
    Basado en el sistema de DGS (dgsImportFunction + dgsImportOOPClass)
    
    Permite que otros recursos usen OOP completo de NovaUI via:
        loadstring(exports.novaui:novaui_import())()
        loadstring(exports.novaui:novaui_importOOP())()
    
    Despues de importar, se puede usar:
        local win = NovaUI.Window({ title = "Test" })
        win:setText("Nuevo titulo")
        win:on("click", function() outputChatBox("Click!") end)
]]

local novauiResName = getResourceName(resource)

addEventHandler("onClientResourceStart", resourceRoot, function()
    triggerEvent("onNovaUIReady", resourceRoot, novauiResName)
end)

function novaui_import()
    if not sourceResource or sourceResource == resource then return "return true" end
    
    local code = [[
        -- NovaUI Import System
        if not novauiImportHead then
            local getResourceFromName = getResourceFromName
            local call = call
            local tostring = tostring
            local unpack = unpack
            local outputDebugString = outputDebugString
            
            novauiImportHead = {}
            novauiImportHead.novauiName = "]] .. novauiResName .. [["
            novauiImportHead.novauiResource = getResourceFromName(novauiImportHead.novauiName)
            novauiRoot = getResourceRootElement(novauiImportHead.novauiResource)
            
            -- Metatable que intercepta llamadas a funciones
            local NovaUICallMT = {}
            function NovaUICallMT:__index(fncName)
                if type(fncName) ~= 'string' then fncName = tostring(fncName) end
                self[fncName] = function(...)
                    if not novauiImportHead then
                        outputDebugString("[NovaUI] Import data missing", 2)
                        return
                    end
                    if isElement(novauiRoot) then
                        return call(novauiImportHead.novauiResource, fncName, ...)
                    else
                        novauiImportHead = nil
                        novauiRoot = nil
                        return nil
                    end
                end
                return self[fncName]
            end
            
            -- Objeto global NovaUI que redirige a exports.novaui
            NovaUI = setmetatable({}, NovaUICallMT)
            
            -- Manejar cuando NovaUI se detiene
            addEventHandler("onClientResourceStop", novauiRoot, function()
                outputDebugString("[NovaUI] NovaUI stopped. Reconnecting...", 2)
                novauiImportHead = nil
                novauiRoot = nil
            end)
            
            -- Reconectar cuando NovaUI inicia de nuevo
            addEventHandler("onNovaUIReady", root, function(resName)
                if resName == novauiImportHead.novauiName then
                    novauiImportHead.novauiResource = getResourceFromName(resName)
                    novauiRoot = getResourceRootElement(novauiImportHead.novauiResource)
                end
            end)
        end
    ]]
    
    -- Asignar todas las funciones exportadas al objeto NovaUI
    for i, fnName in ipairs(getResourceExportedFunctions()) do
        code = code .. "\n " .. fnName .. " = NovaUI." .. fnName .. ";"
    end
    
    return code
end

function novaui_importOOP()
    if novauiOOPCache then return novauiOOPCache end
    
    local handle = fileOpen("lua/classlib.lua", true)
    if not handle then
        outputDebugString("[NovaUI] Failed to load classlib.lua", 2)
        return "return nil"
    end
    local buffer = fileGetContents(handle)
    fileClose(handle)
    
    novauiOOPCache = buffer
    setTimer(function()
        novauiOOPCache = nil
        collectgarbage()
    end, 1000, 1)
    
    return buffer
end

outputDebugString("[NovaUI] Import system loaded.")
