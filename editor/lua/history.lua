--[[
    NovaEditor - History System (Undo/Redo)
    Registra estados del arbol de componentes para deshacer/rehacer
]]

EditorHistory = {}
EditorHistory.__index = EditorHistory

function EditorHistory:new()
    local self = setmetatable({}, EditorHistory)
    self.states = {}
    self.currentIndex = -1
    self.maxStates = 50
    return self
end

function EditorHistory:push(state)
    -- Eliminar estados futuros si estamos en medio
    if self.currentIndex < #self.states - 1 then
        for i = #self.states, self.currentIndex + 2, -1 do
            table.remove(self.states, i)
        end
    end
    
    -- Agregar nuevo estado
    table.insert(self.states, self:_cloneState(state))
    
    -- Limitar tamaño maximo
    if #self.states > self.maxStates then
        table.remove(self.states, 1)
    end
    
    self.currentIndex = #self.states - 1
end

function EditorHistory:undo()
    if self.currentIndex > 0 then
        self.currentIndex = self.currentIndex - 1
        return self:_cloneState(self.states[self.currentIndex + 1])
    end
    return nil
end

function EditorHistory:redo()
    if self.currentIndex < #self.states - 1 then
        self.currentIndex = self.currentIndex + 1
        return self:_cloneState(self.states[self.currentIndex + 1])
    end
    return nil
end

function EditorHistory:canUndo()
    return self.currentIndex > 0
end

function EditorHistory:canRedo()
    return self.currentIndex < #self.states - 1
end

function EditorHistory:_cloneState(state)
    return self:_deepCopy(state)
end

function EditorHistory:_deepCopy(obj)
    if type(obj) ~= "table" then return obj end
    local copy = {}
    for k, v in pairs(obj) do
        copy[k] = self:_deepCopy(v)
    end
    return copy
end

function EditorHistory:clear()
    self.states = {}
    self.currentIndex = -1
end

function EditorHistory:getCurrentState()
    if self.currentIndex >= 0 and self.currentIndex < #self.states then
        return self:_cloneState(self.states[self.currentIndex + 1])
    end
    return nil
end
