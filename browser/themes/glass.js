/**
 * NovaUI - Dark Glass Theme
 * Tema glassmorphism oscuro con fondos profundos y blur intenso
 */

if (window.__novaUIThemes) {
    window.__novaUIThemes.glass = window.NovaUIThemeExtend(window.__novaUIThemes.default, {
        name: 'Dark Glass',
        type: 'dark',
        colors: {
            primary: '#818CF8',
            secondary: '#A78BFA',
            success: '#34D399',
            warning: '#FBBF24',
            danger: '#F87171',
            info: '#60A5FA',
            accent: '#F472B6',
            
            // Fondos oscuros profundos con alta transparencia para efecto glass
            background: 'rgba(8, 12, 24, 0.85)',
            surface: 'rgba(12, 18, 34, 0.6)',
            card: 'rgba(20, 28, 48, 0.5)',
            border: 'rgba(255, 255, 255, 0.06)',
            overlay: 'rgba(0, 0, 0, 0.7)',
            
            text: '#E2E8F0',
            textSecondary: '#94A3B8',
            textMuted: '#64748B',
            
            input: 'rgba(12, 18, 34, 0.7)',
            inputText: '#E2E8F0',
            inputPlaceholder: '#64748B',
            inputBorder: 'rgba(255, 255, 255, 0.08)',
            inputFocus: '#818CF8',
            
            shadow: 'rgba(0, 0, 0, 0.5)',
            shadowLg: 'rgba(0, 0, 0, 0.6)',
            
            scrollbar: 'rgba(255, 255, 255, 0.12)',
            scrollbarHover: 'rgba(255, 255, 255, 0.2)',
            
            selection: 'rgba(129, 140, 248, 0.3)',
            
            ripple: 'rgba(255, 255, 255, 0.15)',
            
            // Glass properties oscuras mejoradas
            glass: 'rgba(8, 12, 24, 0.7)',
            glassBorder: 'rgba(255, 255, 255, 0.04)',
            glassShadow: 'rgba(0, 0, 0, 0.5)',
            glassBlur: '24px',
            
            gradient: {
                from: '#818CF8',
                to: '#A78BFA'
            },
            
            chart: {
                line: '#818CF8',
                bar: '#A78BFA',
                pie: ['#818CF8', '#A78BFA', '#F472B6', '#FBBF24', '#34D399', '#60A5FA'],
                area: 'rgba(129, 140, 248, 0.15)'
            }
        },
        
        // Sombras profundas para el efecto dark glass
        shadows: {
            sm: '0 1px 2px rgba(0,0,0,0.4)',
            base: '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
            md: '0 4px 6px rgba(0,0,0,0.4)',
            lg: '0 10px 15px rgba(0,0,0,0.4)',
            xl: '0 20px 25px rgba(0,0,0,0.5)',
            '2xl': '0 25px 50px rgba(0,0,0,0.5)',
            inner: 'inset 0 2px 4px rgba(0,0,0,0.4)'
        },
        
        // Blur intenso
        blur: {
            sm: '8px',
            base: '12px',
            md: '16px',
            lg: '24px',
            xl: '32px'
        }
    });
}
