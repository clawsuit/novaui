--[[
    NovaUI - Switch Component (Lua)
    Toggle switch con colores, tamaños, label
]]

ElementManager.registerComponent("Switch", function(props)
    props = props or {}
    return UIElement:create("Switch", {
        checked = props.checked or false,
        label = props.label or "",
        disabled = props.disabled or false,
        color = props.color or "primary",
        size = props.size or "md",
        labelPosition = props.labelPosition or "right",
        showLabel = props.showLabel ~= false,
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

outputDebugString("[NovaUI] Switch component loaded (Lua).")
