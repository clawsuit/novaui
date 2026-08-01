--[[
    NovaUI - Notification Component (Lua)
    Toast/notificación con variantes, duración, animaciones, cola
]]

ElementManager.registerComponent("Notification", function(props)
    props = props or {}
    return UIElement:create("Notification", {
        title = props.title or "",
        message = props.message or "",
        variant = props.variant or "info", -- info, success, warning, danger
        position = props.position or "topRight", -- topRight, topLeft, bottomRight, bottomLeft, topCenter, bottomCenter
        duration = props.duration or 3000,
        closable = props.closable ~= false,
        showIcon = props.showIcon ~= false,
        icon = props.icon or nil,
        animation = props.animation or "slideInRight",
        animationOut = props.animationOut or "slideOutRight",
        action = props.action or nil,
        actionText = props.actionText or "",
        queue = props.queue ~= false,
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

outputDebugString("[NovaUI] Notification component loaded (Lua).")
