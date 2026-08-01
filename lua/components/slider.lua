--[[
    NovaUI - Slider Component (Lua)
    Barra deslizante con rango, pasos, colores, tooltip
]]

ElementManager.registerComponent("Slider", function(props)
    props = props or {}
    return UIElement:create("Slider", {
        value = props.value or 0,
        min = props.min or 0,
        max = props.max or 100,
        step = props.step or 1,
        defaultValue = props.defaultValue or nil,
        label = props.label or "",
        showValue = props.showValue ~= false,
        showTooltip = props.showTooltip or false,
        showTicks = props.showTicks or false,
        tickCount = props.tickCount or 10,
        orientation = props.orientation or "horizontal",
        color = props.color or "primary",
        size = props.size or "md",
        disabled = props.disabled or false,
        range = props.range or false,
        valueEnd = props.valueEnd or 100,
        marks = props.marks or {},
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

outputDebugString("[NovaUI] Slider component loaded (Lua).")
