--[[
    NovaEditor - Editor Client (Integrado en el CEF de NovaUI)
    Los componentes se crean directamente en JS.
    Lua solo maneja: guardar/cargar diseños y generar código.
]]

local function getMainBrowser()
    return _G["__novaui_browser"]
end

local function execEditorJS(code)
    local browser = getMainBrowser()
    if browser and isElement(browser) then
        executeBrowserJavascript(browser, code)
    end
end

local function sendToEditor(data)
    if not data or not data.type then return end
    local json = toJSON(data)
    if not json then return end
    local escaped = json:gsub("\\", "\\\\"):gsub("`", "\\`"):gsub("%${", "\\${")
    execEditorJS("if (window.__novaeditor_receive) { window.__novaeditor_receive(`" .. escaped .. "`) }")
end

local function parseBridgeData(jsonData)
    local success, data = pcall(fromJSON, jsonData)
    if not success or not data then return nil end
    if type(data) == "table" and data[1] and type(data[1]) == "table" and data.type == nil then
        return data[1]
    end
    return data
end

function openEditor()
    local browser = getMainBrowser()
    if not browser or not isElement(browser) then
        outputDebugString("[NovaEditor] Browser de NovaUI no disponible", 2)
        return
    end
    showCursor(true)
    execEditorJS("if (window.NovaEditor) { NovaEditor.open(); }")
end

function closeEditor()
    execEditorJS("if (window.NovaEditor) { NovaEditor.close(); }")
    showCursor(true)
end

function novaeditor_open()
    openEditor()
end

function novaeditor_close()
    closeEditor()
end

-- ============================================================
-- Generar código Lua a partir de los componentes
-- ============================================================
local function generateCode(components)
    if not components or #components == 0 then
        return "-- No hay componentes en el diseno"
    end

    local lines = {}
    table.insert(lines, "--[[")
    table.insert(lines, "    Diseno generado con NovaEditor")
    table.insert(lines, "    Requiere: novaui resource")
    table.insert(lines, "]]")
    table.insert(lines, "")
    table.insert(lines, "loadstring(exports.novaui:novaui_importOOP())()")
    table.insert(lines, "")

    local varMap = {}
    local varCounter = {}

    -- Primero los componentes sin padre
    for _, comp in ipairs(components) do
        if not comp.parent then
            varCounter[comp.class] = (varCounter[comp.class] or 0) + 1
            local vn = comp.class:lower() .. "_" .. varCounter[comp.class]
            varMap[comp.id] = vn

            local propsStr = "{"
            local first = true
            for k, v in pairs(comp.props or {}) do
                if not first then propsStr = propsStr .. ", " end
                first = false
                if type(v) == "string" then
                    propsStr = propsStr .. k .. ' = "' .. v .. '"'
                elseif type(v) == "number" then
                    propsStr = propsStr .. k .. " = " .. tostring(v)
                elseif type(v) == "boolean" then
                    propsStr = propsStr .. k .. " = " .. tostring(v)
                end
            end
            propsStr = propsStr .. "}"

            table.insert(lines, "local " .. vn .. " = NovaUI." .. comp.class .. "(" .. propsStr .. ")")
        end
    end

    -- Luego los componentes con padre
    for _, comp in ipairs(components) do
        if comp.parent and varMap[comp.parent] then
            varCounter[comp.class] = (varCounter[comp.class] or 0) + 1
            local vn = comp.class:lower() .. "_" .. varCounter[comp.class]
            varMap[comp.id] = vn

            local propsStr = "{"
            local first = true
            for k, v in pairs(comp.props or {}) do
                if not first then propsStr = propsStr .. ", " end
                first = false
                if type(v) == "string" then
                    propsStr = propsStr .. k .. ' = "' .. v .. '"'
                elseif type(v) == "number" then
                    propsStr = propsStr .. k .. " = " .. tostring(v)
                elseif type(v) == "boolean" then
                    propsStr = propsStr .. k .. " = " .. tostring(v)
                end
            end
            propsStr = propsStr .. "}"

            table.insert(lines, "local " .. vn .. " = " .. varMap[comp.parent] .. ':add("' .. comp.class .. '", ' .. propsStr .. ")")
        end
    end

    table.insert(lines, "")
    return table.concat(lines, "\n")
end

-- ============================================================
-- Guardar/cargar diseños en XML
-- ============================================================
local DESIGNS_FILE = "novaeditor_designs.xml"

local function getDesignsXml(createIfMissing)
    local xml = xmlLoadFile(DESIGNS_FILE)
    if not xml and createIfMissing then
        xml = xmlCreateFile(DESIGNS_FILE, "designs")
        if xml then xmlSaveFile(xml) end
    end
    return xml
end

local function getSavedDesigns()
    local designs = {}
    local xml = getDesignsXml(false)
    if not xml then return designs end
    for _, node in ipairs(xmlNodeGetChildren(xml)) do
        if xmlNodeGetName(node) == "design" then
            table.insert(designs, {
                name = xmlNodeGetAttribute(node, "name") or "Sin nombre",
                date = xmlNodeGetAttribute(node, "date") or ""
            })
        end
    end
    xmlUnloadFile(xml)
    table.sort(designs, function(a, b) return a.name < b.name end)
    return designs
end

local function saveDesign(name, components)
    if not name or name == "" then return false end
    local xml = getDesignsXml(true)
    if not xml then return false end

    -- Eliminar diseño existente con el mismo nombre
    for _, node in ipairs(xmlNodeGetChildren(xml)) do
        if xmlNodeGetName(node) == "design" and xmlNodeGetAttribute(node, "name") == name then
            xmlDestroyNode(node)
            break
        end
    end

    local node = xmlCreateChild(xml, "design")
    xmlNodeSetAttribute(node, "name", name)
    xmlNodeSetAttribute(node, "date", os.date("%Y-%m-%d %H:%M"))
    xmlNodeSetValue(node, toJSON({ components = components }))
    xmlSaveFile(xml)
    xmlUnloadFile(xml)
    return true
end

local function loadDesign(name)
    if not name or name == "" then return nil end
    local xml = getDesignsXml(false)
    if not xml then return nil end

    local result = nil
    for _, node in ipairs(xmlNodeGetChildren(xml)) do
        if xmlNodeGetName(node) == "design" and xmlNodeGetAttribute(node, "name") == name then
            local raw = xmlNodeGetValue(node)
            local ok, payload = pcall(fromJSON, raw)
            if ok and payload and payload.components then
                result = payload.components
            end
            break
        end
    end
    xmlUnloadFile(xml)
    return result
end

-- ============================================================
-- Bridge handler
-- ============================================================
addEvent("onNovaEditorBridge", true)
addEventHandler("onNovaEditorBridge", root, function(jsonData)
    if not jsonData then return end
    local data = parseBridgeData(jsonData)
    if not data or not data.type then return end

    local t = data.type

    if t == "ready" then
        -- El editor JS está listo, no enviamos nada (los componentes se crean en JS)
        outputDebugString("[NovaEditor] Editor JS listo")

    elseif t == "getSavedDesigns" then
        sendToEditor({ type = "savedDesigns", designs = getSavedDesigns() })

    elseif t == "saveDesign" then
        local ok = saveDesign(data.name, data.components)
        if ok then
            sendToEditor({ type = "designSaved", name = data.name })
        else
            sendToEditor({ type = "notification", title = "Error", message = "Error al guardar", notificationType = "error" })
        end

    elseif t == "loadDesign" then
        local components = loadDesign(data.name)
        if components then
            sendToEditor({ type = "designLoaded", name = data.name, components = components })
        else
            sendToEditor({ type = "notification", title = "Error", message = "No se pudo cargar", notificationType = "error" })
        end

    elseif t == "getDesignCode" then
        local code = generateCode(data.components or {})
        sendToEditor({ type = "designCode", code = code })

    elseif t == "copyCode" then
        if data.code then setClipboard(data.code) end
    end
end)

addCommandHandler("novaeditor", function()
    execEditorJS("if (window.NovaEditor) { if (NovaEditor.isOpen()) { NovaEditor.close(); } else { NovaEditor.open(); } }")
    showCursor(true)
end)

addCommandHandler("ne", function()
    execEditorJS("if (window.NovaEditor) { if (NovaEditor.isOpen()) { NovaEditor.close(); } else { NovaEditor.open(); } }")
    showCursor(true)
    setTimer(clearChatBox, 2000, 1)
end)

outputDebugString("[NovaEditor] Editor client cargado (JS directo). Usa /novaeditor o /ne.")