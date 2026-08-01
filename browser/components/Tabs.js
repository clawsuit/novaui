/**
 * NovaUI - Tabs Component (JS)
 */

class NovaUITabs extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const wrapper = document.createElement('div');
        wrapper.id = `nu-${this.id}`;
        
        const { tabs = [], defaultTab = 0, variant = 'default', color = 'primary',
                size = 'md', fullWidth, animated = true, placement = 'top', className, style } = this.props;
        
        wrapper.className = `nu-tabs nu-tabs-${variant} nu-tabs-${placement}`;
        if (fullWidth) wrapper.classList.add('nu-tabs-full');
        if (className) wrapper.classList.add(...className.split(' '));
        Object.assign(wrapper.style, style);
        
        const tabBar = document.createElement('div');
        tabBar.className = `nu-tabs-bar`;
        
        const indicator = document.createElement('div');
        indicator.className = 'nu-tabs-indicator';
        tabBar.appendChild(indicator);
        
        const panels = document.createElement('div');
        panels.className = 'nu-tabs-panels';
        
        this._tabsData = tabs;
        this._activeIndex = defaultTab;
        this._tabButtons = [];
        this._tabPanels = [];
        
        tabs.forEach((tab, i) => {
            const btn = document.createElement('button');
            btn.className = `nu-tab-btn ${i === defaultTab ? 'nu-tab-active' : ''}`;
            btn.textContent = tab.label || tab.title || `Tab ${i + 1}`;
            if (tab.icon) btn.innerHTML = `<span class="nu-tab-icon">${tab.icon}</span> ${btn.textContent}`;
            
            btn.addEventListener('click', () => this._activateTab(i));
            tabBar.appendChild(btn);
            this._tabButtons.push(btn);
            
            const panel = document.createElement('div');
            panel.className = `nu-tab-panel ${i === defaultTab ? 'nu-tab-panel-active' : ''}`;
            if (animated) panel.classList.add('nu-tab-panel-animated');
            panel.innerHTML = tab.content || '';
            panels.appendChild(panel);
            this._tabPanels.push(panel);
        });
        
        wrapper.appendChild(tabBar);
        wrapper.appendChild(panels);
        
        if (tabs.length > 0) this._updateIndicator(defaultTab);
        
        this._tabBar = tabBar;
        this._indicator = indicator;
        this._domElement = wrapper;
        this._injectStyles();
        return wrapper;
    }

    _activateTab(index) {
        if (index === this._activeIndex) return;
        
        this._tabButtons.forEach((btn, i) => {
            btn.classList.toggle('nu-tab-active', i === index);
        });
        this._tabPanels.forEach((panel, i) => {
            panel.classList.toggle('nu-tab-panel-active', i === index);
        });
        
        this._activeIndex = index;
        this._updateIndicator(index);
        this.props.activeTab = index;
        
        // Usar dispatchEvent (metodo unico en element.js) para evitar duplicacion
        this.dispatchEvent('change', { index });
    }

    _updateIndicator(index) {
        const btn = this._tabButtons[index];
        if (!btn) return;
        this._indicator.style.width = `${btn.offsetWidth}px`;
        this._indicator.style.transform = `translateX(${btn.offsetLeft}px)`;
    }

    _injectStyles() {
        if (document.getElementById('nu-tabs-styles')) return;
        const s = document.createElement('style'); s.id = 'nu-tabs-styles'; s.textContent = `
            .nu-tabs { display: flex; flex-direction: column; width: 100%; }
            .nu-tabs-bar { display: flex; position: relative; gap: 0; border-bottom: 1px solid var(--border); }
            .nu-tab-btn { display: flex; align-items: center; gap: 6px; padding: 10px 16px; border: none; background: transparent; color: var(--text-secondary); font-family: var(--font-family); font-size: var(--font-size-base); cursor: pointer; transition: all var(--transition-fast); white-space: nowrap; }
            .nu-tab-btn:hover { color: var(--text); }
            .nu-tab-active { color: var(--primary); }
            .nu-tabs-indicator { position: absolute; bottom: 0; height: 2px; background: var(--primary); transition: all var(--transition-normal); }
            .nu-tabs-panels { padding: 16px 0; }
            .nu-tab-panel { display: none; }
            .nu-tab-panel-active { display: block; }
            .nu-tab-panel-animated { animation: nu-fade-in 0.2s ease; }
            .nu-tabs-full .nu-tab-btn { flex: 1; justify-content: center; }
            .nu-tabs-underlined .nu-tabs-bar { border-bottom: none; }
            .nu-tabs-underlined .nu-tab-btn { border-bottom: 2px solid transparent; }
            .nu-tabs-underlined .nu-tab-active { border-bottom-color: var(--primary); }
            .nu-tabs-pills .nu-tab-btn { border-radius: var(--radius-full); }
            .nu-tabs-pills .nu-tab-active { background: var(--primary); color: white; }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('Tabs', NovaUITabs);

