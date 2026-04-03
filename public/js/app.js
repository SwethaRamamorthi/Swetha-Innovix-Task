(function() {
    let state = {
        token: localStorage.getItem('sr_token') || null,
        user: JSON.parse(localStorage.getItem('sr_user')) || null,
        summary: null,
        transactions: [],
        filteredTransactions: [],
        view: 'dashboard'
    };

    const formatINR = (amt) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amt);
    };

    const elements = {
        authOverlay: document.getElementById('auth-overlay'),
        loginForm: document.getElementById('login-form'),
        loginError: document.getElementById('login-error'),
        userName: document.getElementById('user-name'),
        userRole: document.getElementById('user-role-badge'),
        logoutBtn: document.getElementById('logout-btn'),
        viewTitle: document.getElementById('view-title'),
        
        summaryIncome: document.getElementById('summary-income'),
        summaryExpense: document.getElementById('summary-expense'),
        summaryBalance: document.getElementById('summary-balance'),
        
        recentTransactionsBody: document.getElementById('recent-transactions-body'),
        fullTransactionsBody: document.getElementById('full-transactions-body'),
        
        views: {
            dashboard: document.getElementById('dashboard-view'),
            transactions: document.getElementById('transactions-view'),
            reports: document.getElementById('reports-view')
        },
        
        navLinks: {
            dashboard: document.getElementById('nav-dashboard'),
            transactions: document.getElementById('nav-transactions'),
            reports: document.getElementById('nav-reports')
        },

        searchInput: document.getElementById('transaction-search'),
        filterType: document.getElementById('filter-type'),
        exportBtn: document.getElementById('export-csv-btn'),

        transactionModal: document.getElementById('transaction-modal'),
        transactionForm: document.getElementById('transaction-form'),
        closeModalBtn: document.getElementById('close-modal-btn'),
        modalTitle: document.getElementById('modal-title')
    };

    const init = async () => {
        window.addEventListener('hashchange', handleRouting);
        
        if (!state.token) {
            showAuth();
        } else {
            hideAuth();
            updateUserInfo();
            handleRouting();
        }
    };

    const showAuth = () => elements.authOverlay.style.display = 'flex';
    const hideAuth = () => elements.authOverlay.style.display = 'none';

    const updateUserInfo = () => {
        if (state.user) {
            elements.userName.textContent = state.user.name;
            elements.userRole.textContent = state.user.role;
            const avatar = document.getElementById('user-avatar');
            if (avatar) avatar.textContent = state.user.name.charAt(0);
        }
    };

    const handleRouting = () => {
        const hash = window.location.hash.replace('#', '') || 'dashboard';
        switchView(hash);
    };

    const switchView = async (viewId) => {
        if (!elements.views[viewId]) viewId = 'dashboard';
        state.view = viewId;
        
        Object.keys(elements.views).forEach(k => elements.views[k].style.display = k === viewId ? 'block' : 'none');
        Object.keys(elements.navLinks).forEach(k => {
           if(elements.navLinks[k]) elements.navLinks[k].classList.toggle('active', k === viewId);
        });

        if(elements.viewTitle) {
            elements.viewTitle.textContent = {
                dashboard: 'Financial Overview (INR)',
                transactions: 'Detailed Transactions',
                reports: 'Performance Reports'
            }[viewId];
        }

        await loadViewData(viewId);
    };

    const loadViewData = async (viewId) => {
        try {
            if (viewId === 'dashboard') {
                const [summary, recent, trends, categories] = await Promise.all([
                    apiCall('/dashboard/summary'),
                    apiCall('/dashboard/recent'),
                    apiCall('/dashboard/trends').catch(() => []),
                    apiCall('/dashboard/categories').catch(() => [])
                ]);
                renderDashboard(summary, recent.data, trends, categories);
            } else if (viewId === 'transactions') {
                const result = await apiCall('/transactions?limit=100');
                state.transactions = result.data;
                state.filteredTransactions = result.data;
                renderTransactionsTable();
            }
        } catch (err) {}
    };

    const apiCall = async (endpoint, options = {}) => {
        const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${state.token}` };
        const response = await fetch(`/api${endpoint}`, { ...options, headers });
        const result = await response.json();
        if (!response.ok) {
            if (response.status === 401) logout();
            throw new Error(result.message);
        }
        return result.data;
    };

    const renderDashboard = (summary, recent, trends, categories) => {
        if (summary) {
            elements.summaryIncome.textContent = formatINR(summary.totalIncome);
            elements.summaryExpense.textContent = formatINR(summary.totalExpense);
            elements.summaryBalance.textContent = formatINR(summary.netBalance);
        }
        
        elements.recentTransactionsBody.innerHTML = recent.map(t => `
            <tr>
                <td>${new Date(t.date).toLocaleDateString('en-IN')}</td>
                <td>${t.category}</td>
                <td><span class="type-pill ${t.type}">${t.type}</span></td>
                <td style="font-weight:700;">${formatINR(t.amount)}</td>
                <td>
                    ${state.user.role === 'Admin' ? `<button onclick="window.sr.edit('${t.id}')" class="btn-icon"><i class="fas fa-edit"></i></button>` : '<i class="fas fa-lock" style="font-size:10px;opacity:0.3"></i>'}
                </td>
            </tr>
        `).join('');
        
        renderCharts(trends, categories);
    };

    const renderTransactionsTable = () => {
        elements.fullTransactionsBody.innerHTML = state.filteredTransactions.map(t => `
            <tr>
                <td>${new Date(t.date).toLocaleDateString('en-IN')}</td>
                <td>${t.category}</td>
                <td><span class="type-pill ${t.type}">${t.type}</span></td>
                <td style="font-weight:800;color:#0f172a;">${formatINR(t.amount)}</td>
                <td style="font-size:0.8rem;color:#64748b;">${t.notes || '-'}</td>
                <td>
                    ${state.user.role === 'Admin' ? `
                        <button onclick="window.sr.edit('${t.id}')" class="btn-icon"><i class="fas fa-edit"></i></button>
                        <button onclick="window.sr.delete('${t.id}')" class="btn-icon" style="color:var(--danger)"><i class="fas fa-trash"></i></button>
                    ` : '<span style="font-size:11px;color:#cbd5e1">No Access</span>'}
                </td>
            </tr>
        `).join('');
    };

    const handleSearch = () => {
        const query = elements.searchInput.value.toLowerCase();
        const type = elements.filterType.value;
        
        state.filteredTransactions = state.transactions.filter(t => {
            const matchesQuery = t.category.toLowerCase().includes(query) || (t.notes && t.notes.toLowerCase().includes(query));
            const matchesType = type === '' || t.type === type;
            return matchesQuery && matchesType;
        });
        
        renderTransactionsTable();
    };

    const exportToCSV = () => {
        if (!state.filteredTransactions.length) return alert('No data to export');
        
        const headers = ['Date', 'Category', 'Type', 'Amount', 'Notes'];
        const csvContent = [
            headers.join(','),
            ...state.filteredTransactions.map(t => [
                new Date(t.date).toLocaleDateString(),
                t.category,
                t.type,
                t.amount,
                `"${t.notes || ''}"`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `SR_Financia_Report_${new Date().toLocaleDateString()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const openAddModal = () => {
        elements.modalTitle.textContent = 'Add Transaction (₹)';
        elements.transactionForm.reset();
        document.getElementById('trans-id').value = '';
        document.getElementById('trans-date').value = new Date().toISOString().split('T')[0];
        elements.transactionModal.style.display = 'flex';
    };

    const closeModal = () => elements.transactionModal.style.display = 'none';

    const saveTransaction = async (e) => {
        e.preventDefault();
        const id = document.getElementById('trans-id').value;
        const data = {
            amount: document.getElementById('trans-amount').value,
            type: document.getElementById('trans-type').value,
            category: document.getElementById('trans-category').value,
            date: document.getElementById('trans-date').value,
            notes: document.getElementById('trans-notes').value
        };

        try {
            const method = id ? 'PATCH' : 'POST';
            const endpoint = id ? `/transactions/${id}` : '/transactions';
            
            await apiCall(endpoint, { method, body: JSON.stringify(data) });
            closeModal();
            loadViewData(state.view);
        } catch(err) {}
    };

    const logout = () => { localStorage.clear(); window.location.reload(); };

    let charts = { trends: null, category: null };
    const renderCharts = (trends, categories) => {
        const trendsCtx = document.getElementById('trendsChart').getContext('2d');
        const catCtx = document.getElementById('categoryChart').getContext('2d');
        if (charts.trends) charts.trends.destroy();
        if (charts.category) charts.category.destroy();

        if (trends?.length) {
            charts.trends = new Chart(trendsCtx, {
                type: 'line',
                data: {
                    labels: trends.map(t => t.label),
                    datasets: [
                        { label: 'Income (₹)', data: trends.map(t => t.income), borderColor: '#10b981', tension: 0.3, fill: true, backgroundColor: 'rgba(16, 185, 129, 0.1)' },
                        { label: 'Expense (₹)', data: trends.map(t => t.expense), borderColor: '#ef4444', tension: 0.3, fill: true, backgroundColor: 'rgba(239, 68, 68, 0.1)' }
                    ]
                }
            });
        }

        if (categories?.length) {
            charts.category = new Chart(catCtx, {
                type: 'doughnut',
                data: {
                    labels: categories.map(c => c.label),
                    datasets: [{
                        data: categories.map(c => c.value),
                        backgroundColor: ['#6366f1', '#ec4899', '#f59e0b', '#10b981']
                    }]
                }
            });
        }
    };

    window.sr = {
        edit: (id) => {
            const t = state.transactions.find(x => x.id === id);
            if (t) {
                elements.modalTitle.textContent = 'Edit Record';
                document.getElementById('trans-id').value = t.id;
                document.getElementById('trans-amount').value = t.amount;
                document.getElementById('trans-type').value = t.type;
                document.getElementById('trans-category').value = t.category;
                document.getElementById('trans-date').value = (t.date || '').split('T')[0];
                document.getElementById('trans-notes').value = t.notes || '';
                elements.transactionModal.style.display = 'flex';
            }
        },
        delete: async (id) => {
            if (confirm('Delete this record?')) {
                try {
                    await apiCall(`/transactions/${id}`, { method: 'DELETE' });
                    loadViewData(state.view);
                } catch(err){}
            }
        }
    };

    if (elements.loginForm) {
        elements.loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            try {
                const data = await apiCall('/auth/login', { method: 'POST', body: JSON.stringify({ email: document.getElementById('login-email').value, password: document.getElementById('login-password').value }) });
                state.token = data.token; state.user = data.user;
                localStorage.setItem('sr_token', data.token); localStorage.setItem('sr_user', JSON.stringify(data.user));
                hideAuth(); updateUserInfo(); handleRouting();
            } catch(err) {
                if(elements.loginError) {
                    elements.loginError.textContent = err.message;
                    elements.loginError.style.display = 'block';
                }
            }
        });
    }

    if (elements.logoutBtn) elements.logoutBtn.addEventListener('click', logout);
    if (elements.searchInput) elements.searchInput.addEventListener('input', handleSearch);
    if (elements.filterType) elements.filterType.addEventListener('change', handleSearch);
    if (elements.exportBtn) elements.exportBtn.addEventListener('click', exportToCSV);
    document.querySelectorAll('.btn-add-transaction').forEach(b => b.addEventListener('click', openAddModal));
    if (elements.closeModalBtn) elements.closeModalBtn.addEventListener('click', closeModal);
    if (elements.transactionForm) elements.transactionForm.addEventListener('submit', saveTransaction);
    window.onclick = (e) => { if (e.target === elements.transactionModal) closeModal(); };

    init();
})();
