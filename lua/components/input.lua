--[[
    NovaUI - Input Component (Lua)
    Campos de texto, password, number, search, textarea con validación
]]

ElementManager.registerComponent("Input", function(props)
    props = props or {}
    return UIElement:create("Input", {
        type = props.type or "text", -- text, password, number, email, search, textarea
        value = props.value or "",
        placeholder = props.placeholder or "",
        label = props.label or "",
        helpText = props.helpText or "",
        errorText = props.errorText or "",
        disabled = props.disabled or false,
        readonly = props.readonly or false,
        required = props.required or false,
        minLength = props.minLength or nil,
        maxLength = props.maxLength or nil,
        min = props.min or nil,
        max = props.max or nil,
        step = props.step or nil,
        pattern = props.pattern or nil,
        size = props.size or "md", -- sm, md, lg
        variant = props.variant or "default", -- default, filled, flushed, glass
        icon = props.icon or nil,
        iconPosition = props.iconPosition or "left",
        clearable = props.clearable or false,
        showPasswordToggle = props.showPasswordToggle or false,
        autoComplete = props.autoComplete or "off",
        spellCheck = props.spellCheck or false,
        rows = props.rows or 3, -- for textarea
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

outputDebugString("[NovaUI] Input component loaded (Lua).")
