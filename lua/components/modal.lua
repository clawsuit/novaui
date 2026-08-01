--[[
    NovaUI - Modal Component (Lua)
    Diálogo modal con backdrop, animaciones, header/footer, confirm/cancel
]]

ElementManager.registerComponent("Modal", function(props)
    props = props or {}
    return UIElement:create("Modal", {
        title = props.title or "Modal",
        content = props.content or "",
        showFooter = props.showFooter ~= false,
        footerContent = props.footerContent or nil,
        confirmText = props.confirmText or "Confirm",
        cancelText = props.cancelText or "Cancel",
        showConfirm = props.showConfirm ~= false,
        showCancel = props.showCancel ~= false,
        confirmVariant = props.confirmVariant or "primary",
        cancelVariant = props.cancelVariant or "ghost",
        size = props.size or "md",
        closable = props.closable ~= false,
        closeOnOverlay = props.closeOnOverlay ~= false,
        closeOnEsc = props.closeOnEsc ~= false,
        showCloseButton = props.showCloseButton ~= false,
        animation = props.animation or "scaleIn",
        animationDuration = props.animationDuration or 200,
        backdrop = props.backdrop ~= false,
        backdropBlur = props.backdropBlur or false,
        centered = props.centered ~= false,
        scrollable = props.scrollable or false,
        draggable = props.draggable or false,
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

outputDebugString("[NovaUI] Modal component loaded (Lua).")
