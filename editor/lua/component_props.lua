--[[
    NovaEditor - Component Property Definitions
    Define las propiedades editables de cada componente con sus tipos, defaults y categorias
]]

ComponentProps = {}

local CAT = { BASIC = "Basico", APPEARANCE = "Apariencia", BEHAVIOR = "Comportamiento", SIZE = "Tamano y Posicion", STYLE = "Estilo", DATA = "Datos" }
local T = { TEXT = "text", NUMBER = "number", BOOLEAN = "boolean", SELECT = "select", TEXTAREA = "textarea", SLIDER = "slider", POSITION = "position" }

function ComponentProps.getDef(name)
    return ComponentProps.definitions[name]
end

function ComponentProps.getDefaultProps(name)
    local def = ComponentProps.definitions[name]
    if def then
        local props = {}
        for k, v in pairs(def.defaultProps) do props[k] = v end
        return props
    end
    return {}
end

ComponentProps.definitions = {
    Window = {
        icon = "W", category = "Contenedores", description = "Ventana con titulo, draggable, resizable",
        canBeParent = true,
        defaultProps = { title = "Ventana", size = {800, 500}, position = {"center", "center"}, resizable = true, draggable = true, closable = true, minimizable = true, maximizable = true, scrollable = false, animation = "scaleIn", transparent = false, glassEffect = false },
        props = {
            { key = "title", label = "Titulo", type = T.TEXT, category = CAT.BASIC },
            { key = "size", label = "Tamano", type = T.POSITION, category = CAT.SIZE, fields = {{key=1,label="Ancho"},{key=2,label="Alto"}} },
            { key = "resizable", label = "Redimensionable", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "draggable", label = "Arrastrable", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "closable", label = "Cerrar", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "minimizable", label = "Minimizar", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "maximizable", label = "Maximizar", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "scrollable", label = "Scrollable", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "animation", label = "Animacion", type = T.SELECT, category = CAT.APPEARANCE, options = {"fadeIn","slideInUp","slideInDown","scaleIn","zoomIn","bounceIn"} },
            { key = "transparent", label = "Transparente", type = T.BOOLEAN, category = CAT.APPEARANCE },
            { key = "glassEffect", label = "Efecto Glass", type = T.BOOLEAN, category = CAT.APPEARANCE }
        }
    },
    Button = {
        icon = "B", category = "Interaccion", description = "Boton con variantes, iconos, loading",
        defaultProps = { text = "Boton", variant = "default", size = "md", icon = "", loading = false, disabled = false, fullWidth = false, rounded = false },
        props = {
            { key = "text", label = "Texto", type = T.TEXT, category = CAT.BASIC },
            { key = "variant", label = "Variante", type = T.SELECT, category = CAT.APPEARANCE, options = {"default","secondary","ghost","danger","success","warning","outline"} },
            { key = "size", label = "Tamano", type = T.SELECT, category = CAT.SIZE, options = {"sm","md","lg"} },
            { key = "icon", label = "Icono", type = T.TEXT, category = CAT.APPEARANCE },
            { key = "loading", label = "Loading", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "disabled", label = "Deshabilitado", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "fullWidth", label = "Ancho completo", type = T.BOOLEAN, category = CAT.SIZE },
            { key = "rounded", label = "Bordes redondos", type = T.BOOLEAN, category = CAT.APPEARANCE }
        }
    },
    Label = {
        icon = "A", category = "Texto", description = "Texto con tamanos, colores, formato",
        defaultProps = { text = "Texto", size = "base", weight = "normal", color = "text", align = "left", transform = "none", truncate = false },
        props = {
            { key = "text", label = "Texto", type = T.TEXT, category = CAT.BASIC },
            { key = "size", label = "Tamano", type = T.SELECT, category = CAT.SIZE, options = {"xs","sm","base","md","lg","xl","2xl","3xl","4xl"} },
            { key = "weight", label = "Peso", type = T.SELECT, category = CAT.APPEARANCE, options = {"thin","light","normal","medium","semibold","bold","black"} },
            { key = "color", label = "Color", type = T.SELECT, category = CAT.APPEARANCE, options = {"text","secondary","muted","primary","success","warning","danger"} },
            { key = "align", label = "Alineacion", type = T.SELECT, category = CAT.APPEARANCE, options = {"left","center","right"} },
            { key = "truncate", label = "Truncar", type = T.BOOLEAN, category = CAT.BEHAVIOR }
        }
    },
    Input = {
        icon = "_", category = "Interaccion", description = "Campo de texto, password, number, textarea",
        defaultProps = { type = "text", placeholder = "Escribe...", value = "", label = "", helpText = "", disabled = false, readonly = false, required = false, size = "md", variant = "default", clearable = false, rows = 3 },
        props = {
            { key = "type", label = "Tipo", type = T.SELECT, category = CAT.BASIC, options = {"text","password","number","email","search","textarea"} },
            { key = "label", label = "Etiqueta", type = T.TEXT, category = CAT.BASIC },
            { key = "placeholder", label = "Placeholder", type = T.TEXT, category = CAT.BASIC },
            { key = "value", label = "Valor", type = T.TEXT, category = CAT.BASIC },
            { key = "size", label = "Tamano", type = T.SELECT, category = CAT.SIZE, options = {"sm","md","lg"} },
            { key = "variant", label = "Variante", type = T.SELECT, category = CAT.APPEARANCE, options = {"default","filled","flushed","glass"} },
            { key = "disabled", label = "Deshabilitado", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "readonly", label = "Solo lectura", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "required", label = "Requerido", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "clearable", label = "Limpiable", type = T.BOOLEAN, category = CAT.BEHAVIOR }
        }
    },
    Checkbox = {
        icon = "V", category = "Interaccion", description = "Caja de seleccion con label",
        defaultProps = { checked = false, label = "Opcion", disabled = false, color = "primary", size = "md" },
        props = {
            { key = "label", label = "Texto", type = T.TEXT, category = CAT.BASIC },
            { key = "checked", label = "Activado", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "disabled", label = "Deshabilitado", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "color", label = "Color", type = T.SELECT, category = CAT.APPEARANCE, options = {"primary","success","warning","danger"} },
            { key = "size", label = "Tamano", type = T.SELECT, category = CAT.SIZE, options = {"sm","md","lg"} }
        }
    },
    Switch = {
        icon = "S", category = "Interaccion", description = "Toggle switch con colores",
        defaultProps = { checked = false, label = "Switch", disabled = false, color = "primary", size = "md", showLabel = true },
        props = {
            { key = "label", label = "Texto", type = T.TEXT, category = CAT.BASIC },
            { key = "checked", label = "Activado", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "disabled", label = "Deshabilitado", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "color", label = "Color", type = T.SELECT, category = CAT.APPEARANCE, options = {"primary","success","warning","danger"} },
            { key = "size", label = "Tamano", type = T.SELECT, category = CAT.SIZE, options = {"sm","md","lg"} },
            { key = "showLabel", label = "Mostrar label", type = T.BOOLEAN, category = CAT.APPEARANCE }
        }
    },
    Slider = {
        icon = "~", category = "Interaccion", description = "Barra deslizante con rango",
        defaultProps = { value = 50, min = 0, max = 100, step = 1, label = "Slider", showValue = true, size = "md", color = "primary", disabled = false },
        props = {
            { key = "label", label = "Etiqueta", type = T.TEXT, category = CAT.BASIC },
            { key = "value", label = "Valor", type = T.NUMBER, category = CAT.BASIC },
            { key = "min", label = "Minimo", type = T.NUMBER, category = CAT.BEHAVIOR },
            { key = "max", label = "Maximo", type = T.NUMBER, category = CAT.BEHAVIOR },
            { key = "step", label = "Paso", type = T.NUMBER, category = CAT.BEHAVIOR },
            { key = "color", label = "Color", type = T.SELECT, category = CAT.APPEARANCE, options = {"primary","success","warning","danger"} },
            { key = "size", label = "Tamano", type = T.SELECT, category = CAT.SIZE, options = {"sm","md","lg"} },
            { key = "showValue", label = "Mostrar valor", type = T.BOOLEAN, category = CAT.APPEARANCE },
            { key = "disabled", label = "Deshabilitado", type = T.BOOLEAN, category = CAT.BEHAVIOR }
        }
    },
    Dropdown = {
        icon = "D", category = "Interaccion", description = "Menu desplegable con opciones",
        defaultProps = { label = "Selecciona", placeholder = "Elige...", multiple = false, searchable = false, disabled = false, size = "md", options = {{value="op1",label="Opcion 1"},{value="op2",label="Opcion 2"}} },
        props = {
            { key = "label", label = "Etiqueta", type = T.TEXT, category = CAT.BASIC },
            { key = "placeholder", label = "Placeholder", type = T.TEXT, category = CAT.BASIC },
            { key = "searchable", label = "Buscable", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "multiple", label = "Multiple", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "disabled", label = "Deshabilitado", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "size", label = "Tamano", type = T.SELECT, category = CAT.SIZE, options = {"sm","md","lg"} }
        }
    },
    Progress = {
        icon = "%", category = "Indicadores", description = "Barra de progreso animada",
        defaultProps = { value = 50, max = 100, label = "Progreso", showValue = true, variant = "primary", size = "md", striped = false, animated = false },
        props = {
            { key = "label", label = "Etiqueta", type = T.TEXT, category = CAT.BASIC },
            { key = "value", label = "Valor", type = T.NUMBER, category = CAT.BASIC },
            { key = "max", label = "Maximo", type = T.NUMBER, category = CAT.BEHAVIOR },
            { key = "variant", label = "Variante", type = T.SELECT, category = CAT.APPEARANCE, options = {"primary","secondary","success","warning","danger"} },
            { key = "size", label = "Tamano", type = T.SELECT, category = CAT.SIZE, options = {"sm","md","lg"} },
            { key = "showValue", label = "Mostrar valor", type = T.BOOLEAN, category = CAT.APPEARANCE },
            { key = "striped", label = "Rayado", type = T.BOOLEAN, category = CAT.APPEARANCE },
            { key = "animated", label = "Animado", type = T.BOOLEAN, category = CAT.APPEARANCE }
        }
    },
    Card = {
        icon = "C", category = "Contenedores", description = "Tarjeta con titulo, subtitulo, contenido",
        canBeParent = true,
        defaultProps = { title = "Titulo", subtitle = "Subtitulo", content = "Contenido...", variant = "elevated", elevation = 1, hoverable = false, clickable = false, radius = "12px", padding = "16px", showFooter = false },
        props = {
            { key = "title", label = "Titulo", type = T.TEXT, category = CAT.BASIC },
            { key = "subtitle", label = "Subtitulo", type = T.TEXT, category = CAT.BASIC },
            { key = "content", label = "Contenido", type = T.TEXTAREA, category = CAT.BASIC },
            { key = "variant", label = "Variante", type = T.SELECT, category = CAT.APPEARANCE, options = {"elevated","outlined","flat"} },
            { key = "elevation", label = "Elevacion", type = T.SLIDER, category = CAT.APPEARANCE, min = 0, max = 5, step = 1 },
            { key = "hoverable", label = "Hover", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "clickable", label = "Click", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "radius", label = "Radio bordes", type = T.TEXT, category = CAT.APPEARANCE },
            { key = "padding", label = "Padding", type = T.TEXT, category = CAT.STYLE }
        }
    },
    Modal = {
        icon = "M", category = "Contenedores", description = "Dialogo modal con backdrop",
        canBeParent = true,
        defaultProps = { title = "Modal", content = "Contenido", showConfirm = true, showCancel = true, confirmText = "Confirmar", cancelText = "Cancelar", size = "md", closable = true, closeOnOverlay = true, animation = "scaleIn", backdrop = true, centered = true },
        props = {
            { key = "title", label = "Titulo", type = T.TEXT, category = CAT.BASIC },
            { key = "content", label = "Contenido", type = T.TEXTAREA, category = CAT.BASIC },
            { key = "confirmText", label = "Texto confirmar", type = T.TEXT, category = CAT.BASIC },
            { key = "cancelText", label = "Texto cancelar", type = T.TEXT, category = CAT.BASIC },
            { key = "size", label = "Tamano", type = T.SELECT, category = CAT.SIZE, options = {"sm","md","lg","xl"} },
            { key = "closable", label = "Cerrable", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "closeOnOverlay", label = "Cerrar al fondo", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "animation", label = "Animacion", type = T.SELECT, category = CAT.APPEARANCE, options = {"scaleIn","fadeIn","slideInUp","zoomIn"} },
            { key = "backdrop", label = "Backdrop", type = T.BOOLEAN, category = CAT.APPEARANCE },
            { key = "centered", label = "Centrado", type = T.BOOLEAN, category = CAT.SIZE }
        }
    },
    Notification = {
        icon = "i", category = "Indicadores", description = "Toast/notificacion",
        defaultProps = { title = "Notificacion", message = "Mensaje", variant = "info", position = "topRight", duration = 3000, closable = true, showIcon = true, animation = "slideInRight" },
        props = {
            { key = "title", label = "Titulo", type = T.TEXT, category = CAT.BASIC },
            { key = "message", label = "Mensaje", type = T.TEXT, category = CAT.BASIC },
            { key = "variant", label = "Variante", type = T.SELECT, category = CAT.APPEARANCE, options = {"info","success","warning","danger"} },
            { key = "position", label = "Posicion", type = T.SELECT, category = CAT.SIZE, options = {"topRight","topLeft","bottomRight","bottomLeft","topCenter","bottomCenter"} },
            { key = "duration", label = "Duracion (ms)", type = T.NUMBER, category = CAT.BEHAVIOR },
            { key = "closable", label = "Cerrable", type = T.BOOLEAN, category = CAT.BEHAVIOR },
            { key = "showIcon", label = "Mostrar icono", type = T.BOOLEAN, category = CAT.APPEARANCE }
        }
    },
    Tabs = {
        icon = "T", category = "Contenedores", description = "Pestanas con contenido",
        canBeParent = true,
        defaultProps = { variant = "default", color = "primary", size = "md", fullWidth = false, animated = true, placement = "top" },
        props = {
            { key = "variant", label = "Variante", type = T.SELECT, category = CAT.APPEARANCE, options = {"default","underlined","pills","bordered","boxed"} },
            { key = "color", label = "Color", type = T.SELECT, category = CAT.APPEARANCE, options = {"primary","secondary","success","warning","danger"} },
            { key = "size", label = "Tamano", type = T.SELECT, category = CAT.SIZE, options = {"sm","md","lg"} },
            { key = "placement", label = "Posicion", type = T.SELECT, category = CAT.APPEARANCE, options = {"top","bottom","left","right"} },
            { key = "fullWidth", label = "Ancho completo", type = T.BOOLEAN, category = CAT.SIZE },
            { key = "animated", label = "Animado", type = T.BOOLEAN, category = CAT.APPEARANCE }
        }
    },
    Separator = {
        icon = "-", category = "Decoracion", description = "Linea separadora",
        defaultProps = { variant = "default" },
        props = {
            { key = "variant", label = "Variante", type = T.SELECT, category = CAT.APPEARANCE, options = {"default","dashed","dotted"} }
        }
    }
}

function ComponentProps.getComponentList()
    local list = {}
    for name, def in pairs(ComponentProps.definitions) do
        table.insert(list, { name = name, icon = def.icon, category = def.category, description = def.description, canBeParent = def.canBeParent or false })
    end
    table.sort(list, function(a, b) return a.category < b.category or (a.category == b.category and a.name < b.name) end)
    return list
end

function ComponentProps.getCategories()
    local cats = {}
    for _, def in pairs(ComponentProps.definitions) do
        cats[def.category] = true
    end
    local list = {}
    for cat in pairs(cats) do table.insert(list, cat) end
    table.sort(list)
    return list
end

outputDebugString("[NovaEditor] Component Props loaded.")
