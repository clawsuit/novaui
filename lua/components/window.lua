--[[
    NovaUI - Window Component (Lua)
    Ventana draggable, resizable con título, minimizar, maximizar, cerrar
]]

ElementManager.registerComponent("Window", function(props)
    props = props or {}
    return UIElement:create("Window", {
        title = props.title or "Window",
        icon = props.icon or nil,
        size = props.size or {800, 500},
        minSize = props.minSize or {400, 300},
        maxSize = props.maxSize or nil,
        position = props.position or {"center", "center"},
        resizable = props.resizable ~= false,
        draggable = props.draggable ~= false,
        closable = props.closable ~= false,
        minimizable = props.minimizable ~= false,
        maximizable = props.maximizable ~= false,
        showHeader = props.showHeader ~= false,
        showFooter = props.showFooter or false,
        modal = props.modal or false,
        backdrop = props.backdrop or false,
        backdropBlur = props.backdropBlur or false,
        closeOnOverlay = props.closeOnOverlay or false,
        closeOnEsc = props.closeOnEsc or false,
        animation = props.animation or "scaleIn",
        animationDuration = props.animationDuration or 200,
        scrollable = props.scrollable or false,
        transparent = props.transparent or false,
        glassEffect = props.glassEffect or false,
        className = props.className or "",
        style = props.style or {},
        visible = props.visible ~= false,
        x = props.x or nil,
        y = props.y or nil,
        width = props.width or nil,
        height = props.height or nil,
        parent = props.parent or nil
    })
end)

outputDebugString("[NovaUI] Window component loaded (Lua).")
