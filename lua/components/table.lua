--[[
    NovaUI - Table Component (Lua)
    Tabla de datos con columnas, sorting, selección, paginación
]]

ElementManager.registerComponent("Table", function(props)
    props = props or {}
    return UIElement:create("Table", {
        columns = props.columns or {},
        data = props.data or {},
        sortable = props.sortable or false,
        selectable = props.selectable or false,
        selectionMode = props.selectionMode or "single",
        pagination = props.pagination or false,
        pageSize = props.pageSize or 25,
        currentPage = props.currentPage or 1,
        showHeader = props.showHeader ~= false,
        striped = props.striped or false,
        hoverable = props.hoverable or false,
        bordered = props.bordered or false,
        compact = props.compact or false,
        variant = props.variant or "default",
        emptyText = props.emptyText or "No data available",
        loading = props.loading or false,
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

outputDebugString("[NovaUI] Table component loaded (Lua).")
