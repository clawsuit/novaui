--[[
    NovaUI - Animation System
    Define tipos de animacion, easings y transiciones
]]

AnimationManager = {}

-- Easing functions
UI_EASINGS = {
    linear = "linear",
    quadIn = "cubic-bezier(0.55, 0.085, 0.68, 0.53)",
    quadOut = "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
    quadInOut = "cubic-bezier(0.455, 0.03, 0.515, 0.955)",
    cubicIn = "cubic-bezier(0.55, 0.055, 0.675, 0.19)",
    cubicOut = "cubic-bezier(0.215, 0.61, 0.355, 1)",
    cubicInOut = "cubic-bezier(0.645, 0.045, 0.355, 1)",
    quartIn = "cubic-bezier(0.895, 0.03, 0.685, 0.22)",
    quartOut = "cubic-bezier(0.165, 0.84, 0.44, 1)",
    quartInOut = "cubic-bezier(0.77, 0, 0.175, 1)",
    quintIn = "cubic-bezier(0.755, 0.05, 0.855, 0.06)",
    quintOut = "cubic-bezier(0.23, 1, 0.32, 1)",
    quintInOut = "cubic-bezier(0.86, 0, 0.07, 1)",
    expoIn = "cubic-bezier(0.95, 0.05, 0.795, 0.035)",
    expoOut = "cubic-bezier(0.19, 1, 0.22, 1)",
    expoInOut = "cubic-bezier(1, 0, 0, 1)",
    circIn = "cubic-bezier(0.6, 0.04, 0.98, 0.335)",
    circOut = "cubic-bezier(0.075, 0.82, 0.165, 1)",
    circInOut = "cubic-bezier(0.785, 0.135, 0.15, 0.86)",
    backIn = "cubic-bezier(0.6, -0.28, 0.735, 0.045)",
    backOut = "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
    backInOut = "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
    elasticIn = "elasticIn",
    elasticOut = "elasticOut",
    elasticInOut = "elasticInOut",
    bounceIn = "bounceIn",
    bounceOut = "bounceOut",
    bounceInOut = "bounceInOut",
    spring = "spring"
}

-- Animation presets
-- NOTA: En Lua NO se usa ":" para las claves de tabla, se usa "=" o ["key"] = valor
UI_ANIMATIONS = {
    fadeIn = {
        from = { opacity = 0 },
        to = { opacity = 1 },
        duration = 200,
        easing = "cubicOut"
    },
    fadeOut = {
        from = { opacity = 1 },
        to = { opacity = 0 },
        duration = 200,
        easing = "cubicIn"
    },
    slideInUp = {
        from = { opacity = 0, transform = "translateY(20px)" },
        to = { opacity = 1, transform = "translateY(0)" },
        duration = 300,
        easing = "cubicOut"
    },
    slideInDown = {
        from = { opacity = 0, transform = "translateY(-20px)" },
        to = { opacity = 1, transform = "translateY(0)" },
        duration = 300,
        easing = "cubicOut"
    },
    slideInLeft = {
        from = { opacity = 0, transform = "translateX(-20px)" },
        to = { opacity = 1, transform = "translateX(0)" },
        duration = 300,
        easing = "cubicOut"
    },
    slideInRight = {
        from = { opacity = 0, transform = "translateX(20px)" },
        to = { opacity = 1, transform = "translateX(0)" },
        duration = 300,
        easing = "cubicOut"
    },
    scaleIn = {
        from = { opacity = 0, transform = "scale(0.9)" },
        to = { opacity = 1, transform = "scale(1)" },
        duration = 200,
        easing = "backOut"
    },
    scaleOut = {
        from = { opacity = 1, transform = "scale(1)" },
        to = { opacity = 0, transform = "scale(0.9)" },
        duration = 200,
        easing = "cubicIn"
    },
    zoomIn = {
        from = { opacity = 0, transform = "scale(0.5)" },
        to = { opacity = 1, transform = "scale(1)" },
        duration = 300,
        easing = "backOut"
    },
    bounceIn = {
        from = { opacity = 0, transform = "scale(0.3)" },
        to = { opacity = 1, transform = "scale(1)" },
        duration = 500,
        easing = "bounceOut"
    },
    rotateIn = {
        from = { opacity = 0, transform = "rotate(-180deg) scale(0.3)" },
        to = { opacity = 1, transform = "rotate(0) scale(1)" },
        duration = 400,
        easing = "cubicOut"
    },
    flipIn = {
        from = { opacity = 0, transform = "perspective(400px) rotateX(90deg)" },
        to = { opacity = 1, transform = "perspective(400px) rotateX(0)" },
        duration = 400,
        easing = "cubicOut"
    },
    pulse = {
        keyframes = {
            ["0%, 100%"] = { transform = "scale(1)" },
            ["50%"] = { transform = "scale(1.05)" }
        },
        duration = 1000,
        iterations = "infinite"
    },
    shake = {
        keyframes = {
            ["0%, 100%"] = { transform = "translateX(0)" },
            ["25%"] = { transform = "translateX(-5px)" },
            ["75%"] = { transform = "translateX(5px)" }
        },
        duration = 400,
        iterations = 1
    },
    glow = {
        keyframes = {
            ["0%, 100%"] = { boxShadow = "0 0 5px var(--primary)" },
            ["50%"] = { boxShadow = "0 0 20px var(--primary), 0 0 40px var(--primary)" }
        },
        duration = 1500,
        iterations = "infinite"
    },
    breathing = {
        keyframes = {
            ["0%, 100%"] = { opacity = 1 },
            ["50%"] = { opacity = 0.7 }
        },
        duration = 2000,
        iterations = "infinite"
    },
    spin = {
        keyframes = {
            ["0%"] = { transform = "rotate(0deg)" },
            ["100%"] = { transform = "rotate(360deg)" }
        },
        duration = 1000,
        iterations = "infinite",
        easing = "linear"
    },
    ripple = {
        keyframes = {
            ["0%"] = { transform = "scale(0)", opacity = 0.5 },
            ["100%"] = { transform = "scale(4)", opacity = 0 }
        },
        duration = 600,
        iterations = 1
    }
}

-- Transition presets
UI_TRANSITIONS = {
    fade = "opacity 0.2s ease",
    slide = "transform 0.3s ease, opacity 0.3s ease",
    scale = "transform 0.2s ease, opacity 0.2s ease",
    all = "all 0.2s ease",
    smooth = "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    spring = "all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
    bounce = "all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)"
}

function AnimationManager.getEasing(name)
    return UI_EASINGS[name] or UI_EASINGS.linear
end

function AnimationManager.getAnimation(name)
    return UI_ANIMATIONS[name]
end

function AnimationManager.getTransition(name)
    return UI_TRANSITIONS[name]
end

function AnimationManager.getAnimationList()
    local list = {}
    for name, _ in pairs(UI_ANIMATIONS) do
        table.insert(list, name)
    end
    return list
end

function AnimationManager.getEasingList()
    local list = {}
    for name, _ in pairs(UI_EASINGS) do
        table.insert(list, name)
    end
    return list
end

outputDebugString("[NovaUI] Animation System loaded.")
