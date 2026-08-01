/**
 * NovaUI - Dark Theme
 */

if (window.__novaUIThemes) {
    window.__novaUIThemes.dark = window.NovaUIThemeExtend(window.__novaUIThemes.default, {
        name: 'Dark',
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
            
            glass: 'rgba(30,41,59,0.7)',
            glassBorder: 'rgba(255,255,255,0.08)',
            glassShadow: 'rgba(0,0,0,0.2)',
        }
    });
}

