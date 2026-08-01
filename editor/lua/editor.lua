--[[
    NovaEditor - Editor Manager v3.1
    Crea COMPONENTES NovaUI REALES sincronizados con el editor.
    El editor visual muestra las superposiciones de seleccion/manipulacion,
    mientras que los componentes reales se renderizan en el browser de la UI.
]]

EditorManager = {}
EditorManager.__index = EditorManager

local DESIGNS_FILE = "novaeditor_designs.xml"

-- Props que deben ser eliminadas antes de pasar a NovaUI.create
-- porque usamos x, y, width, height en su lugar
local PROPS_TO_REMOVE = {
    size = true,
    position = true
}

function EditorManager:new()
    local self = setmetatable({}, EditorManager)
    self.components = {}
    self.novauiElements = {}  -- editorId -> NovaUI element (UIElement object)
    self.componentCounter = 0
    self.zIndexCounter = 1
    self.history = EditorHistory:new()
    self.modified = false
    return self
end

function EditorManager:getComponent(id)
    return self.components[id]
end

function EditorManager:getComponentsArray()
    local list = {}
    for _, comp in pairs(self.components) do
        table.insert(list, self:_serializeComponent(comp))
    end
    table.sort(list, function(a, b)
        return (a.zIndex or 0) < (b.zIndex or 0)
    end)
    return list
end

function EditorManager:_serializeComponent(comp)
    return {
        id = comp.id,
        class = comp.class,
        props = self:_deepCopy(comp.props),
        zIndex = comp.zIndex or 1,
        parent = comp.parent,
        children = self:_deepCopy(comp.children or {})
    }
end

-- Limpia props incompatibles para NovaUI.create
function EditorManager:_cleanPropsForNovaUI(props)
    local cleaned = self:_deepCopy(props)
    for k in pairs(PROPS_TO_REMOVE) do
        cleaned[k] = nil
    end
    return cleaned
end

-- Crea un componente real de NovaUI a partir de los datos del editor
function EditorManager:_createNovaUIElement(comp)
    if not comp or not comp.class then return nil end

    local cleanedProps = self:_cleanPropsForNovaUI(comp.props)

    -- Crear el componente real via NovaUI API
    local novauiElement = NovaUI.create(comp.class, cleanedProps)
    if not novauiElement then
        outputDebugString("[NovaEditor] Error al crear NovaUI: " .. comp.class, 2)
        return nil
    end

    -- Establecer z-index
    if comp.zIndex then
        NovaUI.setProperty(novauiElement, "zindex", comp.zIndex)
    end

    -- Si tiene padre, establecer parent-child
    if comp.parent and self.novauiElements[comp.parent] then
        local parentElement = self.novauiElements[comp.parent]
        if parentElement then
            ElementManager.setParent(novauiElement.__id, parentElement.__id)
        end
    end

    self.novauiElements[comp.id] = novauiElement
    return novauiElement
end

-- Destruye un componente real de NovaUI
function EditorManager:_destroyNovaUIElement(compId)
    local novauiElement = self.novauiElements[compId]
    if not novauiElement then return end

    -- Destruir hijos primero
    local comp = self.components[compId]
    if comp and comp.children then
        for _, childId in ipairs(comp.children) do
            self:_destroyNovaUIElement(childId)
        end
    end

    NovaUI.destroy(novauiElement)
    self.novauiElements[compId] = nil
end

-- Sincroniza todos los componentes: destruye y recrea todos los NovaUI elements
function EditorManager:_syncAllNovaUIElements()
    -- Destruir todos los NovaUI elements actuales
    for id, _ in pairs(self.novauiElements) do
        local novauiElement = self.novauiElements[id]
        if novauiElement then
            NovaUI.destroy(novauiElement)
        end
    end
    self.novauiElements = {}

    -- Recrear en orden de zIndex (primero los de menor zIndex = fondo)
    local ordered = {}
    for _, comp in pairs(self.components) do
        table.insert(ordered, comp)
    end
    table.sort(ordered, function(a, b)
        return (a.zIndex or 0) < (b.zIndex or 0)
    end)

    for _, comp in ipairs(ordered) do
        self:_createNovaUIElement(comp)
    end
end

function EditorManager:addComponentFromEditor(class, props, parentId)
    props = props or {}

    local defProps = ComponentProps.getDefaultProps(class) or {}
    local finalProps = {}
    for k, v in pairs(defProps) do finalProps[k] = v end
    for k, v in pairs(props) do finalProps[k] = v end

    finalProps.x = tonumber(finalProps.x) or 50
    finalProps.y = tonumber(finalProps.y) or 50
    finalProps.width = tonumber(finalProps.width) or 120
    finalProps.height = tonumber(finalProps.height) or 40

    self.componentCounter = self.componentCounter + 1
    local compId = "ne_" .. self.componentCounter
    local zIndex = self.zIndexCounter
    self.zIndexCounter = self.zIndexCounter + 1

    local comp = {
        id = compId,
        class = class,
        props = finalProps,
        zIndex = zIndex,
        children = {},
        parent = parentId
    }

    if parentId and self.components[parentId] then
        table.insert(self.components[parentId].children, compId)
    end

    self.components[compId] = comp

    -- Crear el componente real de NovaUI
    self:_createNovaUIElement(comp)

    self.modified = true
    self:_saveState()
    outputDebugString("[NovaEditor] + " .. class .. " (" .. compId .. ")" .. (parentId and " -> parent: " .. parentId or ""))
    return self:_serializeComponent(comp)
end

function EditorManager:updateProperty(compId, key, value)
    local comp = self.components[compId]
    if not comp then return false end

    if key == "x" or key == "y" or key == "width" or key == "height" then
        value = tonumber(value)
        if not value then return false end
    end

    comp.props[key] = value

    -- Actualizar el componente real de NovaUI
    local novauiElement = self.novauiElements[compId]
    if novauiElement then
        NovaUI.setProperty(novauiElement, key, value)
    end

    self.modified = true
    self:_saveState()
    return true
end

function EditorManager:updateLayout(compId, x, y, width, height)
    local comp = self.components[compId]
    if not comp then return false end

    if x ~= nil then comp.props.x = tonumber(x) or comp.props.x end
    if y ~= nil then comp.props.y = tonumber(y) or comp.props.y end
    if width ~= nil then comp.props.width = math.max(20, tonumber(width) or comp.props.width) end
    if height ~= nil then comp.props.height = math.max(20, tonumber(height) or comp.props.height) end

    -- Actualizar el componente real de NovaUI
    local novauiElement = self.novauiElements[compId]
    if novauiElement then
        NovaUI.setProperty(novauiElement, "x", comp.props.x)
        NovaUI.setProperty(novauiElement, "y", comp.props.y)
        NovaUI.setProperty(novauiElement, "width", comp.props.width)
        NovaUI.setProperty(novauiElement, "height", comp.props.height)
    end

    self.modified = true
    self:_saveState()
    return true
end

function EditorManager:removeComponent(compId)
    local comp = self.components[compId]
    if not comp then return false end

    local function removeChildren(children)
        for _, childId in ipairs(children or {}) do
            local child = self.components[childId]
            if child then
                removeChildren(child.children)
                -- Destruir NovaUI element del hijo
                self:_destroyNovaUIElement(childId)
                self.components[childId] = nil
            end
        end
    end

    removeChildren(comp.children)
    -- Destruir NovaUI element del componente
    self:_destroyNovaUIElement(compId)
    self.components[compId] = nil
    self.modified = true
    self:_saveState()
    return true
end

function EditorManager:duplicateComponent(compId)
    local comp = self.components[compId]
    if not comp then return nil end

    local newProps = self:_deepCopy(comp.props)
    newProps.x = (newProps.x or 0) + 20
    newProps.y = (newProps.y or 0) + 20

    return self:addComponentFromEditor(comp.class, newProps)
end

function EditorManager:bringToFront(compId)
    local comp = self.components[compId]
    if not comp then return false end
    comp.zIndex = self.zIndexCounter
    self.zIndexCounter = self.zIndexCounter + 1

    -- Actualizar z-index en el componente real
    local novauiElement = self.novauiElements[compId]
    if novauiElement then
        NovaUI.setProperty(novauiElement, "zindex", comp.zIndex)
    end

    self.modified = true
    self:_saveState()
    return true
end

function EditorManager:sendToBack(compId)
    local comp = self.components[compId]
    if not comp then return false end

    local minZ = 1
    for _, c in pairs(self.components) do
        if c.zIndex and c.zIndex < minZ then minZ = c.zIndex end
    end
    comp.zIndex = minZ - 1

    -- Actualizar z-index en el componente real
    local novauiElement = self.novauiElements[compId]
    if novauiElement then
        NovaUI.setProperty(novauiElement, "zindex", comp.zIndex)
    end

    self.modified = true
    self:_saveState()
    return true
end

function EditorManager:clearDesign()
    -- Destruir todos los componentes reales de NovaUI
    for id, _ in pairs(self.novauiElements) do
        local novauiElement = self.novauiElements[id]
        if novauiElement then
            NovaUI.destroy(novauiElement)
        end
    end
    self.novauiElements = {}
    self.components = {}
    self.componentCounter = 0
    self.zIndexCounter = 1
    self.modified = false
    self:_saveState()
end

function EditorManager:undo()
    local state = self.history:undo()
    if state then
        self:_restoreState(state)
        return true
    end
    return false
end

function EditorManager:redo()
    local state = self.history:redo()
    if state then
        self:_restoreState(state)
        return true
    end
    return false
end

function EditorManager:_saveState()
    local state = {}
    for id, comp in pairs(self.components) do
        state[id] = {
            id = comp.id,
            class = comp.class,
            props = self:_deepCopy(comp.props),
            zIndex = comp.zIndex,
            children = self:_deepCopy(comp.children or {}),
            parent = comp.parent
        }
    end
    state.__counter = self.componentCounter
    state.__zIndex = self.zIndexCounter
    self.history:push(state)
end

function EditorManager:_restoreState(stateData)
    -- Destruir todos los NovaUI elements actuales
    for id, _ in pairs(self.novauiElements) do
        local novauiElement = self.novauiElements[id]
        if novauiElement then
            NovaUI.destroy(novauiElement)
        end
    end
    self.novauiElements = {}
    self.components = {}
    self.componentCounter = stateData.__counter or 0
    self.zIndexCounter = stateData.__zIndex or 1

    for id, cd in pairs(stateData) do
        if type(id) == "string" and id:sub(1, 1) ~= "_" then
            self.components[id] = {
                id = cd.id,
                class = cd.class,
                props = self:_deepCopy(cd.props),
                zIndex = cd.zIndex or 1,
                children = self:_deepCopy(cd.children or {}),
                parent = cd.parent
            }
        end
    end

    -- Recrear todos los NovaUI elements desde el estado restaurado
    local ordered = {}
    for _, comp in pairs(self.components) do
        table.insert(ordered, comp)
    end
    table.sort(ordered, function(a, b)
        return (a.zIndex or 0) < (b.zIndex or 0)
    end)
    for _, comp in ipairs(ordered) do
        self:_createNovaUIElement(comp)
    end

    self.modified = true
end

function EditorManager:generateCode()
    local lines = {}
    table.insert(lines, "--[[")
    table.insert(lines, "    Diseno generado con NovaEditor")
    table.insert(lines, "    Requiere: novaui resource")
    table.insert(lines, "    Modo de uso:")
    table.insert(lines, "        1. Asegurate de que el resource novaui este iniciado")
    table.insert(lines, "        2. loadstring(exports.novaui:novaui_importOOP())()")
    table.insert(lines, "        3. Copiar y ejecutar el codigo debajo")
    table.insert(lines, "]]")
    table.insert(lines, "")

    local orderedIds = {}
    for id, _ in pairs(self.components) do
        table.insert(orderedIds, id)
    end
    table.sort(orderedIds, function(a, b)
        local za = self.components[a] and self.components[a].zIndex or 0
        local zb = self.components[b] and self.components[b].zIndex or 0
        if za == zb then return a < b end
        return za < zb
    end)

    if #orderedIds == 0 then
        table.insert(lines, "-- No hay componentes")
        return table.concat(lines, "\n")
    end

    local varMap = {}
    local varCounter = {}

    for _, id in ipairs(orderedIds) do
        local comp = self.components[id]
        if comp and not comp.parent then
            varCounter[comp.class] = (varCounter[comp.class] or 0) + 1
            local vn = comp.class:lower() .. "_" .. varCounter[comp.class]
            varMap[id] = vn
            table.insert(lines, "local " .. vn .. " = NovaUI." .. comp.class .. "(" .. self:_propsToString(comp.props, 1) .. ")")
        end
    end

    for _, id in ipairs(orderedIds) do
        local comp = self.components[id]
        if comp and comp.parent then
            varCounter[comp.class] = (varCounter[comp.class] or 0) + 1
            local vn = comp.class:lower() .. "_" .. varCounter[comp.class]
            varMap[id] = vn

            if varMap[comp.parent] then
                table.insert(lines, "local " .. vn .. " = " .. varMap[comp.parent] .. ":add(\"" .. comp.class .. "\", " .. self:_propsToString(comp.props, 1) .. ")")
            end
        end
    end

    table.insert(lines, "")
    table.insert(lines, "-- Eventos (personalizar)")
    if #orderedIds > 0 and varMap[orderedIds[1]] then
        table.insert(lines, "-- " .. varMap[orderedIds[1]] .. ':on("click", function()')
        table.insert(lines, '--     outputChatBox("Click!")')
        table.insert(lines, "-- end)")
    end
    table.insert(lines, "")
    return table.concat(lines, "\n")
end

function EditorManager:_propsToString(props, indent)
    indent = indent or 0
    local is = string.rep("    ", indent)
    local parts = { "{" }
    local keys = {}
    for k in pairs(props) do table.insert(keys, k) end
    table.sort(keys)

    local first = true
    for _, k in ipairs(keys) do
        local v = props[k]
        if v ~= nil then
            if not first then table.insert(parts, ",") end
            first = false
            table.insert(parts, "\n" .. is .. "    " .. tostring(k) .. " = " .. self:_valueToString(v, indent + 1))
        end
    end
    table.insert(parts, "\n" .. is .. "}")
    return table.concat(parts)
end

function EditorManager:_valueToString(value, indent)
    local t = type(value)
    if t == "string" then return "\"" .. value:gsub("\\", "\\\\"):gsub("\"", "\\\"") .. "\""
    elseif t == "number" then return tostring(value)
    elseif t == "boolean" then return value and "true" or "false"
    elseif t == "table" then
        local isArray = true
        local maxKey = 0
        for k in pairs(value) do
            if type(k) ~= "number" or k <= 0 then isArray = false end
            if type(k) == "number" and k > maxKey then maxKey = k end
        end
        if isArray and maxKey > 0 then
            local parts = { "{" }
            for i = 1, maxKey do
                if value[i] ~= nil then
                    if i > 1 then table.insert(parts, ", ") end
                    table.insert(parts, self:_valueToString(value[i], indent + 1))
                end
            end
            table.insert(parts, "}")
            return table.concat(parts)
        else
            return self:_propsToString(value, indent)
        end
    end
    return "nil"
end

function EditorManager:_deepCopy(obj)
    if type(obj) ~= "table" then return obj end
    local copy = {}
    for k, v in pairs(obj) do copy[k] = self:_deepCopy(v) end
    return copy
end

function EditorManager:_getDesignsXml(createIfMissing)
    local xml = xmlLoadFile(DESIGNS_FILE)
    if not xml and createIfMissing then
        xml = xmlCreateFile(DESIGNS_FILE, "designs")
        if xml then xmlSaveFile(xml) end
    end
    return xml
end

function EditorManager:getSavedDesigns()
    local designs = {}
    local xml = self:_getDesignsXml(false)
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

function EditorManager:saveDesign(name)
    if not name or name == "" then return false, "Nombre invalido" end

    local xml = self:_getDesignsXml(true)
    if not xml then return false, "No se pudo abrir archivo de disenos" end

    for _, node in ipairs(xmlNodeGetChildren(xml)) do
        if xmlNodeGetName(node) == "design" and xmlNodeGetAttribute(node, "name") == name then
            xmlDestroyNode(node)
            break
        end
    end

    local node = xmlCreateChild(xml, "design")
    xmlNodeSetAttribute(node, "name", name)
    xmlNodeSetAttribute(node, "date", os.date("%Y-%m-%d %H:%M"))

    local payload = {
        components = self:getComponentsArray(),
        counter = self.componentCounter,
        zIndex = self.zIndexCounter
    }
    xmlNodeSetValue(node, toJSON(payload))

    xmlSaveFile(xml)
    xmlUnloadFile(xml)
    return true
end

function EditorManager:loadDesign(name)
    if not name or name == "" then return false end

    local xml = self:_getDesignsXml(false)
    if not xml then return false end

    local found = false
    for _, node in ipairs(xmlNodeGetChildren(xml)) do
        if xmlNodeGetName(node) == "design" and xmlNodeGetAttribute(node, "name") == name then
            local raw = xmlNodeGetValue(node)
            local ok, payload = pcall(fromJSON, raw)
            if ok and payload and payload.components then
                self:clearDesign()
                self.componentCounter = payload.counter or 0
                self.zIndexCounter = payload.zIndex or 1

                -- Primero restaurar datos
                for _, cd in ipairs(payload.components) do
                    self.components[cd.id] = {
                        id = cd.id,
                        class = cd.class,
                        props = self:_deepCopy(cd.props or {}),
                        zIndex = cd.zIndex or 1,
                        children = self:_deepCopy(cd.children or {}),
                        parent = cd.parent
                    }
                    local num = tonumber((cd.id or ""):match("ne_(%d+)"))
                    if num and num > self.componentCounter then
                        self.componentCounter = num
                    end
                end

                -- Luego crear NovaUI elements en orden de zIndex
                local ordered = {}
                for _, comp in pairs(self.components) do
                    table.insert(ordered, comp)
                end
                table.sort(ordered, function(a, b)
                    return (a.zIndex or 0) < (b.zIndex or 0)
                end)
                for _, comp in ipairs(ordered) do
                    self:_createNovaUIElement(comp)
                end

                self:_saveState()
                found = true
            end
            break
        end
    end

    xmlUnloadFile(xml)
    return found
end

-- Instancia global
editor = EditorManager:new()

function novaeditor_getDesignCode()
    if editor then return editor:generateCode() end
    return ""
end

function novaeditor_getDesignTree()
    if editor then return editor:getComponentsArray() end
    return {}
end

function novaeditor_loadDesign(treeData)
    if not editor then editor = EditorManager:new() end
    editor:clearDesign()
    for _, cd in ipairs(treeData or {}) do
        editor:addComponentFromEditor(cd.class, cd.props)
    end
end

outputDebugString("[NovaEditor] Editor Manager v3.1 - Crea componentes NovaUI reales sincronizados.")