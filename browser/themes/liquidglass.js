/**
 * NovaUI - Liquid Glass Theme (iOS 26 Style)
 * Tema glassmorphism vibrante con blur intenso estilo iOS 26
 * Colores brillantes, fondos traslúcidos con efecto de vidrio líquido
 */

if (window.__novaUIThemes) {
    window.__novaUIThemes.liquidglass = window.NovaUIThemeExtend(window.__novaUIThemes.default, {
        name: 'Liquid Glass',
        type: 'dark',
        colors: {
            primary: '#5E5CE6',
            secondary: '#AF52DE',
            success: '#30D158',
            warning: '#FF9F0A',
            danger: '#FF453A',
            info: '#64D2FF',
            accent: '#FF2D55',
            
            // Fondos ultra traslúcidos con matices de color para efecto iOS
            background: 'rgba(10, 10, 20, 0.3)',
            surface: 'rgba(44, 44, 64, 0.25)',
            card: 'rgba(58, 58, 80, 0.2)',
            border: 'rgba(255, 255, 255, 0.12)',
            overlay: 'rgba(0, 0, 0, 0.4)',
            
            text: '#FFFFFF',
            textSecondary: '#AEAEB2',
            textMuted: '#636366',
            
            input: 'rgba(44, 44, 64, 0.4)',
            inputText: '#FFFFFF',
            inputPlaceholder: '#636366',
            inputBorder: 'rgba(255, 255, 255, 0.15)',
            inputFocus: '#5E5CE6',
            
            shadow: 'rgba(0, 0, 0, 0.25)',
            shadowLg: 'rgba(0, 0, 0, 0.35)',
            
            scrollbar: 'rgba(255, 255, 255, 0.2)',
            scrollbarHover: 'rgba(255, 255, 255, 0.3)',
            
            selection: 'rgba(94, 92, 230, 0.35)',
            
            ripple: 'rgba(255, 255, 255, 0.2)',
            
            // Glass properties estilo iOS 26 - vidrio líquido
            glass: 'rgba(44, 44, 64, 0.2)',
            glassBorder: 'rgba(255, 255, 255, 0.08)',
            glassShadow: 'rgba(0, 0, 0, 0.2)',
            glassBlur: '40px',
            
            gradient: {
                from: '#5E5CE6',
                to: '#AF52DE'
            },
            
            chart: {
                line: '#5E5CE6',
                bar: '#AF52DE',
                pie: ['#5E5CE6', '#AF52DE', '#FF2D55', '#FF9F0A', '#30D158', '#64D2FF'],
                area: 'rgba(94, 92, 230, 0.15)'
            }
        },
        
        // Sombras suaves con halo de color iOS
        shadows: {
            sm: '0 1px 3px rgba(0,0,0,0.2), 0 0 0 0.5px rgba(255,255,255,0.05)',
            base: '0 2px 6px rgba(0,0,0,0.2), 0 0 0 0.5px rgba(255,255,255,0.05)',
            md: '0 4px 12px rgba(0,0,0,0.25), 0 0 0 0.5px rgba(255,255,255,0.05)',
            lg: '0 8px 24px rgba(0,0,0,0.3), 0 0 0 0.5px rgba(255,255,255,0.05)',
            xl: '0 12px 36px rgba(0,0,0,0.35), 0 0 0 0.5px rgba(255,255,255,0.05)',
            '2xl': '0 16px 48px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(255,255,255,0.05)',
            inner: 'inset 0 1px 2px rgba(0,0,0,0.2)'
        },
        
        // Blur extra intenso para efecto vidrio líquido
        blur: {
            sm: '12px',
            base: '20px',
            md: '30px',
            lg: '40px',
            xl: '60px'
        }
    });
}
