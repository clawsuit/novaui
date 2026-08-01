--[[
    NovaUI - Progress Component (Lua)
]]

local Progress = {}

function Progress.create(props)
    local defaults = {
        value = 0,
        max = 100,
        variant = "default",
        size = "md",
        showLabel = true,
        striped = false,
        animated = false
    }
    for k, v in pairs(defaults) do
        if props[k] == nil then props[k] = v end
    end
    return exportsCreate("Progress", props)
end

ElementManager.registerComponent("Progress", Progress.create)

