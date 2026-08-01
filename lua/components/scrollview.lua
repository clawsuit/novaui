--[[
    NovaUI - ScrollView Component (Lua)
    Contenedor desplazable con barras de scroll personalizadas
]]

ElementManager.registerComponent("ScrollView", function(props)
    props = props or {}
    return UIElement:create("ScrollView", {
        direction = props.direction or "vertical", -- vertical, horizontal, both
        showScrollbar = props.showScrollbar ~= false,
        scrollbarStyle = props.scrollbarStyle or "thin", -- thin, thick, none
        scrollbarColor = props.scrollbarColor or nil,
        scrollSpeed = props.scrollSpeed or 1,
        smoothScroll = props.smoothScroll ~= false,
        inertia = props.inertia or false,
        overflow = props.overflow or "auto",
        maxHeight = props.maxHeight or nil,
        maxWidth = props.maxWidth or nil,
        className = props.className or "",
        style = props.style or {},
        visible = props.visible ~= false,
        x = props.x or nil,
        y = props.y or nil,
        width = props.width or "100%",
        height = props.height or "100%",
        position = props.position or nil,
        parent = props.parent or nil
    })
end)

outputDebugString("[NovaUI] ScrollView component loaded (Lua).")
