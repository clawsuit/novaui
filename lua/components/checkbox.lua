--[[
    NovaUI - Checkbox Component (Lua)
    Caja de selección con label, estados, colores
]]

ElementManager.registerComponent("Checkbox", function(props)
    props = props or {}
    return UIElement:create("Checkbox", {
        checked = props.checked or false,
        label = props.label or "",
        value = props.value or "",
        disabled = props.disabled or false,
        indeterminate = props.indeterminate or false,
        color = props.color or "primary",
        size = props.size or "md",
        variant = props.variant or "default",
        labelPosition = props.labelPosition or "right",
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

outputDebugString("[NovaUI] Checkbox component loaded (Lua).")
