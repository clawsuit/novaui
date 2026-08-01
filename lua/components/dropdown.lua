--[[
    NovaUI - Dropdown Component (Lua)
    Menú desplegable con opciones, búsqueda, múltiple selección
]]

ElementManager.registerComponent("Dropdown", function(props)
    props = props or {}
    return UIElement:create("Dropdown", {
        options = props.options or {},
        value = props.value or "",
        placeholder = props.placeholder or "Select...",
        label = props.label or "",
        multiple = props.multiple or false,
        searchable = props.searchable or false,
        clearable = props.clearable or false,
        disabled = props.disabled or false,
        size = props.size or "md",
        variant = props.variant or "default",
        placement = props.placement or "bottom", -- bottom, top
        maxHeight = props.maxHeight or 200,
        className = props.className or "",
        style = props.style or {},
        visible = props.visible ~= false,
        x = props.x or nil,
        y = props.y or nil,
        width = props.width or nil,
        height = props.height or nil,
        position = props.position or nil,
        parent = props.parent or nil
    })
end)

outputDebugString("[NovaUI] Dropdown component loaded (Lua).")
