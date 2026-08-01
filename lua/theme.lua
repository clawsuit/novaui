--[[
    NovaUI - Theme System
    Manages themes, colors, fonts, and visual customization
]]

-- Available themes
UI_THEMES = {}

-- Current theme
UI_CURRENT_THEME = nil

-- Default fonts
UI_FONTS = {
    primary = "Roboto",
    secondary = "Inter",
    mono = "Consolas"
}

-- ========================================
-- Theme Manager
-- ========================================
ThemeManager = {}

function ThemeManager.registerTheme(name, themeData)
    UI_THEMES[name] = themeData
    outputDebugString("[NovaUI] Theme registered: " .. name)
end

function ThemeManager.setTheme(name)
    if not UI_THEMES[name] then
        outputDebugString("[NovaUI] Theme '" .. name .. "' not found.", 2)
        return false
    end
    
    UI_CURRENT_THEME = name
    
    Bridge.sendToBrowser({
        type = "setTheme",
        theme = UI_THEMES[name]
    })
    
    outputDebugString("[NovaUI] Theme set: " .. name)
    return true
end

function ThemeManager.getTheme(name)
    if name then
        return UI_THEMES[name]
    end
    return UI_THEMES[UI_CURRENT_THEME]
end

function ThemeManager.getCurrentTheme()
    return UI_CURRENT_THEME
end

function ThemeManager.getColor(colorName)
    local theme = UI_THEMES[UI_CURRENT_THEME]
    if not theme or not theme.colors then return nil end
    return theme.colors[colorName] or theme.colors[colorName:lower()] or nil
end

function ThemeManager.getAvailableThemes()
    local themes = {}
    for name, _ in pairs(UI_THEMES) do
        table.insert(themes, name)
    end
    return themes
end

-- Pre-register default themes
addEventHandler("onClientResourceStart", resourceRoot, function()
    -- Dark theme (default)
    ThemeManager.registerTheme("dark", {
        name = "Dark",
        type = "dark",
        colors = {
            primary = "#6366F1",
            secondary = "#8B5CF6",
            success = "#22C55E",
            warning = "#F59E0B",
            danger = "#EF4444",
            info = "#3B82F6",
            accent = "#EC4899",
            
            background = "#0F172A",
            surface = "#1E293B",
            card = "#334155",
            border = "#475569",
            overlay = "rgba(0,0,0,0.6)",
            
            text = "#F8FAFC",
            textSecondary = "#94A3B8",
            textMuted = "#64748B",
            
            input = "#1E293B",
            inputText = "#F8FAFC",
            inputPlaceholder = "#64748B",
            inputBorder = "#475569",
            inputFocus = "#6366F1",
            
            shadow = "rgba(0,0,0,0.3)",
            shadowLg = "rgba(0,0,0,0.5)",
            
            scrollbar = "#475569",
            scrollbarHover = "#64748B",
            
            selection = "rgba(99,102,241,0.3)",
            
            ripple = "rgba(255,255,255,0.3)",
            
            glass = "rgba(30,41,59,0.7)",
            glassBorder = "rgba(255,255,255,0.08)",
            glassShadow = "rgba(0,0,0,0.2)",
            
            gradient = {
                from = "#6366F1",
                to = "#8B5CF6"
            },
            
            chart = {
                line = "#6366F1",
                bar = "#8B5CF6",
                pie = {"#6366F1", "#8B5CF6", "#EC4899", "#F59E0B", "#22C55E", "#3B82F6"},
                area = "rgba(99,102,241,0.2)"
            }
        },
        
        fonts = {
            family = "Inter, system-ui, -apple-system, sans-serif",
            mono = "JetBrains Mono, Consolas, monospace",
            sizes = {
                xs = "11px",
                sm = "13px",
                base = "14px",
                md = "16px",
                lg = "18px",
                xl = "20px",
                ["2xl"] = "24px",
                ["3xl"] = "30px",
                ["4xl"] = "36px"
            },
            weights = {
                thin = 100,
                light = 300,
                normal = 400,
                medium = 500,
                semibold = 600,
                bold = 700,
                black = 900
            }
        },
        
        radius = {
            none = "0px",
            sm = "4px",
            base = "6px",
            md = "8px",
            lg = "12px",
            xl = "16px",
            ["2xl"] = "24px",
            full = "9999px"
        },
        
        spacing = {
            xs = "4px",
            sm = "8px",
            base = "12px",
            md = "16px",
            lg = "24px",
            xl = "32px",
            ["2xl"] = "48px"
        },
        
        shadows = {
            sm = "0 1px 2px rgba(0,0,0,0.3)",
            base = "0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.2)",
            md = "0 4px 6px rgba(0,0,0,0.3)",
            lg = "0 10px 15px rgba(0,0,0,0.3)",
            xl = "0 20px 25px rgba(0,0,0,0.4)",
            ["2xl"] = "0 25px 50px rgba(0,0,0,0.5)",
            inner = "inset 0 2px 4px rgba(0,0,0,0.3)"
        },
        
        transitions = {
            fast = "100ms ease",
            normal = "200ms ease",
            slow = "300ms ease",
            slower = "500ms ease"
        },
        
        blur = {
            sm = "4px",
            base = "8px",
            md = "12px",
            lg = "16px",
            xl = "24px"
        },
        
        zIndex = {
            dropdown = 1000,
            tooltip = 1020,
            modal = 1050,
            notification = 1100,
            contextMenu = 1200,
            inspector = 1300,
            loading = 1400,
            maximized = 1500
        }
    })
    
    -- Light theme
    ThemeManager.registerTheme("light", {
        name = "Light",
        type = "light",
        colors = {
            primary = "#6366F1",
            secondary = "#8B5CF6",
            success = "#16A34A",
            warning = "#D97706",
            danger = "#DC2626",
            info = "#2563EB",
            accent = "#DB2777",
            
            background = "#FFFFFF",
            surface = "#F8FAFC",
            card = "#F1F5F9",
            border = "#E2E8F0",
            overlay = "rgba(0,0,0,0.4)",
            
            text = "#0F172A",
            textSecondary = "#475569",
            textMuted = "#94A3B8",
            
            input = "#FFFFFF",
            inputText = "#0F172A",
            inputPlaceholder = "#94A3B8",
            inputBorder = "#E2E8F0",
            inputFocus = "#6366F1",
            
            shadow = "rgba(0,0,0,0.08)",
            shadowLg = "rgba(0,0,0,0.12)",
            
            scrollbar = "#CBD5E1",
            scrollbarHover = "#94A3B8",
            
            selection = "rgba(99,102,241,0.2)",
            
            ripple = "rgba(0,0,0,0.15)",
            
            glass = "rgba(255,255,255,0.7)",
            glassBorder = "rgba(255,255,255,0.18)",
            glassShadow = "rgba(0,0,0,0.08)",
            
            gradient = {
                from = "#6366F1",
                to = "#8B5CF6"
            },
            
            chart = {
                line = "#6366F1",
                bar = "#8B5CF6",
                pie = {"#6366F1", "#8B5CF6", "#EC4899", "#F59E0B", "#22C55E", "#3B82F6"},
                area = "rgba(99,102,241,0.1)"
            }
        },
        
        fonts = {
            family = "Inter, system-ui, -apple-system, sans-serif",
            mono = "JetBrains Mono, Consolas, monospace",
            sizes = {
                xs = "11px",
                sm = "13px",
                base = "14px",
                md = "16px",
                lg = "18px",
                xl = "20px",
                ["2xl"] = "24px",
                ["3xl"] = "30px",
                ["4xl"] = "36px"
            },
            weights = {
                thin = 100,
                light = 300,
                normal = 400,
                medium = 500,
                semibold = 600,
                bold = 700,
                black = 900
            }
        },
        
        radius = {
            none = "0px",
            sm = "4px",
            base = "6px",
            md = "8px",
            lg = "12px",
            xl = "16px",
            ["2xl"] = "24px",
            full = "9999px"
        },
        
        spacing = {
            xs = "4px",
            sm = "8px",
            base = "12px",
            md = "16px",
            lg = "24px",
            xl = "32px",
            ["2xl"] = "48px"
        },
        
        shadows = {
            sm = "0 1px 2px rgba(0,0,0,0.05)",
            base = "0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06)",
            md = "0 4px 6px rgba(0,0,0,0.07)",
            lg = "0 10px 15px rgba(0,0,0,0.1)",
            xl = "0 20px 25px rgba(0,0,0,0.1)",
            ["2xl"] = "0 25px 50px rgba(0,0,0,0.15)",
            inner = "inset 0 2px 4px rgba(0,0,0,0.05)"
        },
        
        transitions = {
            fast = "100ms ease",
            normal = "200ms ease",
            slow = "300ms ease",
            slower = "500ms ease"
        },
        
        blur = {
            sm = "4px",
            base = "8px",
            md = "12px",
            lg = "16px",
            xl = "24px"
        },
        
        zIndex = {
            dropdown = 1000,
            tooltip = 1020,
            modal = 1050,
            notification = 1100,
            contextMenu = 1200,
            inspector = 1300,
            loading = 1400,
            maximized = 1500
        }
    })
    
    -- Purple theme
    ThemeManager.registerTheme("purple", {
        name = "Purple",
        type = "dark",
        colors = {
            primary = "#A855F7",
            secondary = "#D946EF",
            success = "#22C55E",
            warning = "#F59E0B",
            danger = "#EF4444",
            info = "#6366F1",
            accent = "#EC4899",
            
            background = "#0F0720",
            surface = "#1E0F3A",
            card = "#2D1B4E",
            border = "#4C2D7A",
            overlay = "rgba(0,0,0,0.6)",
            
            text = "#FAF5FF",
            textSecondary = "#C4B5FD",
            textMuted = "#8B5CF6",
            
            input = "#1E0F3A",
            inputText = "#FAF5FF",
            inputPlaceholder = "#8B5CF6",
            inputBorder = "#4C2D7A",
            inputFocus = "#A855F7",
            
            shadow = "rgba(0,0,0,0.4)",
            shadowLg = "rgba(0,0,0,0.6)",
            
            scrollbar = "#4C2D7A",
            scrollbarHover = "#7E3AF2",
            
            selection = "rgba(168,85,247,0.3)",
            
            ripple = "rgba(255,255,255,0.3)",
            
            glass = "rgba(30,15,58,0.7)",
            glassBorder = "rgba(168,85,247,0.15)",
            glassShadow = "rgba(0,0,0,0.3)",
            
            gradient = {
                from = "#A855F7",
                to = "#D946EF"
            },
            
            chart = {
                line = "#A855F7",
                bar = "#D946EF",
                pie = {"#A855F7", "#D946EF", "#EC4899", "#F59E0B", "#22C55E", "#6366F1"},
                area = "rgba(168,85,247,0.2)"
            }
        },
        fonts = nil, -- inherit from theme system
        radius = nil,
        spacing = nil,
        shadows = nil,
        transitions = nil,
        blur = nil,
        zIndex = nil
    })
    
-- Cyberpunk theme
    ThemeManager.registerTheme("cyberpunk", {
        name = "Cyberpunk",
        type = "dark",
        colors = {
            primary = "#00FFF0",
            secondary = "#FF00FF",
            success = "#00FF41",
            warning = "#FFD700",
            danger = "#FF0040",
            info = "#0080FF",
            accent = "#FF00FF",
            
            background = "#0A0A0F",
            surface = "#141420",
            card = "#1C1C2E",
            border = "#2A2A4A",
            overlay = "rgba(0,0,0,0.7)",
            
            text = "#E0E0FF",
            textSecondary = "#8080AA",
            textMuted = "#555577",
            
            input = "#141420",
            inputText = "#E0E0FF",
            inputPlaceholder = "#555577",
            inputBorder = "#2A2A4A",
            inputFocus = "#00FFF0",
            
            shadow = "rgba(0,255,240,0.1)",
            shadowLg = "rgba(255,0,255,0.1)",
            
            scrollbar = "#2A2A4A",
            scrollbarHover = "#00FFF0",
            
            selection = "rgba(0,255,240,0.3)",
            
            ripple = "rgba(0,255,240,0.4)",
            
            glass = "rgba(20,20,32,0.7)",
            glassBorder = "rgba(0,255,240,0.1)",
            glassShadow = "rgba(255,0,255,0.1)",
            
            gradient = {
                from = "#00FFF0",
                to = "#FF00FF"
            },
            
            chart = {
                line = "#00FFF0",
                bar = "#FF00FF",
                pie = {"#00FFF0", "#FF00FF", "#00FF41", "#FFD700", "#FF0040", "#0080FF"},
                area = "rgba(0,255,240,0.15)"
            }
        },
        fonts = nil,
        radius = nil,
        spacing = nil,
        shadows = nil,
        transitions = nil,
        blur = nil,
        zIndex = nil
    })
    
-- Glass theme (dark glassmorphism)
    ThemeManager.registerTheme("glass", {
        name = "Dark Glass",
        type = "dark",
        colors = {
            primary = "#818CF8",
            secondary = "#A78BFA",
            success = "#34D399",
            warning = "#FBBF24",
            danger = "#F87171",
            info = "#60A5FA",
            accent = "#F472B6",
            
            background = "rgba(8, 12, 24, 0.85)",
            surface = "rgba(12, 18, 34, 0.6)",
            card = "rgba(20, 28, 48, 0.5)",
            border = "rgba(255, 255, 255, 0.06)",
            overlay = "rgba(0, 0, 0, 0.7)",
            
            text = "#E2E8F0",
            textSecondary = "#94A3B8",
            textMuted = "#64748B",
            
            input = "rgba(12, 18, 34, 0.7)",
            inputText = "#E2E8F0",
            inputPlaceholder = "#64748B",
            inputBorder = "rgba(255, 255, 255, 0.08)",
            inputFocus = "#818CF8",
            
            shadow = "rgba(0, 0, 0, 0.5)",
            shadowLg = "rgba(0, 0, 0, 0.6)",
            
            scrollbar = "rgba(255, 255, 255, 0.12)",
            scrollbarHover = "rgba(255, 255, 255, 0.2)",
            
            selection = "rgba(129, 140, 248, 0.3)",
            
            ripple = "rgba(255, 255, 255, 0.15)",
            
            glass = "rgba(8, 12, 24, 0.7)",
            glassBorder = "rgba(255, 255, 255, 0.04)",
            glassShadow = "rgba(0, 0, 0, 0.5)",
            
            gradient = {
                from = "#818CF8",
                to = "#A78BFA"
            },
            
            chart = {
                line = "#818CF8",
                bar = "#A78BFA",
                pie = {"#818CF8", "#A78BFA", "#F472B6", "#FBBF24", "#34D399", "#60A5FA"},
                area = "rgba(129, 140, 248, 0.15)"
            }
        },
        fonts = nil,
        radius = nil,
        spacing = nil,
        shadows = nil,
        transitions = nil,
        blur = nil,
        zIndex = nil
    })
    
    -- Liquid Glass theme (iOS 26 style)
    ThemeManager.registerTheme("liquidglass", {
        name = "Liquid Glass",
        type = "dark",
        colors = {
            primary = "#5E5CE6",
            secondary = "#AF52DE",
            success = "#30D158",
            warning = "#FF9F0A",
            danger = "#FF453A",
            info = "#64D2FF",
            accent = "#FF2D55",
            
            background = "rgba(10, 10, 20, 0.3)",
            surface = "rgba(44, 44, 64, 0.25)",
            card = "rgba(58, 58, 80, 0.2)",
            border = "rgba(255, 255, 255, 0.12)",
            overlay = "rgba(0, 0, 0, 0.4)",
            
            text = "#FFFFFF",
            textSecondary = "#AEAEB2",
            textMuted = "#636366",
            
            input = "rgba(44, 44, 64, 0.4)",
            inputText = "#FFFFFF",
            inputPlaceholder = "#636366",
            inputBorder = "rgba(255, 255, 255, 0.15)",
            inputFocus = "#5E5CE6",
            
            shadow = "rgba(0, 0, 0, 0.25)",
            shadowLg = "rgba(0, 0, 0, 0.35)",
            
            scrollbar = "rgba(255, 255, 255, 0.2)",
            scrollbarHover = "rgba(255, 255, 255, 0.3)",
            
            selection = "rgba(94, 92, 230, 0.35)",
            
            ripple = "rgba(255, 255, 255, 0.2)",
            
            glass = "rgba(44, 44, 64, 0.2)",
            glassBorder = "rgba(255, 255, 255, 0.08)",
            glassShadow = "rgba(0, 0, 0, 0.2)",
            
            gradient = {
                from = "#5E5CE6",
                to = "#AF52DE"
            },
            
            chart = {
                line = "#5E5CE6",
                bar = "#AF52DE",
                pie = {"#5E5CE6", "#AF52DE", "#FF2D55", "#FF9F0A", "#30D158", "#64D2FF"},
                area = "rgba(94, 92, 230, 0.15)"
            }
        },
        fonts = nil,
        radius = nil,
        spacing = nil,
        shadows = nil,
        transitions = nil,
        blur = nil,
        zIndex = nil
    })
    
-- Set dark as default (consistente con el tema base del browser)
    ThemeManager.setTheme("cyberpunk")
end)

outputDebugString("[NovaUI] Theme System loaded.")

