--[[
    NovaUI - Tooltip Component (Lua)
    Tooltips con posiciones, animaciones, themes
]]

ElementManager.registerComponent("Tooltip", function(props)
    props = props or {}
    return UIElement:create("Tooltip", {
        content = props.content or "",
        position = props.position or "top", -- top, bottom, left, right
        delay = props.delay or 200,
        trigger = props.trigger or "hover", -- hover, click, focus
        variant = props.variant or "default",
        showArrow = props.showArrow ~= false,
        animation = props.animation or "fade",
        animationDuration = props.animationDuration or 150,
        maxWidth = props.maxWidth or 200,
        className = props.className or "",
        style = props.style or {},
        visible = props.visible or false,
        x = props.x or nil,
        y = props.y or nil,
        width = props.width or nil,
        height = props.height or nil,
        position = props.position or nil,
        parent = props.parent or nil
    })
end)

outputDebugString("[NovaUI] Tooltip component loaded (Lua).")
