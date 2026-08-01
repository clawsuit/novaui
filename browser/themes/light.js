/**
 * NovaUI - Light Theme
 */

if (window.__novaUIThemes) {
    window.__novaUIThemes.light = window.NovaUIThemeExtend(window.__novaUIThemes.default, {
        name: 'Light',
        type: 'light',
        colors: {
            primary: '#6366F1',
            secondary: '#8B5CF6',
            success: '#16A34A',
            warning: '#D97706',
            danger: '#DC2626',
            info: '#2563EB',
            accent: '#DB2777',
            
            background: '#FFFFFF',
            surface: '#F8FAFC',
            card: '#F1F5F9',
            border: '#E2E8F0',
            overlay: 'rgba(0,0,0,0.4)',
            
            text: '#0F172A',
            textSecondary: '#475569',
            textMuted: '#94A3B8',
            
            input: '#FFFFFF',
            inputText: '#0F172A',
            inputPlaceholder: '#94A3B8',
            inputBorder: '#E2E8F0',
            inputFocus: '#6366F1',
            
            shadow: 'rgba(0,0,0,0.08)',
            shadowLg: 'rgba(0,0,0,0.12)',
            
            glass: 'rgba(255,255,255,0.7)',
            glassBorder: 'rgba(255,255,255,0.18)',
            glassShadow: 'rgba(0,0,0,0.08)',
        }
    });
}

