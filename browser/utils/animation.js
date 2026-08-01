/**
 * NovaUI - Animation Utilities
 * Animation presets, easing functions, and transition helpers
 */

const NovaUIAnimations = {
    /**
     * Easing functions (as CSS cubic-bezier strings)
     */
    easings: {
        linear: 'linear',
        quadIn: 'cubic-bezier(0.55, 0.085, 0.68, 0.53)',
        quadOut: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        quadInOut: 'cubic-bezier(0.455, 0.03, 0.515, 0.955)',
        cubicIn: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
        cubicOut: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
        cubicInOut: 'cubic-bezier(0.645, 0.045, 0.355, 1)',
        quartIn: 'cubic-bezier(0.895, 0.03, 0.685, 0.22)',
        quartOut: 'cubic-bezier(0.165, 0.84, 0.44, 1)',
        quartInOut: 'cubic-bezier(0.77, 0, 0.175, 1)',
        quintIn: 'cubic-bezier(0.755, 0.05, 0.855, 0.06)',
        quintOut: 'cubic-bezier(0.23, 1, 0.32, 1)',
        quintInOut: 'cubic-bezier(0.86, 0, 0.07, 1)',
        expoIn: 'cubic-bezier(0.95, 0.05, 0.795, 0.035)',
        expoOut: 'cubic-bezier(0.19, 1, 0.22, 1)',
        expoInOut: 'cubic-bezier(1, 0, 0, 1)',
        circIn: 'cubic-bezier(0.6, 0.04, 0.98, 0.335)',
        circOut: 'cubic-bezier(0.075, 0.82, 0.165, 1)',
        circInOut: 'cubic-bezier(0.785, 0.135, 0.15, 0.86)',
        backIn: 'cubic-bezier(0.6, -0.28, 0.735, 0.045)',
        backOut: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        backInOut: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)'
    },

    /**
     * Animation presets (CSS keyframe strings)
     */
    presets: {
        fadeIn: {
            animation: 'nu-fade-in',
            duration: 200,
            fill: 'forwards'
        },
        fadeOut: {
            animation: 'nu-fade-out',
            duration: 200,
            fill: 'forwards'
        },
        slideInUp: {
            animation: 'nu-slide-in-up',
            duration: 300,
            fill: 'forwards'
        },
        slideInDown: {
            animation: 'nu-slide-in-down',
            duration: 300,
            fill: 'forwards'
        },
        slideInLeft: {
            animation: 'nu-slide-in-left',
            duration: 300,
            fill: 'forwards'
        },
        slideInRight: {
            animation: 'nu-slide-in-right',
            duration: 300,
            fill: 'forwards'
        },
        scaleIn: {
            animation: 'nu-scale-in',
            duration: 200,
            fill: 'forwards',
            easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
        },
        zoomIn: {
            animation: 'nu-zoom-in',
            duration: 300,
            fill: 'forwards',
            easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
        },
        bounceIn: {
            animation: 'nu-bounce-in',
            duration: 500,
            fill: 'forwards'
        }
    },

    /**
     * Apply an animation to a DOM element
     */
    applyAnimation(element, animationName, duration, options = {}) {
        if (!element) return;
        
        const preset = this.presets[animationName];
        if (!preset) return;
        
        const animDuration = duration || preset.duration;
        const easing = options.easing || preset.easing || 'ease';
        
        element.style.animation = `${preset.animation} ${animDuration}ms ${easing} ${preset.fill}`;
        
        if (options.onEnd) {
            const handler = () => {
                options.onEnd();
                element.removeEventListener('animationend', handler);
            };
            element.addEventListener('animationend', handler);
        }
    },

    /**
     * Remove animation from element
     */
    removeAnimation(element) {
        if (!element) return;
        element.style.animation = '';
    },

    /**
     * Create a smooth transition for a property change
     */
    transitionProperty(element, property, value, duration = 200, easing = 'ease') {
        if (!element) return;
        
        element.style.transition = `${property} ${duration}ms ${easing}`;
        element.style[property] = value;
        
        setTimeout(() => {
            element.style.transition = '';
        }, duration + 50);
    },

    /**
     * Animate with requestAnimationFrame (JS-based animation)
     */
    animateJS(element, properties, duration = 300, easing = 'easeOut') {
        return new Promise((resolve) => {
            if (!element) { resolve(); return; }
            
            const startTime = performance.now();
            const startValues = {};
            const changes = {};
            
            for (const [prop, endValue] of Object.entries(properties)) {
                const startValue = parseFloat(element.style[prop] || 0);
                startValues[prop] = startValue;
                changes[prop] = endValue - startValue;
            }
            
            const animate = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easedProgress = this.getEasedProgress(progress, easing);
                
                for (const prop of Object.keys(properties)) {
                    const value = startValues[prop] + changes[prop] * easedProgress;
                    if (prop === 'opacity') {
                        element.style[prop] = value;
                    } else {
                        element.style[prop] = `${value}px`;
                    }
                }
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    resolve();
                }
            };
            
            requestAnimationFrame(animate);
        });
    },

    /**
     * Get eased progress value
     */
    getEasedProgress(t, easing) {
        const easings = {
            linear: t => t,
            easeIn: t => t * t,
            easeOut: t => t * (2 - t),
            easeInOut: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
            cubicOut: t => --t * t * t + 1,
            cubicIn: t => t * t * t,
            quartOut: t => 1 - (--t) * t * t * t,
            backOut: t => 1 + (--t) * t * ((1.70158 + 1) * t + 1.70158),
            bounceOut: t => {
                if (t < 1/2.75) return 7.5625 * t * t;
                if (t < 2/2.75) return 7.5625 * (t -= 1.5/2.75) * t + 0.75;
                if (t < 2.5/2.75) return 7.5625 * (t -= 2.25/2.75) * t + 0.9375;
                return 7.5625 * (t -= 2.625/2.75) * t + 0.984375;
            }
        };
        return (easings[easing] || easings.linear)(t);
    }
};

// Expose globally
window.NUAnim = NovaUIAnimations;
