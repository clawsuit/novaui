--[[
    NovaUI - Panel Component (Lua)
    Contenedor flexible con padding, sombra, bordes redondeados
]]

ElementManager.registerComponent("Panel", function(props)
    props = props or {}
    return UIElement:create("Panel", {
        padding = props.padding or "16px",
        margin = props.margin or "0px",
        elevation = props.elevation or 1,
        variant = props.variant or "default", -- default, elevated, outlined, glass
        radius = props.radius or "12px",
        background = props.background or nil,
        width = props.width or "100%",
        height = props.height or "auto",
        minWidth = props.minWidth or nil,
        minHeight = props.minHeight or nil,
        display = props.display or "block", -- block, flex, grid
        direction = props.direction or "row",
        wrap = props.wrap or false,
        align = props.align or "start",
        justify = props.justify or "start",
        gap = props.gap or "0px",
        overflow = props.overflow or "visible",
        className = props.className or "",
        style = props.style or {},
        visible = props.visible ~= false,
        x = props.x or nil,
        y = props.y or nil,
        position = props.position or nil,
        parent = props.parent or nil
    })
end)

outputDebugString("[NovaUI] Panel component loaded (Lua).")
