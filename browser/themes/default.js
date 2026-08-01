/**
 * NovaUI - Default Theme (Base)
 * This serves as the base theme that all other themes extend.
 * When a theme is applied, these CSS custom properties are set on :root
 */

const NovaUIDefaultTheme = {
    name: 'Default',
    type: 'dark',
    
    colors: {
        primary: '#6366F1',
        secondary: '#8B5CF6',
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
        info: '#3B82F6',
        accent: '#EC4899',
        
        background: '#0F172A',
        surface: '#1E293B',
        card: '#334155',
        border: '#475569',
        overlay: 'rgba(0,0,0,0.6)',
        
        text: '#F8FAFC',
        textSecondary: '#94A3B8',
        textMuted: '#64748B',
        
        input: '#1E293B',
        inputText: '#F8FAFC',
        inputPlaceholder: '#64748B',
        inputBorder: '#475569',
        inputFocus: '#6366F1',
        
        shadow: 'rgba(0,0,0,0.3)',
        shadowLg: 'rgba(0,0,0,0.5)',
        
        scrollbar: '#475569',
        scrollbarHover: '#64748B',
        
        selection: 'rgba(99,102,241,0.3)',
        ripple: 'rgba(255,255,255,0.3)',
        
        glass: 'rgba(30,41,59,0.7)',
        glassBorder: 'rgba(255,255,255,0.08)',
        glassShadow: 'rgba(0,0,0,0.2)',
        glassBlur: '12px',
        
        gradient: {
            from: '#6366F1',
            to: '#8B5CF6'
        }
    },
    
    fonts: {
        family: "'Inter', system-ui, -apple-system, sans-serif",
        mono: "'JetBrains Mono', Consolas, monospace"
    },
    
    radius: {
        none: '0px',
        sm: '4px',
        base: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '24px',
        full: '9999px'
    },
    
    shadows: {
        sm: '0 1px 2px rgba(0,0,0,0.3)',
        base: '0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.2)',
        md: '0 4px 6px rgba(0,0,0,0.3)',
        lg: '0 10px 15px rgba(0,0,0,0.3)',
        xl: '0 20px 25px rgba(0,0,0,0.4)',
        '2xl': '0 25px 50px rgba(0,0,0,0.5)',
        inner: 'inset 0 2px 4px rgba(0,0,0,0.3)'
    },
    
    blur: {
        sm: '4px',
        base: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px'
    },
    
    zIndex: {
        dropdown: 1000,
        tooltip: 1020,
        modal: 1050,
        notification: 1100,
        contextMenu: 1200,
        inspector: 1300,
        loading: 1400,
        maximized: 1500
    }
};

// Extension helper - deep merge themes
function extendTheme(baseTheme, overrides) {
    const result = JSON.parse(JSON.stringify(baseTheme));
    
    function deepMerge(target, source) {
        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                if (!target[key]) target[key] = {};
                deepMerge(target[key], source[key]);
            } else {
                target[key] = source[key];
            }
        }
    }
    
    deepMerge(result, overrides);
    return result;
}

// Store theme registry
window.__novaUIThemes = window.__novaUIThemes || {};
window.__novaUIThemes.default = NovaUIDefaultTheme;
window.NovaUITheme = NovaUIDefaultTheme;
window.NovaUIThemeExtend = extendTheme;

