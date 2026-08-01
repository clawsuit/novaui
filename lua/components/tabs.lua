--[[
    NovaUI - Tabs Component (Lua)
    Pestañas con contenido, variantes, animaciones
]]

ElementManager.registerComponent("Tabs", function(props)
    props = props or {}
    return UIElement:create("Tabs", {
        tabs = props.tabs or {},
        activeTab = props.activeTab or nil,
        defaultTab = props.defaultTab or 0,
        variant = props.variant or "default", -- default, underlined, pills, bordered, boxed
        color = props.color or "primary",
        size = props.size or "md",
        fullWidth = props.fullWidth or false,
        animated = props.animated ~= false,
        animation = props.animation or "fade",
        closable = props.closable or false,
        addable = props.addable or false,
        placement = props.placement or "top", -- top, bottom, left, right
        className = props.className or "",
        style = props.style or {},
        visible = props.visible ~= false,
        x = props.x or nil,
        y = props.y or nil,
        width = props.width or "100%",
        height = props.height or nil,
        position = props.position or nil,
        parent = props.parent or nil
    })
end)

outputDebugString("[NovaUI] Tabs component loaded (Lua).")
