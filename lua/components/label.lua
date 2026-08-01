--[[
    NovaUI - Label Component (Lua)
    Texto con tamaños, colores, pesos, alineación
]]

ElementManager.registerComponent("Label", function(props)
    props = props or {}
    return UIElement:create("Label", {
        text = props.text or "",
        size = props.size or "base", -- xs, sm, base, md, lg, xl, 2xl, 3xl, 4xl
        weight = props.weight or "normal", -- thin, light, normal, medium, semibold, bold, black
        color = props.color or "text", -- text, secondary, muted, primary, success, warning, danger
        align = props.align or "left", -- left, center, right
        transform = props.transform or "none", -- none, uppercase, lowercase, capitalize
        truncate = props.truncate or false,
        maxLines = props.maxLines or nil,
        letterSpacing = props.letterSpacing or "normal",
        lineHeight = props.lineHeight or "normal",
        html = props.html or false,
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

outputDebugString("[NovaUI] Label component loaded (Lua).")
