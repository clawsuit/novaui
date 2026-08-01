/**
 * NovaUI - Table Component (JS)
 */

class NovaUITable extends NovaUIElement {
    constructor(id, props = {}) { super(id, props); }

    _createElement() {
        const wrapper = document.createElement('div');
        wrapper.id = `nu-${this.id}`;
        
        const { columns = [], data = [], pageSize, searchable, sortable,
                striped, hoverable, bordered, compact, selection, className, style } = this.props;
        
        wrapper.className = 'nu-table-wrapper';
        if (className) wrapper.classList.add(...className.split(' '));
        Object.assign(wrapper.style, style);
        
        // Search
        if (searchable) {
            const searchBar = document.createElement('div');
            searchBar.className = 'nu-table-search';
            const searchInput = document.createElement('input');
            searchInput.type = 'text';
            searchInput.placeholder = 'Search...';
            searchInput.className = 'nu-table-search-input';
            searchInput.addEventListener('input', (e) => this._search(e.target.value));
            searchBar.appendChild(searchInput);
            wrapper.appendChild(searchBar);
        }
        
        const table = document.createElement('table');
        table.className = `nu-table ${striped ? 'nu-table-striped' : ''} ${hoverable ? 'nu-table-hover' : ''} ${bordered ? 'nu-table-bordered' : ''} ${compact ? 'nu-table-compact' : ''}`;
        
        // Header
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');
        
        if (selection) {
            const selHeader = document.createElement('th');
            selHeader.className = 'nu-table-sel';
            const selCheck = document.createElement('input');
            selCheck.type = 'checkbox';
            selCheck.addEventListener('change', (e) => {
                table.querySelectorAll('.nu-table-row-checkbox').forEach(cb => cb.checked = e.target.checked);
                this._selectedRows = e.target.checked ? data.map(d => d) : [];
            });
            selHeader.appendChild(selCheck);
            headerRow.appendChild(selHeader);
        }
        
        columns.forEach(col => {
            const th = document.createElement('th');
            th.textContent = col.header || col.title || col.key;
            if (sortable !== false && col.sortable !== false) {
                th.classList.add('nu-table-sortable');
                th.addEventListener('click', () => this._sort(col.key));
            }
            if (col.width) th.style.width = typeof col.width === 'number' ? `${col.width}px` : col.width;
            if (col.align) th.style.align = col.align;
            headerRow.appendChild(th);
        });
        
        thead.appendChild(headerRow);
        table.appendChild(thead);
        
        // Body
        const tbody = document.createElement('tbody');
        this._tbody = tbody;
        this._columns = columns;
        this._allData = data;
        this._sortKey = null;
        this._sortAsc = true;
        this._searchQuery = '';
        this._selectedRows = [];
        
        this._renderRows(tbody, data, columns, selection);
        
        table.appendChild(tbody);
        wrapper.appendChild(table);
        
        // Pagination
        if (pageSize) {
            this._pageSize = pageSize;
            this._currentPage = 0;
            const pagination = this._createPagination(data.length);
            wrapper.appendChild(pagination);
        }
        
        this._table = table;
        this._domElement = wrapper;
        this._injectStyles();
        return wrapper;
    }

    _renderRows(tbody, data, columns, selection) {
        tbody.innerHTML = '';
        data.forEach(row => {
            const tr = document.createElement('tr');
            
            if (selection) {
                const selCell = document.createElement('td');
                selCell.className = 'nu-table-sel';
                const cb = document.createElement('input');
                cb.className = 'nu-table-row-checkbox';
                cb.type = 'checkbox';
                cb.addEventListener('change', (e) => {
                    if (e.target.checked) this._selectedRows.push(row);
                    else this._selectedRows = this._selectedRows.filter(r => r !== row);
                });
                selCell.appendChild(cb);
                tr.appendChild(selCell);
            }
            
            columns.forEach(col => {
                const td = document.createElement('td');
                const val = row[col.key] || row[col.field] || '';
                td.textContent = val;
                if (col.render) td.innerHTML = col.render(val, row);
                if (col.align) td.style.align = col.align;
                tr.appendChild(td);
            });
            
            // NOTA: Click en fila usa dispatchEvent (metodo unico) para evitar duplicacion
            tr.addEventListener('click', () => {
                this.dispatchEvent('click', { row });
            });
            
            tbody.appendChild(tr);
        });
    }

    _sort(key) {
        if (this._sortKey === key) this._sortAsc = !this._sortAsc;
        else { this._sortKey = key; this._sortAsc = true; }
        
        const sorted = [...this._allData].sort((a, b) => {
            const va = a[key] || '', vb = b[key] || '';
            if (typeof va === 'number') return this._sortAsc ? va - vb : vb - va;
            return this._sortAsc ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
        });
        
        this._renderRows(this._tbody, sorted, this._columns, this.props.selection);
        
        // Usar dispatchEvent para evento sort
        this.dispatchEvent('sort', { key, asc: this._sortAsc });
    }

    _search(query) {
        this._searchQuery = query.toLowerCase();
        const filtered = this._allData.filter(row => {
            return Object.values(row).some(v => String(v).toLowerCase().includes(this._searchQuery));
        });
        this._renderRows(this._tbody, filtered, this._columns, this.props.selection);
    }

    _createPagination(total) {
        const container = document.createElement('div');
        container.className = 'nu-table-pagination';
        
        const pages = Math.ceil(total / this._pageSize);
        for (let i = 0; i < pages; i++) {
            const btn = document.createElement('button');
            btn.className = `nu-table-page-btn ${i === 0 ? 'nu-table-page-active' : ''}`;
            btn.textContent = i + 1;
            btn.addEventListener('click', () => {
                const start = i * this._pageSize;
                const end = start + this._pageSize;
                const pageData = this._allData.slice(start, end);
                this._renderRows(this._tbody, pageData, this._columns, this.props.selection);
                container.querySelectorAll('.nu-table-page-btn').forEach(b => b.classList.remove('nu-table-page-active'));
                btn.classList.add('nu-table-page-active');
            });
            container.appendChild(btn);
        }
        return container;
    }

    _injectStyles() {
        if (document.getElementById('nu-table-styles')) return;
        const s = document.createElement('style'); s.id = 'nu-table-styles'; s.textContent = `
            .nu-table-wrapper { width: 100%; overflow-x: auto; }
            .nu-table-search { margin-bottom: 12px; }
            .nu-table-search-input { width: 100%; padding: 8px 12px; border: 1px solid var(--input-border); border-radius: var(--radius-base); background: var(--input); color: var(--input-text); font-family: var(--font-family); font-size: var(--font-size-sm); outline: none; }
            .nu-table-search-input:focus { border-color: var(--input-focus); }
            .nu-table { width: 100%; border-collapse: collapse; font-size: var(--font-size-sm); }
            .nu-table thead { background: var(--surface); }
            .nu-table th { padding: 12px 16px; text-align: left; font-weight: 600; color: var(--text-secondary); border-bottom: 2px solid var(--border); white-space: nowrap; user-select: none; }
            .nu-table th.nu-table-sortable { cursor: pointer; }
            .nu-table th.nu-table-sortable:hover { color: var(--text); }
            .nu-table td { padding: 10px 16px; border-bottom: 1px solid var(--border); color: var(--text); }
            .nu-table-striped tbody tr:nth-child(even) { background: var(--surface); }
            .nu-table-hover tbody tr:hover { background: var(--card); }
            .nu-table-bordered { border: 1px solid var(--border); }
            .nu-table-bordered th, .nu-table-bordered td { border: 1px solid var(--border); }
            .nu-table-compact th, .nu-table-compact td { padding: 6px 10px; font-size: var(--font-size-xs); }
            .nu-table-sel { width: 40px; text-align: center; }
            .nu-table-sel input[type="checkbox"] { cursor: pointer; }
            .nu-table-pagination { display: flex; align-items: center; justify-content: center; gap: 4px; padding: 12px 0; }
            .nu-table-page-btn { padding: 6px 12px; border: 1px solid var(--border); border-radius: var(--radius-sm); background: transparent; color: var(--text); cursor: pointer; font-size: var(--font-size-sm); transition: all var(--transition-fast); }
            .nu-table-page-btn:hover { background: var(--card); }
            .nu-table-page-active { background: var(--primary); color: white; border-color: var(--primary); }
        `;
        document.head.appendChild(s);
    }
}
window.NovaUI.registerComponent('Table', NovaUITable);



