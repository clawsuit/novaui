--[[
    NovaUI - Modern UI Library for MTA:SA
    Client entry point
    El editor (NovaEditor) vive dentro del MISMO browser de NovaUI.
    Un solo browser, un solo onClientRender.
]]
local screenW, screenH;

addEventHandler("onClientResourceStart", resourceRoot, function()
    outputDebugString("[NovaUI] Loading library...")
    
    -- Initialize the browser
    screenW, screenH = guiGetScreenSize()
    local browser = createBrowser(screenW, screenH, true, true)
    
    if not browser then
        outputDebugString("[NovaUI] ERROR: Failed to create CEF browser!", 2)
        return
    end
    
    -- Store browser reference globally for the bridge
    _G["__novaui_browser"] = browser
    
    -- Load the HTML file
    local resName = getResourceName(resource)
    local filePath = "" .. resName .. "/browser/index.html"
    
    addEventHandler("onClientBrowserCreated", browser, 
        function()
            loadBrowserURL(browser, "http://mta/" .. filePath)
            addEventHandler("onClientRender", root, function()
                if isElement(browser) then
                    dxDrawImage(0, 0, screenW, screenH, browser, 0, 0, 0, tocolor(255,255,255,255), false)
                end
            end)
            
            -- Enable dev tools for debugging
            toggleBrowserDevTools(browser, true)
        end
    )

    -- Wait for browser to load then notify
    addEventHandler("onClientBrowserDocumentReady", browser, function()
        triggerEvent("onNovaUIReady", resourceRoot)
        focusBrowser(browser)
    end)
    
    -- Handle resize
    addEventHandler("onClientResize", root, function()
        local w, h = guiGetScreenSize()
        if isElement(browser) then
            resizeBrowser(browser, w, h)
        end
        screenW, screenH = w, h
    end)

    -- Mouse events - todos van al mismo browser
    addEventHandler("onClientClick", root, function(button, state)
        if isElement(browser) then
            if state == "down" then 
                injectBrowserMouseDown(browser, button)
            else 
                injectBrowserMouseUp(browser, button)
            end
        end
    end)

    addEventHandler("onClientKey", root, function(button, pressed)
        if button == "mouse_wheel_down" then
            if isElement(browser) then injectBrowserMouseWheel(browser, -50, 0) end
        elseif button == "mouse_wheel_up" then
            if isElement(browser) then injectBrowserMouseWheel(browser, 50, 0) end
        end
    end)

    addEventHandler("onClientCursorMove", root, function(_, _, absoluteX, absoluteY)
        if isElement(browser) then
            injectBrowserMouseMove(browser, absoluteX, absoluteY)
        end
    end)
    
    outputDebugString("[NovaUI] Library loaded. Use exports.novaui:create('Component', props)")
    outputDebugString("[NovaUI] Use NovaUI.setTheme('name') to change themes (options: dark, light, purple, cyberpunk)")
    outputDebugString("[NovaUI] NovaEditor integrado. Usa /novaeditor o /ne para abrir/cerrar el editor.")

    -- Mostrar cursor por defecto (UI siempre activa)
    showCursor(true)

    -- Toggle cursor con M key
    bindKey('m', 'down', function()
        showCursor(not isCursorShowing())
    end)

end)

-- Event global para que otros recursos sepan cuando NovaUI esta listo
addEvent("onNovaUIReady", true)