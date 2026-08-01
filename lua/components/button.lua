--[[
    NovaUI - Button Component (Lua)
    Botón con variantes, tamaños, ripple, iconos, loading
]]

ElementManager.registerComponent("Button", function(props)
    props = props or {}
    return UIElement:create("Button", {
        text = props.text or "Button",
        variant = props.variant or "default", -- default, secondary, ghost, danger, success, warning, outline
        size = props.size or "md", -- sm, md, lg
        icon = props.icon or nil,
        iconPosition = props.iconPosition or "left",
        ripple = props.ripple ~= false,
        loading = props.loading or false,
        disabled = props.disabled or false,
        fullWidth = props.fullWidth or false,
        rounded = props.rounded or false,
        onClick = props.onClick or nil,
        className = props.className or "",
        style = props.style or {},
        visible = props.visible ~= false,
        tooltip = props.tooltip or nil,
        hotkey = props.hotkey or nil,
        x = props.x or nil,
        y = props.y or nil,
        width = props.width or nil,
        height = props.height or nil,
        position = props.position or nil,
        parent = props.parent or nil
    })
end)

outputDebugString("[NovaUI] Button component loaded (Lua).")
