--[[
    NovaUI - Card Component (Lua)
    Tarjeta con imagen, título, subtítulo, footer, hover effects
]]

ElementManager.registerComponent("Card", function(props)
    props = props or {}
    return UIElement:create("Card", {
        title = props.title or "",
        subtitle = props.subtitle or "",
        content = props.content or "",
        image = props.image or nil,
        imagePosition = props.imagePosition or "top",
        elevation = props.elevation or 1,
        variant = props.variant or "elevated",
        radius = props.radius or "12px",
        padding = props.padding or "16px",
        hoverable = props.hoverable or false,
        clickable = props.clickable or false,
        showFooter = props.showFooter or false,
        footerContent = props.footerContent or "",
        className = props.className or "",
        style = props.style or {},
        visible = props.visible ~= false,
        x = props.x or nil,
        y = props.y or nil,
        width = props.width or "100%",
        height = props.height or "auto",
        position = props.position or nil,
        parent = props.parent or nil
    })
end)

outputDebugString("[NovaUI] Card component loaded (Lua).")
