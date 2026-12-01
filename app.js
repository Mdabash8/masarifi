(() => {
  'use strict';

  const STORAGE_KEY = 'masarifi_pwa_data_v1';

  const EXPENSE_CATEGORIES = [
    { id: 'groceries', name: 'سوبر ماركت وبيت', icon: '🛒', color: '#0f766e' },
    { id: 'food', name: 'أكل وشرب وكافيه', icon: '☕', color: '#d97706' },
    { id: 'transport', name: 'مواصلات وبنزين', icon: '🚗', color: '#2563eb' },
    { id: 'bills', name: 'فواتير وشحن ونت', icon: '💡', color: '#dc2626' },
    { id: 'rent', name: 'إيجار وسكن', icon: '🏠', color: '#7c2d12' },
    { id: 'health', name: 'صحة وأدوية', icon: '💊', color: '#e11d48' },
    { id: 'shopping', name: 'لبس ومشتريات', icon: '🛍️', color: '#0284c7' },
    { id: 'fun', name: 'خروجات وترفيه', icon: '🎬', color: '#ca8a04' },
    { id: 'family', name: 'مصاريف عائلية وتعليم', icon: '👨‍👩‍👧', color: '#15803d' },
    { id: 'gameya_out', name: 'قسط جمعية', icon: '🤝', color: '#0d9488' },
    { id: 'debt_out', name: 'سداد دين / سلفة', icon: '💸', color: '#b91c1c' },
    { id: 'other_exp', name: 'مصاريف أخرى', icon: '📦', color: '#57534e' }
  ];

  const INCOME_CATEGORIES = [
    { id: 'salary', name: 'مرتب شهري', icon: '💼', color: '#15803d' },
    { id: 'freelance', name: 'شغل حر / إضافي', icon: '💻', color: '#0f766e' },
    { id: 'bonus', name: 'مكافأة / حافز', icon: '🎯', color: '#ca8a04' },
    { id: 'profit', name: 'أرباح واستثمار', icon: '📈', color: '#2563eb' },
    { id: 'gameya_in', name: 'قبض جمعية', icon: '🎉', color: '#059669' },
    { id: 'debt_in', name: 'تحصيل دين / سلفة', icon: '💵', color: '#0284c7' },
    { id: 'other_inc', name: 'دخل آخر', icon: '✨', color: '#4b5563' }
  ];

  const ARABIC_MONTHS = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  // Safe Storage Wrapper
  const storage = {
    mem: null,
    get() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return this.mem;
      }
    },
    set(data) {
      this.mem = data;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (_) {
        // Fallback silently in restricted iframe contexts
      }
    }
  };

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getCurrentMonthKey() {
    return getTodayISO().slice(0, 7);
  }

  function shiftMonth(monthKey, delta) {
    const [y, m] = monthKey.split('-').map(Number);
    const dt = new Date(y, m - 1 + delta, 1);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
  }

  function formatMonthArabic(monthKey) {
    const [y, m] = monthKey.split('-').map(Number);
    return `${ARABIC_MONTHS[m - 1]} ${y}`;
  }

  function createDemoData() {
    const curMonth = getCurrentMonthKey();
    const prev1 = shiftMonth(curMonth, -1);
    const prev2 = shiftMonth(curMonth, -2);

    return {
      isDemo: true,
      currency: 'ج.م',
      theme: 'light',
      hideAmounts: false,
      wallets: [
        { id: 'w_cash', name: 'الكاش (في الجيب)', type: 'نقدي يومي', icon: '💵', initialBalance: 1850 },
        { id: 'w_bank', name: 'الحساب البنكي', type: 'بنك / إنستاباي', icon: '🏦', initialBalance: 14500 },
        { id: 'w_vf', name: 'فودافون كاش', type: 'محفظة موبايل', icon: '📱', initialBalance: 2400 },
        { id: 'w_save', name: 'تحويشة الطوارئ', type: 'ادخار', icon: '🔒', initialBalance: 10000 }
      ],
      transactions: [
        { id: uid('tx'), type: 'income', amount: 18000, category: 'salary', walletId: 'w_bank', date: `${curMonth}-01`, note: 'مرتب الشهر الأساسي' },
        { id: uid('tx'), type: 'income', amount: 3200, category: 'freelance', walletId: 'w_vf', date: `${curMonth}-05`, note: 'تاسك تصميم خارجي' },
        { id: uid('tx'), type: 'expense', amount: 4500, category: 'rent', walletId: 'w_bank', date: `${curMonth}-02`, note: 'إيجار الشقة الشهري', recurringId: 'rec_rent' },
        { id: uid('tx'), type: 'expense', amount: 1650, category: 'groceries', walletId: 'w_cash', date: `${curMonth}-04`, note: 'طلبات البيت وخزين الشهر' },
        { id: uid('tx'), type: 'expense', amount: 480, category: 'transport', walletId: 'w_cash', date: `${curMonth}-06`, note: 'تفويلة بنزين ومواصلات' },
        { id: uid('tx'), type: 'expense', amount: 620, category: 'food', walletId: 'w_vf', date: `${curMonth}-07`, note: 'غدا وقهوة مع الصحاب' },
        { id: uid('tx'), type: 'transfer', amount: 2000, fee: 0, walletId: 'w_bank', toWalletId: 'w_cash', date: `${curMonth}-03`, note: 'سحب كاش من ماكينة ATM' },
        { id: uid('tx'), type: 'expense', amount: 2000, category: 'gameya_out', walletId: 'w_bank', date: `${curMonth}-05`, note: 'قسط جمعية الشغل' },
        // Previous months for 6-month chart
        { id: uid('tx'), type: 'income', amount: 18000, category: 'salary', walletId: 'w_bank', date: `${prev1}-01`, note: 'مرتب الشهر' },
        { id: uid('tx'), type: 'expense', amount: 13400, category: 'groceries', walletId: 'w_bank', date: `${prev1}-15`, note: 'إجمالي مصاريف الشهر السابق' },
        { id: uid('tx'), type: 'income', amount: 19500, category: 'salary', walletId: 'w_bank', date: `${prev2}-01`, note: 'مرتب وحافز' },
        { id: uid('tx'), type: 'expense', amount: 14900, category: 'rent', walletId: 'w_bank', date: `${prev2}-14`, note: 'إجمالي مصاريف الشهر' }
      ],
      budgets: {
        totalLimit: 14000,
        categories: {
          groceries: 3500,
          food: 1200,
          transport: 1500,
          bills: 1000,
          fun: 1000
        }
      },
      recurring: [
        { id: 'rec_rent', title: 'إيجار الشقة', kind: 'expense', amount: 4500, category: 'rent', walletId: 'w_bank', dayOfMonth: 2, paidMonths: [curMonth] },
        { id: 'rec_net', title: 'فاتورة الإنترنت الأرضي وباقة الموبايل', kind: 'expense', amount: 680, category: 'bills', walletId: 'w_vf', dayOfMonth: 10, paidMonths: [] },
        { id: 'rec_elec', title: 'شحن كارت الكهرباء والغاز', kind: 'expense', amount: 450, category: 'bills', walletId: 'w_vf', dayOfMonth: 12, paidMonths: [] },
        { id: 'rec_salary', title: 'المرتب الشهري الثابت', kind: 'income', amount: 18000, category: 'salary', walletId: 'w_bank', dayOfMonth: 1, paidMonths: [curMonth] }
      ],
      debts: [
        { id: 'd_1', person: 'أحمد محمود', direction: 'owed_to_me', totalAmount: 2500, paidAmount: 1000, dueDate: `${curMonth}-25`, note: 'سلفة شخصية على دفعتين' },
        { id: 'd_2', person: 'قسط صيانة الموبايل (أخويا)', direction: 'owed_by_me', totalAmount: 1800, paidAmount: 600, dueDate: `${curMonth}-28`, note: 'باقي تمن تصليح الشاشة' }
      ],
      gameyat: [
        { id: 'g_1', name: 'جمعية الشغل', monthlyAmount: 2000, totalMonths: 10, myTurnMonth: 6, paidCount: 4, payoutReceived: false, defaultWalletId: 'w_bank' }
      ]
    };
  }

  function createEmptyData() {
    return {
      isDemo: false,
      currency: state?.data?.currency || 'ج.م',
      theme: state?.data?.theme || 'light',
      hideAmounts: false,
      wallets: [
        { id: 'w_cash', name: 'الكاش (في الجيب)', type: 'نقدي يومي', icon: '💵', initialBalance: 0 },
        { id: 'w_bank', name: 'الحساب البنكي / إنستاباي', type: 'بنك', icon: '🏦', initialBalance: 0 },
        { id: 'w_vf', name: 'فودافون كاش / محفظة إلكترونية', type: 'محفظة موبايل', icon: '📱', initialBalance: 0 }
      ],
      transactions: [],
      budgets: {
        totalLimit: 0,
        categories: {}
      },
      recurring: [],
      debts: [],
      gameyat: []
    };
  }

  const state = {
    data: storage.get() || createDemoData(),
    activeTab: 'home',
    activeMonth: getCurrentMonthKey(),
    txFilter: 'all',
    txSearch: '',
    deferredInstallPrompt: null
  };

  function saveState() {
    storage.set(state.data);
  }

  // Helpers
  function formatMoney(amount, showCurrency = true) {
    if (state.data.hideAmounts) {
      return showCurrency ? `•••• ${state.data.currency}` : '••••';
    }
    const num = Number(amount || 0);
    const formatted = num.toLocaleString('en-US', {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    });
    return showCurrency ? `${formatted} ${state.data.currency}` : formatted;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCategoryMeta(type, catId) {
    if (type === 'transfer') {
      return { id: 'transfer', name: 'تحويل بين المحافظ', icon: '⇄', color: '#0284c7' };
    }
    const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    return list.find((c) => c.id === catId) || list[list.length - 1];
  }

  function getWalletById(id) {
    return state.data.wallets.find((w) => w.id === id);
  }

  function computeWalletBalances() {
    const map = {};
    for (const w of state.data.wallets) {
      map[w.id] = Number(w.initialBalance || 0);
    }
    for (const tx of state.data.transactions) {
      const amt = Number(tx.amount || 0);
      if (tx.type === 'income' && map[tx.walletId] !== undefined) {
        map[tx.walletId] += amt;
      } else if (tx.type === 'expense' && map[tx.walletId] !== undefined) {
        map[tx.walletId] -= amt;
      } else if (tx.type === 'transfer') {
        const fee = Number(tx.fee || 0);
        if (map[tx.walletId] !== undefined) map[tx.walletId] -= (amt + fee);
        if (map[tx.toWalletId] !== undefined) map[tx.toWalletId] += amt;
      }
    }
    return map;
  }

  function getMonthTransactions(monthKey) {
    return state.data.transactions
      .filter((tx) => (tx.date || '').startsWith(monthKey))
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }

  function getMonthStats(monthKey) {
    const list = getMonthTransactions(monthKey);
    let income = 0;
    let expense = 0;
    const byCat = {};
    for (const tx of list) {
      const amt = Number(tx.amount || 0);
      if (tx.type === 'income') {
        income += amt;
      } else if (tx.type === 'expense') {
        expense += amt;
        byCat[tx.category] = (byCat[tx.category] || 0) + amt;
      } else if (tx.type === 'transfer' && tx.fee > 0) {
        expense += Number(tx.fee);
        byCat.bills = (byCat.bills || 0) + Number(tx.fee);
      }
    }
    return { income, expense, net: income - expense, byCat, list };
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast-msg');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // Modal Engine
  function openModal(title, htmlContent, onMount) {
    document.getElementById('modal-title').textContent = title;
    const body = document.getElementById('modal-body');
    body.innerHTML = htmlContent;
    document.getElementById('modal-backdrop').classList.add('open');
    if (typeof onMount === 'function') onMount(body);
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.remove('open');
    document.getElementById('modal-body').innerHTML = '';
  }

  // Apply Theme
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.data.theme || 'light');
  }

  // ==================== RENDERERS ====================

  function renderAll() {
    applyTheme();
    document.getElementById('current-month-label').textContent = formatMonthArabic(state.activeMonth);
    document.getElementById('select-currency').value = state.data.currency;
    document.getElementById('demo-banner').style.display = state.data.isDemo ? 'flex' : 'none';

    renderHome();
    renderWallets();
    renderBudgetsAndRecurring();
    renderDebtsAndGameyat();
    renderReports();
  }

  function renderHome() {
    const balances = computeWalletBalances();
    const totalBalance = Object.values(balances).reduce((a, b) => a + b, 0);
    const stats = getMonthStats(state.activeMonth);

    document.getElementById('wallets-count-badge').textContent = `${state.data.wallets.length} محافظ`;
    document.getElementById('hero-total-balance').textContent = formatMoney(totalBalance);
    document.getElementById('hero-month-income').textContent = `+${formatMoney(stats.income, false)}`;
    document.getElementById('hero-month-expense').textContent = `-${formatMoney(stats.expense, false)}`;
    const netPrefix = stats.net >= 0 ? '+' : '';
    document.getElementById('hero-month-net').textContent = `${netPrefix}${formatMoney(stats.net, false)}`;

    // Smart Alerts
    const alerts = [];
    const totalLimit = Number(state.data.budgets.totalLimit || 0);
    if (totalLimit > 0) {
      const pct = Math.round((stats.expense / totalLimit) * 100);
      if (pct >= 100) {
        alerts.push({
          level: 'danger',
          text: `تنبيه: تجاوزت الميزانية الشهرية بنسبة ${pct}% (صرفت ${formatMoney(stats.expense)} من ${formatMoney(totalLimit)})`,
          actionLabel: 'الميزانية',
          actionTab: 'budgets'
        });
      } else if (pct >= 80) {
        alerts.push({
          level: 'warn',
          text: `خلي بالك: استهلكت ${pct}% من ميزانية الشهر (متبقي ${formatMoney(totalLimit - stats.expense)})`,
          actionLabel: 'الميزانية',
          actionTab: 'budgets'
        });
      }
    }

    // Category budget alerts
    for (const [catId, limitVal] of Object.entries(state.data.budgets.categories || {})) {
      const limit = Number(limitVal || 0);
      if (limit <= 0) continue;
      const spent = stats.byCat[catId] || 0;
      const pct = Math.round((spent / limit) * 100);
      if (pct >= 85) {
        const meta = getCategoryMeta('expense', catId);
        alerts.push({
          level: pct >= 100 ? 'danger' : 'warn',
          text: `${meta.icon} بند "${meta.name}" وصل لـ ${pct}% من ميزانيته (${formatMoney(spent)} / ${formatMoney(limit)})`,
          actionLabel: 'مراجعة',
          actionTab: 'budgets'
        });
      }
    }

    // Unpaid recurring bills in current month
    const unpaidExpenses = state.data.recurring.filter(
      (r) => r.kind === 'expense' && !(r.paidMonths || []).includes(state.activeMonth)
    );
    if (unpaidExpenses.length > 0) {
      const sumUnpaid = unpaidExpenses.reduce((s, r) => s + Number(r.amount || 0), 0);
      alerts.push({
        level: 'warn',
        text: `عندك ${unpaidExpenses.length} مصاريف ثابتة لسه ما اتسجلتش الشهر ده بإجمالي ${formatMoney(sumUnpaid)}`,
        actionLabel: 'سداد الآن',
        actionTab: 'budgets'
      });
    }

    const alertsEl = document.getElementById('home-alerts');
    alertsEl.innerHTML = alerts
      .slice(0, 3)
      .map(
        (a) => `
      <div class="alert-item ${a.level === 'danger' ? 'alert-danger' : 'alert-warn'}">
        <span>${escapeHtml(a.text)}</span>
        <button class="btn-soft" data-goto-tab="${a.actionTab}" type="button" style="flex-shrink:0;">${escapeHtml(a.actionLabel)}</button>
      </div>`
      )
      .join('');

    // Wallets Strip
    const stripEl = document.getElementById('home-wallets-strip');
    stripEl.innerHTML = state.data.wallets
      .map((w) => {
        const bal = balances[w.id] || 0;
        return `
        <div class="wallet-card">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <span class="wallet-badge">${escapeHtml(w.icon || '💳')}</span>
            <span class="wallet-type">${escapeHtml(w.type || '')}</span>
          </div>
          <div>
            <p class="wallet-name">${escapeHtml(w.name)}</p>
            <div class="wallet-balance num" style="margin-top:4px;">${formatMoney(bal)}</div>
          </div>
        </div>`;
      })
      .join('');

    // Transactions List
    const q = state.txSearch.trim().toLowerCase();
    const filtered = stats.list.filter((tx) => {
      if (state.txFilter !== 'all' && tx.type !== state.txFilter) return false;
      if (!q) return true;
      const cat = getCategoryMeta(tx.type, tx.category);
      const wallet = getWalletById(tx.walletId);
      const hay = `${tx.note || ''} ${cat.name} ${wallet?.name || ''} ${tx.amount}`.toLowerCase();
      return hay.includes(q);
    });

    document.getElementById('tx-count-label').textContent = `${filtered.length} حركة`;
    const txContainer = document.getElementById('tx-list-container');

    if (filtered.length === 0) {
      txContainer.innerHTML = `<div class="empty-state">لا توجد معاملات مسجلة في ${formatMonthArabic(state.activeMonth)} تطابق البحث.<br/>اضغط <strong>+ تسجيل مصروف</strong> أو زر <strong>+</strong> لإضافة أول حركة.</div>`;
    } else {
      txContainer.innerHTML = filtered
        .map((tx) => {
          const cat = getCategoryMeta(tx.type, tx.category);
          const fromW = getWalletById(tx.walletId);
          const toW = tx.toWalletId ? getWalletById(tx.toWalletId) : null;
          const walletLabel =
            tx.type === 'transfer'
              ? `من ${fromW?.name || 'محفظة'} ← ${toW?.name || 'محفظة'}`
              : fromW?.name || 'محفظة';
          const sign = tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : '⇄ ';
          const title = tx.note ? tx.note : cat.name;

          return `
          <div class="tx-item">
            <div class="tx-main">
              <div class="tx-icon ${tx.type}">${cat.icon}</div>
              <div class="tx-info">
                <p class="tx-title">${escapeHtml(title)}</p>
                <div class="tx-meta">
                  <span>${escapeHtml(cat.name)}</span>
                  <span>•</span>
                  <span>${escapeHtml(walletLabel)}</span>
                  <span>•</span>
                  <span class="num">${escapeHtml(tx.date)}</span>
                </div>
              </div>
            </div>
            <div class="tx-right">
              <span class="tx-amount ${tx.type} num">${sign}${formatMoney(tx.amount)}</span>
              <button class="icon-btn" data-edit-tx="${tx.id}" type="button" title="تعديل أو حذف" style="width:30px; height:30px;">✎</button>
            </div>
          </div>`;
        })
        .join('');
    }
  }

  function renderWallets() {
    const balances = computeWalletBalances();
    const grid = document.getElementById('wallets-full-grid');

    grid.innerHTML = state.data.wallets
      .map((w) => {
        const bal = balances[w.id] || 0;
        return `
        <div class="wallet-card">
          <div style="display:flex; align-items:center; justify-content:space-between;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span class="wallet-badge">${escapeHtml(w.icon || '💳')}</span>
              <div>
                <p class="wallet-name">${escapeHtml(w.name)}</p>
                <span class="wallet-type">${escapeHtml(w.type || 'محفظة')}</span>
              </div>
            </div>
          </div>
          <div class="wallet-balance num" style="font-size:1.35rem; margin:6px 0;">${formatMoney(bal)}</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="btn-soft" data-adjust-wallet="${w.id}" type="button">تعديل الرصيد</button>
            <button class="btn-soft" data-transfer-from="${w.id}" type="button">تحويل منها</button>
            ${
              state.data.wallets.length > 1
                ? `<button class="btn-danger-soft" data-delete-wallet="${w.id}" type="button">حذف</button>`
                : ''
            }
          </div>
        </div>`;
      })
      .join('');
  }

  function renderBudgetsAndRecurring() {
    const stats = getMonthStats(state.activeMonth);
    const totalLimit = Number(state.data.budgets.totalLimit || 0);
    const catBudgets = state.data.budgets.categories || {};

    let budgetHtml = '';
    if (totalLimit <= 0 && Object.keys(catBudgets).length === 0) {
      budgetHtml = `<div class="empty-state">لم تحدد ميزانية شهرية بعد. اضغط <strong>تعديل الميزانية</strong> لتحديد سقف الصرف الشهري وتفعيل التنبيهات الذكية.</div>`;
    } else {
      if (totalLimit > 0) {
        const pct = Math.min(100, Math.round((stats.expense / totalLimit) * 100));
        const rawPct = Math.round((stats.expense / totalLimit) * 100);
        const rem = totalLimit - stats.expense;
        const barClass = rawPct >= 100 ? 'over' : rawPct >= 80 ? 'warn' : '';
        budgetHtml += `
        <div class="item-box" style="margin-bottom:12px;">
          <div class="item-row">
            <strong>إجمالي ميزانية الشهر (${formatMonthArabic(state.activeMonth)})</strong>
            <span class="num" style="font-weight:800;">${formatMoney(stats.expense)} / ${formatMoney(totalLimit)} (${rawPct}%)</span>
          </div>
          <div class="progress-track"><div class="progress-fill ${barClass}" style="width:${pct}%;"></div></div>
          <div style="font-size:0.82rem; color:var(--text-secondary);">
            ${
              rem >= 0
                ? `متبقي لك للصرف هذا الشهر: <strong class="num">${formatMoney(rem)}</strong>`
                : `تجاوزت الميزانية المحددة بمقدار: <strong class="num" style="color:var(--expense);">${formatMoney(Math.abs(rem))}</strong>`
            }
          </div>
        </div>`;
      }

      const catEntries = Object.entries(catBudgets).filter(([, lim]) => Number(lim) > 0);
      if (catEntries.length > 0) {
        budgetHtml += `<div class="stack-list">` + catEntries.map(([catId, limVal]) => {
          const limit = Number(limVal);
          const spent = stats.byCat[catId] || 0;
          const rawPct = Math.round((spent / limit) * 100);
          const pct = Math.min(100, rawPct);
          const barClass = rawPct >= 100 ? 'over' : rawPct >= 80 ? 'warn' : '';
          const meta = getCategoryMeta('expense', catId);
          return `
          <div class="item-box">
            <div class="item-row">
              <span>${meta.icon} <strong>${escapeHtml(meta.name)}</strong></span>
              <span class="num" style="font-size:0.86rem; font-weight:700;">${formatMoney(spent)} من ${formatMoney(limit)} (${rawPct}%)</span>
            </div>
            <div class="progress-track"><div class="progress-fill ${barClass}" style="width:${pct}%;"></div></div>
          </div>`;
        }).join('') + `</div>`;
      }
    }
    document.getElementById('budgets-overview-container').innerHTML = budgetHtml;

    // Recurring List
    const recEl = document.getElementById('recurring-list-container');
    if (state.data.recurring.length === 0) {
      recEl.innerHTML = `<div class="empty-state">لا توجد مصاريف أو التزامات ثابتة مسجلة. أضف الإيجار، باقة الإنترنت، الكهرباء، أو المرتب لتسجيلها بضغطة زر كل شهر.</div>`;
    } else {
      recEl.innerHTML = state.data.recurring
        .map((r) => {
          const isPaid = (r.paidMonths || []).includes(state.activeMonth);
          const meta = getCategoryMeta(r.kind, r.category);
          const wallet = getWalletById(r.walletId);
          return `
          <div class="item-box">
            <div class="item-row">
              <div style="display:flex; align-items:center; gap:10px;">
                <span class="tx-icon ${r.kind}" style="width:36px; height:36px; font-size:1rem;">${meta.icon}</span>
                <div>
                  <strong style="font-size:0.95rem;">${escapeHtml(r.title)}</strong>
                  <div style="font-size:0.78rem; color:var(--text-muted);">
                    يوم ${r.dayOfMonth || 1} شهرياً • ${escapeHtml(wallet?.name || 'محفظة')} • ${r.kind === 'income' ? 'دخل ثابت' : 'مصروف ثابت'}
                  </div>
                </div>
              </div>
              <div style="display:flex; align-items:center; gap:8px;">
                <strong class="num ${r.kind === 'income' ? 'tx-amount income' : 'tx-amount expense'}">${formatMoney(r.amount)}</strong>
                <span class="status-chip ${isPaid ? 'chip-paid' : 'chip-due'}">${isPaid ? 'تم الشهر ده ✓' : 'مستحق'}</span>
              </div>
            </div>
            <div style="display:flex; justify-content:flex-end; gap:8px;">
              ${
                !isPaid
                  ? `<button class="btn-primary" data-pay-recurring="${r.id}" type="button" style="padding:6px 12px; font-size:0.8rem;">${r.kind === 'income' ? 'تسجيل استلام الدخل' : 'سداد وتسجيل الآن'}</button>`
                  : `<button class="btn-soft" data-unpay-recurring="${r.id}" type="button" style="font-size:0.78rem;">إلغاء علامة الشهر</button>`
              }
              <button class="btn-danger-soft" data-delete-recurring="${r.id}" type="button" style="font-size:0.78rem;">حذف</button>
            </div>
          </div>`;
        })
        .join('');
    }
  }

  function renderDebtsAndGameyat() {
    let totalForMe = 0;
    let totalOnMe = 0;
    for (const d of state.data.debts) {
      const rem = Math.max(0, Number(d.totalAmount || 0) - Number(d.paidAmount || 0));
      if (d.direction === 'owed_to_me') totalForMe += rem;
      else totalOnMe += rem;
    }

    document.getElementById('debts-summary-row').innerHTML = `
      <div class="item-box" style="background:var(--income-soft); border-color:transparent;">
        <span style="font-size:0.8rem; color:var(--income); font-weight:700;">فلوس ليا بره (عند الناس)</span>
        <strong class="num" style="font-size:1.2rem; color:var(--income);">${formatMoney(totalForMe)}</strong>
      </div>
      <div class="item-box" style="background:var(--expense-soft); border-color:transparent;">
        <span style="font-size:0.8rem; color:var(--expense); font-weight:700;">فلوس عليا (التزامات للغير)</span>
        <strong class="num" style="font-size:1.2rem; color:var(--expense);">${formatMoney(totalOnMe)}</strong>
      </div>
    `;

    const debtsEl = document.getElementById('debts-list-container');
    if (state.data.debts.length === 0) {
      debtsEl.innerHTML = `<div class="empty-state">لا توجد ديون أو سلف مسجلة حالياً.</div>`;
    } else {
      debtsEl.innerHTML = state.data.debts
        .map((d) => {
          const total = Number(d.totalAmount || 0);
          const paid = Number(d.paidAmount || 0);
          const rem = Math.max(0, total - paid);
          const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 100;
          const isForMe = d.direction === 'owed_to_me';
          return `
          <div class="item-box">
            <div class="item-row">
              <div>
                <strong>${escapeHtml(d.person)}</strong>
                <span class="status-chip ${isForMe ? 'chip-paid' : 'chip-due'}" style="margin-right:6px;">
                  ${isForMe ? 'ليا عنده' : 'عليا ليه'}
                </span>
                <div style="font-size:0.78rem; color:var(--text-muted); margin-top:2px;">
                  ${d.note ? escapeHtml(d.note) + ' • ' : ''}الإجمالي: <span class="num">${formatMoney(total)}</span> • المسدد: <span class="num">${formatMoney(paid)}</span>
                  ${d.dueDate ? ` • ميعاد: <span class="num">${escapeHtml(d.dueDate)}</span>` : ''}
                </div>
              </div>
              <div style="text-align:left;">
                <div style="font-size:0.75rem; color:var(--text-muted);">المتبقي</div>
                <strong class="num" style="font-size:1.05rem;">${formatMoney(rem)}</strong>
              </div>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
            <div style="display:flex; justify-content:flex-end; gap:8px;">
              ${
                rem > 0
                  ? `<button class="btn-primary" data-settle-debt="${d.id}" type="button" style="padding:6px 12px; font-size:0.8rem;">${isForMe ? 'تسجيل تحصيل مبلغ' : 'تسجيل سداد مبلغ'}</button>`
                  : `<span class="status-chip chip-paid">تم السداد بالكامل ✓</span>`
              }
              <button class="btn-danger-soft" data-delete-debt="${d.id}" type="button" style="font-size:0.78rem;">حذف</button>
            </div>
          </div>`;
        })
        .join('');
    }

    // Gam'eyat
    const gamEl = document.getElementById('gameyat-list-container');
    if (state.data.gameyat.length === 0) {
      gamEl.innerHTML = `<div class="empty-state">لم تسجل أي جمعية بعد. أضف جمعياتك الشهرية لمتابعة الأقساط المدفوعة وميعاد قبضك.</div>`;
    } else {
      gamEl.innerHTML = state.data.gameyat
        .map((g) => {
          const totalPayout = Number(g.monthlyAmount || 0) * Number(g.totalMonths || 1);
          const pct = Math.min(100, Math.round(((g.paidCount || 0) / (g.totalMonths || 1)) * 100));
          return `
          <div class="item-box">
            <div class="item-row">
              <div>
                <strong style="font-size:0.98rem;">🤝 ${escapeHtml(g.name)}</strong>
                <div style="font-size:0.8rem; color:var(--text-muted); margin-top:2px;">
                  القسط الشهري: <strong class="num">${formatMoney(g.monthlyAmount)}</strong> • المدة: ${g.totalMonths} شهور • دور قبضك: الشهر الـ ${g.myTurnMonth}
                </div>
              </div>
              <div style="text-align:left;">
                <span style="font-size:0.75rem; color:var(--text-muted); display:block;">إجمالي القبض</span>
                <strong class="num" style="color:var(--income); font-size:1.05rem;">${formatMoney(totalPayout)}</strong>
              </div>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
            <div class="item-row" style="font-size:0.82rem;">
              <span>دفعت <strong>${g.paidCount}</strong> من <strong>${g.totalMonths}</strong> أقساط • ${g.payoutReceived ? '<strong style="color:var(--income);">قبضت الجمعية ✓</strong>' : 'لسه ما قبضتش'}</span>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${
                  g.paidCount < g.totalMonths
                    ? `<button class="btn-primary" data-pay-gameya="${g.id}" type="button" style="padding:6px 11px; font-size:0.78rem;">دفع قسط الشهر</button>`
                    : ''
                }
                ${
                  !g.payoutReceived
                    ? `<button class="btn-soft" data-receive-gameya="${g.id}" type="button" style="font-size:0.78rem;">استلام القبض</button>`
                    : ''
                }
                <button class="btn-danger-soft" data-delete-gameya="${g.id}" type="button" style="font-size:0.78rem;">حذف</button>
              </div>
            </div>
          </div>`;
        })
        .join('');
    }
  }

  function renderReports() {
    const stats = getMonthStats(state.activeMonth);
    const donutContainer = document.getElementById('report-donut-container');

    const entries = Object.entries(stats.byCat)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1]);

    if (entries.length === 0) {
      donutContainer.innerHTML = `<div class="empty-state" style="width:100%;">سجل مصاريف في ${formatMonthArabic(state.activeMonth)} عشان يظهرلك الرسم البياني لتوزيع المصاريف.</div>`;
    } else {
      const r = 62;
      const c = 2 * Math.PI * r;
      let offset = 0;
      const circles = entries
        .map(([catId, val]) => {
          const meta = getCategoryMeta('expense', catId);
          const frac = val / stats.expense;
          const dash = frac * c;
          const seg = `<circle cx="80" cy="80" r="${r}" fill="transparent" stroke="${meta.color}" stroke-width="22" stroke-dasharray="${dash.toFixed(2)} ${(c - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 80 80)" />`;
          offset += dash;
          return seg;
        })
        .join('');

      const legend = entries
        .map(([catId, val]) => {
          const meta = getCategoryMeta('expense', catId);
          const pct = Math.round((val / stats.expense) * 100);
          return `
          <div class="legend-row">
            <div style="display:flex; align-items:center; gap:7px;">
              <span class="legend-dot" style="background:${meta.color};"></span>
              <span>${meta.icon} ${escapeHtml(meta.name)}</span>
            </div>
            <span class="num" style="font-weight:700;">${formatMoney(val)} (${pct}%)</span>
          </div>`;
        })
        .join('');

      donutContainer.innerHTML = `
        <svg width="160" height="160" viewBox="0 0 160 160" style="flex-shrink:0;" aria-label="رسم دائري لتوزيع المصاريف">
          <circle cx="80" cy="80" r="${r}" fill="transparent" stroke="var(--bg-subtle)" stroke-width="22" />
          ${circles}
          <text x="80" y="76" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">الإجمالي</text>
          <text x="80" y="95" text-anchor="middle" fill="var(--text-primary)" font-size="13" font-weight="800">${state.data.hideAmounts ? '••••' : Math.round(stats.expense).toLocaleString('en-US')}</text>
        </svg>
        <div class="legend-list">${legend}</div>
      `;
    }

    // 6-Month Bar Comparison
    const months = [];
    for (let i = -5; i <= 0; i++) {
      const mKey = shiftMonth(state.activeMonth, i);
      const st = getMonthStats(mKey);
      const [, mNum] = mKey.split('-').map(Number);
      months.push({ key: mKey, label: ARABIC_MONTHS[mNum - 1], income: st.income, expense: st.expense });
    }
    const maxVal = Math.max(100, ...months.flatMap((m) => [m.income, m.expense]));

    document.getElementById('report-bars-container').innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(6, 1fr); gap:8px; align-items:end; height:170px; padding-top:16px; border-bottom:1px solid var(--border-subtle);">
        ${months
          .map((m) => {
            const incH = Math.round((m.income / maxVal) * 130);
            const expH = Math.round((m.expense / maxVal) * 130);
            return `
            <div style="display:flex; flex-direction:column; align-items:center; gap:6px; height:100%; justify-content:flex-end;">
              <div style="display:flex; align-items:flex-end; gap:4px; height:135px;">
                <div title="الدخل: ${formatMoney(m.income)}" style="width:12px; height:${Math.max(4, incH)}px; background:var(--income); border-radius:4px 4px 0 0;"></div>
                <div title="المصاريف: ${formatMoney(m.expense)}" style="width:12px; height:${Math.max(4, expH)}px; background:var(--expense); border-radius:4px 4px 0 0;"></div>
              </div>
              <span style="font-size:0.75rem; color:var(--text-secondary); font-weight:700;">${m.label}</span>
            </div>`;
          })
          .join('')}
      </div>
      <div style="display:flex; gap:16px; justify-content:center; margin-top:10px; font-size:0.8rem;">
        <span style="display:flex; align-items:center; gap:5px;"><span class="legend-dot" style="background:var(--income);"></span> الدخل</span>
        <span style="display:flex; align-items:center; gap:5px;"><span class="legend-dot" style="background:var(--expense);"></span> المصاريف</span>
      </div>
    `;

    // KPIs
    const daysInMonth = new Date(
      Number(state.activeMonth.slice(0, 4)),
      Number(state.activeMonth.slice(5, 7)),
      0
    ).getDate();
    const dailyAvg = stats.expense / daysInMonth;
    const savingsRate = stats.income > 0 ? Math.round(((stats.income - stats.expense) / stats.income) * 100) : 0;
    const topCat = entries.length > 0 ? getCategoryMeta('expense', entries[0][0]).name : 'لا يوجد';

    const balances = computeWalletBalances();
    const totalLiquid = Object.values(balances).reduce((a, b) => a + b, 0);
    let netDebts = 0;
    for (const d of state.data.debts) {
      const rem = Math.max(0, Number(d.totalAmount || 0) - Number(d.paidAmount || 0));
      netDebts += d.direction === 'owed_to_me' ? rem : -rem;
    }

    document.getElementById('report-kpis-container').innerHTML = `
      <div class="item-box">
        <span style="font-size:0.78rem; color:var(--text-muted);">متوسط الصرف اليومي</span>
        <strong class="num" style="font-size:1.15rem;">${formatMoney(Math.round(dailyAvg))} / يوم</strong>
      </div>
      <div class="item-box">
        <span style="font-size:0.78rem; color:var(--text-muted);">نسبة التوفير من الدخل</span>
        <strong class="num" style="font-size:1.15rem; color:${savingsRate >= 0 ? 'var(--income)' : 'var(--expense)'};">${savingsRate}%</strong>
      </div>
      <div class="item-box">
        <span style="font-size:0.78rem; color:var(--text-muted);">أكبر بند سحب فلوس</span>
        <strong style="font-size:1.05rem;">${escapeHtml(topCat)}</strong>
      </div>
      <div class="item-box">
        <span style="font-size:0.78rem; color:var(--text-muted);">صافي ثروتك (شامل الديون)</span>
        <strong class="num" style="font-size:1.15rem;">${formatMoney(totalLiquid + netDebts)}</strong>
      </div>
    `;
  }

  // ==================== MODALS & FORMS ====================

  function openTransactionModal(initialType = 'expense', existingTx = null, presetFromWallet = null) {
    let currentType = existingTx ? existingTx.type : initialType;
    let selectedCat = existingTx
      ? existingTx.category
      : currentType === 'income'
      ? 'salary'
      : 'groceries';

    const defaultDate = existingTx
      ? existingTx.date
      : state.activeMonth === getCurrentMonthKey()
      ? getTodayISO()
      : `${state.activeMonth}-01`;

    function renderForm(container) {
      const cats = currentType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
      if (currentType !== 'transfer' && !cats.some((c) => c.id === selectedCat)) {
        selectedCat = cats[0].id;
      }

      const walletOptions = state.data.wallets
        .map(
          (w) =>
            `<option value="${w.id}" ${(existingTx?.walletId || presetFromWallet) === w.id ? 'selected' : ''}>${escapeHtml(w.icon)} ${escapeHtml(w.name)}</option>`
        )
        .join('');

      const secondWalletId =
        existingTx?.toWalletId ||
        state.data.wallets.find((w) => w.id !== (existingTx?.walletId || presetFromWallet || state.data.wallets[0]?.id))?.id ||
        state.data.wallets[0]?.id;

      const toWalletOptions = state.data.wallets
        .map(
          (w) =>
            `<option value="${w.id}" ${secondWalletId === w.id ? 'selected' : ''}>${escapeHtml(w.icon)} ${escapeHtml(w.name)}</option>`
        )
        .join('');

      container.innerHTML = `
        <form id="tx-form" class="form-grid">
          <div class="pill-tabs" style="justify-content:center;">
            <button type="button" class="pill-tab ${currentType === 'expense' ? 'active' : ''}" data-switch-type="expense">مصروف</button>
            <button type="button" class="pill-tab ${currentType === 'income' ? 'active' : ''}" data-switch-type="income">دخل</button>
            <button type="button" class="pill-tab ${currentType === 'transfer' ? 'active' : ''}" data-switch-type="transfer">تحويل بين المحافظ</button>
          </div>

          <div class="form-row-2">
            <div>
              <label class="form-label" for="tx-amount">المبلغ (${state.data.currency})</label>
              <input id="tx-amount" class="form-input num" type="number" step="any" min="0.01" required placeholder="0" value="${existingTx ? existingTx.amount : ''}" />
            </div>
            <div>
              <label class="form-label" for="tx-date">التاريخ</label>
              <input id="tx-date" class="form-input num" type="date" required value="${defaultDate}" />
            </div>
          </div>

          ${
            currentType === 'transfer'
              ? `
            <div class="form-row-2">
              <div>
                <label class="form-label" for="tx-wallet">من محفظة</label>
                <select id="tx-wallet" class="form-select">${walletOptions}</select>
              </div>
              <div>
                <label class="form-label" for="tx-to-wallet">إلى محفظة</label>
                <select id="tx-to-wallet" class="form-select">${toWalletOptions}</select>
              </div>
            </div>
            <div>
              <label class="form-label" for="tx-fee">عمولة / رسوم التحويل (اختياري)</label>
              <input id="tx-fee" class="form-input num" type="number" step="any" min="0" value="${existingTx?.fee || 0}" />
            </div>`
              : `
            <div>
              <label class="form-label" for="tx-wallet">${currentType === 'income' ? 'إيداع في محفظة' : 'خصم من محفظة'}</label>
              <select id="tx-wallet" class="form-select">${walletOptions}</select>
            </div>
            <div>
              <span class="form-label">البند / التصنيف</span>
              <div class="cat-chips">
                ${cats
                  .map(
                    (c) => `
                  <button type="button" class="cat-chip ${selectedCat === c.id ? 'selected' : ''}" data-pick-cat="${c.id}">
                    <span style="font-size:1.15rem;">${c.icon}</span>
                    <span>${escapeHtml(c.name)}</span>
                  </button>`
                  )
                  .join('')}
              </div>
            </div>`
          }

          <div>
            <label class="form-label" for="tx-note">ملاحظة أو تفاصيل (اختياري)</label>
            <input id="tx-note" class="form-input" type="text" placeholder="مثلاً: غدا، كارت شحن، بنزين..." value="${escapeHtml(existingTx?.note || '')}" />
          </div>

          <div style="display:flex; gap:8px; margin-top:6px;">
            <button type="submit" class="btn-primary" style="flex:1; padding:12px;">${existingTx ? 'حفظ التعديلات' : 'حفظ المعاملة'}</button>
            ${
              existingTx
                ? `<button type="button" id="btn-del-tx" class="btn-danger-soft" style="padding:12px 16px;">حذف</button>`
                : ''
            }
          </div>
        </form>
      `;

      container.querySelectorAll('[data-switch-type]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentType = btn.getAttribute('data-switch-type');
          renderForm(container);
        });
      });

      container.querySelectorAll('[data-pick-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedCat = btn.getAttribute('data-pick-cat');
          container.querySelectorAll('[data-pick-cat]').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
        });
      });

      const delBtn = container.querySelector('#btn-del-tx');
      if (delBtn && existingTx) {
        delBtn.addEventListener('click', () => {
          state.data.transactions = state.data.transactions.filter((t) => t.id !== existingTx.id);
          saveState();
          closeModal();
          renderAll();
          showToast('تم حذف المعاملة وتحديث الرصيد');
        });
      }

      container.querySelector('#tx-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const amount = Number(container.querySelector('#tx-amount').value);
        const date = container.querySelector('#tx-date').value;
        const walletId = container.querySelector('#tx-wallet').value;
        const note = container.querySelector('#tx-note').value.trim();

        if (!amount || amount <= 0) return;

        const payload = {
          id: existingTx ? existingTx.id : uid('tx'),
          type: currentType,
          amount,
          date,
          walletId,
          note
        };

        if (currentType === 'transfer') {
          const toWalletId = container.querySelector('#tx-to-wallet').value;
          if (toWalletId === walletId) {
            showToast('اختر محفظتين مختلفتين للتحويل');
            return;
          }
          payload.toWalletId = toWalletId;
          payload.fee = Number(container.querySelector('#tx-fee').value || 0);
          payload.category = 'transfer';
        } else {
          payload.category = selectedCat;
        }

        if (existingTx) {
          const idx = state.data.transactions.findIndex((t) => t.id === existingTx.id);
          if (idx !== -1) state.data.transactions[idx] = payload;
        } else {
          state.data.transactions.unshift(payload);
        }

        state.activeMonth = date.slice(0, 7);
        saveState();
        closeModal();
        renderAll();
        showToast(existingTx ? 'تم تعديل المعاملة بنجاح' : 'تم تسجيل المعاملة بنجاح ✓');
      });
    }

    openModal(existingTx ? 'تعديل معاملة' : 'تسجيل معاملة جديدة', '', renderForm);
  }

  function openAddWalletModal() {
    const icons = ['💵', '🏦', '📱', '💳', '🔒', '🪙'];
    openModal(
      'إضافة محفظة جديدة',
      `
      <form id="wallet-form" class="form-grid">
        <div>
          <label class="form-label" for="w-name">اسم المحفظة</label>
          <input id="w-name" class="form-input" type="text" required placeholder="مثلاً: إنستاباي بنك مصر، محفظة البيت..." />
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label" for="w-type">نوع المحفظة</label>
            <input id="w-type" class="form-input" type="text" placeholder="بنك / كاش / إلكترونية" value="محفظة" />
          </div>
          <div>
            <label class="form-label" for="w-icon">الأيقونة</label>
            <select id="w-icon" class="form-select">
              ${icons.map((ic) => `<option value="${ic}">${ic}</option>`).join('')}
            </select>
          </div>
        </div>
        <div>
          <label class="form-label" for="w-init">الرصيد الموجود فيها حالياً (${state.data.currency})</label>
          <input id="w-init" class="form-input num" type="number" step="any" required value="0" />
        </div>
        <button type="submit" class="btn-primary" style="padding:12px;">إضافة المحفظة</button>
      </form>
      `,
      (body) => {
        body.querySelector('#wallet-form').addEventListener('submit', (e) => {
          e.preventDefault();
          state.data.wallets.push({
            id: uid('w'),
            name: body.querySelector('#w-name').value.trim(),
            type: body.querySelector('#w-type').value.trim(),
            icon: body.querySelector('#w-icon').value,
            initialBalance: Number(body.querySelector('#w-init').value || 0)
          });
          saveState();
          closeModal();
          renderAll();
          showToast('تمت إضافة المحفظة ✓');
        });
      }
    );
  }

  function openAdjustWalletModal(walletId) {
    const wallet = getWalletById(walletId);
    if (!wallet) return;
    const balances = computeWalletBalances();
    const currentBal = balances[walletId] || 0;

    openModal(
      `تعديل رصيد: ${wallet.name}`,
      `
      <form id="adj-wallet-form" class="form-grid">
        <div>
          <label class="form-label" for="adj-name">اسم المحفظة</label>
          <input id="adj-name" class="form-input" type="text" required value="${escapeHtml(wallet.name)}" />
        </div>
        <div>
          <label class="form-label" for="adj-actual">الرصيد الفعلي الموجود معاك دلوقتي (${state.data.currency})</label>
          <input id="adj-actual" class="form-input num" type="number" step="any" required value="${currentBal}" />
          <small style="color:var(--text-muted); font-size:0.78rem;">سيتم ضبط الرصيد الافتتاحي تلقائياً ليطابق المبلغ الفعلي اللي في جيبك أو حسابك.</small>
        </div>
        <button type="submit" class="btn-primary" style="padding:12px;">حفظ الرصيد الجديد</button>
      </form>
      `,
      (body) => {
        body.querySelector('#adj-wallet-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const newActual = Number(body.querySelector('#adj-actual').value || 0);
          const diff = newActual - currentBal;
          wallet.name = body.querySelector('#adj-name').value.trim() || wallet.name;
          wallet.initialBalance = Number(wallet.initialBalance || 0) + diff;
          saveState();
          closeModal();
          renderAll();
          showToast('تم تحديث رصيد المحفظة ✓');
        });
      }
    );
  }

  function openEditBudgetsModal() {
    const curTotal = state.data.budgets.totalLimit || '';
    const catBudgets = state.data.budgets.categories || {};

    openModal(
      'تحديد الميزانية الشهرية',
      `
      <form id="budgets-form" class="form-grid">
        <div>
          <label class="form-label" for="b-total">إجمالي سقف المصاريف الشهري (${state.data.currency})</label>
          <input id="b-total" class="form-input num" type="number" min="0" step="any" placeholder="مثلاً: 15000 (اتركه 0 لإلغائه)" value="${curTotal}" />
        </div>
        <div style="border-top:1px solid var(--border-subtle); padding-top:10px;">
          <span class="form-label" style="margin-bottom:8px;">ميزانية البنود الفرعية (اختياري — اترك البند فارغاً لو مش عايز له حد)</span>
          <div class="form-grid">
            ${EXPENSE_CATEGORIES.filter((c) => !['gameya_out', 'debt_out'].includes(c.id))
              .map(
                (c) => `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
                <label for="b-cat-${c.id}" style="font-size:0.86rem; font-weight:600;">${c.icon} ${escapeHtml(c.name)}</label>
                <input id="b-cat-${c.id}" data-budget-cat="${c.id}" class="form-input num" style="width:130px; padding:7px 10px;" type="number" min="0" step="any" placeholder="بدون حد" value="${catBudgets[c.id] || ''}" />
              </div>`
              )
              .join('')}
          </div>
        </div>
        <button type="submit" class="btn-primary" style="padding:12px;">حفظ الميزانية</button>
      </form>
      `,
      (body) => {
        body.querySelector('#budgets-form').addEventListener('submit', (e) => {
          e.preventDefault();
          state.data.budgets.totalLimit = Number(body.querySelector('#b-total').value || 0);
          const nextCats = {};
          body.querySelectorAll('[data-budget-cat]').forEach((inp) => {
            const v = Number(inp.value || 0);
            if (v > 0) nextCats[inp.getAttribute('data-budget-cat')] = v;
          });
          state.data.budgets.categories = nextCats;
          saveState();
          closeModal();
          renderAll();
          showToast('تم حفظ الميزانية وتفعيل التنبيهات ✓');
        });
      }
    );
  }

  function openAddRecurringModal() {
    const walletOpts = state.data.wallets
      .map((w) => `<option value="${w.id}">${escapeHtml(w.icon)} ${escapeHtml(w.name)}</option>`)
      .join('');

    openModal(
      'إضافة مصروف أو دخل ثابت شهرياً',
      `
      <form id="rec-form" class="form-grid">
        <div class="form-row-2">
          <div>
            <label class="form-label" for="r-kind">النوع</label>
            <select id="r-kind" class="form-select">
              <option value="expense">مصروف ثابت (إيجار/فاتورة/اشتراك)</option>
              <option value="income">دخل ثابت (مرتب/إيجار محصل)</option>
            </select>
          </div>
          <div>
            <label class="form-label" for="r-day">يوم الاستحقاق في الشهر</label>
            <input id="r-day" class="form-input num" type="number" min="1" max="31" value="1" required />
          </div>
        </div>
        <div>
          <label class="form-label" for="r-title">اسم البند الثابت</label>
          <input id="r-title" class="form-input" type="text" required placeholder="مثلاً: إيجار الشقة، اشتراك الجيم، باقة النت..." />
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label" for="r-amount">المبلغ الشهري (${state.data.currency})</label>
            <input id="r-amount" class="form-input num" type="number" min="1" step="any" required placeholder="0" />
          </div>
          <div>
            <label class="form-label" for="r-wallet">المحفظة الافتراضية</label>
            <select id="r-wallet" class="form-select">${walletOpts}</select>
          </div>
        </div>
        <div>
          <label class="form-label" for="r-cat">التصنيف</label>
          <select id="r-cat" class="form-select">
            ${EXPENSE_CATEGORIES.map((c) => `<option value="${c.id}">${c.icon} ${escapeHtml(c.name)}</option>`).join('')}
          </select>
        </div>
        <button type="submit" class="btn-primary" style="padding:12px;">حفظ البند الثابت</button>
      </form>
      `,
      (body) => {
        const kindSel = body.querySelector('#r-kind');
        const catSel = body.querySelector('#r-cat');
        kindSel.addEventListener('change', () => {
          const list = kindSel.value === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
          catSel.innerHTML = list.map((c) => `<option value="${c.id}">${c.icon} ${escapeHtml(c.name)}</option>`).join('');
        });

        body.querySelector('#rec-form').addEventListener('submit', (e) => {
          e.preventDefault();
          state.data.recurring.push({
            id: uid('rec'),
            title: body.querySelector('#r-title').value.trim(),
            kind: kindSel.value,
            amount: Number(body.querySelector('#r-amount').value),
            dayOfMonth: Number(body.querySelector('#r-day').value || 1),
            walletId: body.querySelector('#r-wallet').value,
            category: catSel.value,
            paidMonths: []
          });
          saveState();
          closeModal();
          renderAll();
          showToast('تمت إضافة البند الشهري الثابت ✓');
        });
      }
    );
  }

  function openAddDebtModal() {
    const walletOpts = `<option value="">بدون خصم/إيداع في المحافظ حالياً</option>` + state.data.wallets
      .map((w) => `<option value="${w.id}">${escapeHtml(w.icon)} ${escapeHtml(w.name)}</option>`)
      .join('');

    openModal(
      'تسجيل دين أو سلفة',
      `
      <form id="debt-form" class="form-grid">
        <div>
          <label class="form-label" for="d-dir">نوع المعاملة</label>
          <select id="d-dir" class="form-select">
            <option value="owed_to_me">فلوس ليا بره (أنا سلفت شخص)</option>
            <option value="owed_by_me">فلوس عليا (أنا استلفت أو عليا قسط)</option>
          </select>
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label" for="d-person">اسم الشخص أو الجهة</label>
            <input id="d-person" class="form-input" type="text" required placeholder="مثلاً: محمد علي" />
          </div>
          <div>
            <label class="form-label" for="d-amount">إجمالي المبلغ (${state.data.currency})</label>
            <input id="d-amount" class="form-input num" type="number" min="1" step="any" required placeholder="0" />
          </div>
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label" for="d-due">ميعاد السداد المتوقع (اختياري)</label>
            <input id="d-due" class="form-input num" type="date" />
          </div>
          <div>
            <label class="form-label" for="d-wallet">تأثير فوري على محفظة؟</label>
            <select id="d-wallet" class="form-select">${walletOpts}</select>
          </div>
        </div>
        <div>
          <label class="form-label" for="d-note">ملاحظة</label>
          <input id="d-note" class="form-input" type="text" placeholder="تفاصيل السلفة أو الاتفاق..." />
        </div>
        <button type="submit" class="btn-primary" style="padding:12px;">حفظ السجل</button>
      </form>
      `,
      (body) => {
        body.querySelector('#debt-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const direction = body.querySelector('#d-dir').value;
          const person = body.querySelector('#d-person').value.trim();
          const totalAmount = Number(body.querySelector('#d-amount').value);
          const walletId = body.querySelector('#d-wallet').value;
          const note = body.querySelector('#d-note').value.trim();

          state.data.debts.unshift({
            id: uid('debt'),
            person,
            direction,
            totalAmount,
            paidAmount: 0,
            dueDate: body.querySelector('#d-due').value,
            note
          });

          if (walletId) {
            state.data.transactions.unshift({
              id: uid('tx'),
              type: direction === 'owed_to_me' ? 'expense' : 'income',
              amount: totalAmount,
              category: direction === 'owed_to_me' ? 'debt_out' : 'debt_in',
              walletId,
              date: getTodayISO(),
              note: direction === 'owed_to_me' ? `سلفة إلى ${person}` : `سلفة مستلمة من ${person}`
            });
          }

          saveState();
          closeModal();
          renderAll();
          showToast('تم حفظ سجل الدين بنجاح ✓');
        });
      }
    );
  }

  function openSettleDebtModal(debtId) {
    const debt = state.data.debts.find((d) => d.id === debtId);
    if (!debt) return;
    const rem = Math.max(0, Number(debt.totalAmount) - Number(debt.paidAmount || 0));
    const isForMe = debt.direction === 'owed_to_me';

    const walletOpts = `<option value="">بدون تأثير على المحافظ</option>` + state.data.wallets
      .map((w) => `<option value="${w.id}" ${w.id === 'w_cash' ? 'selected' : ''}>${escapeHtml(w.icon)} ${escapeHtml(w.name)}</option>`)
      .join('');

    openModal(
      `${isForMe ? 'تحصيل مبلغ من' : 'سداد مبلغ إلى'}: ${debt.person}`,
      `
      <form id="settle-form" class="form-grid">
        <div>
          <label class="form-label" for="s-amount">المبلغ المسدد الآن (المتبقي: ${formatMoney(rem)})</label>
          <input id="s-amount" class="form-input num" type="number" min="1" max="${rem}" step="any" required value="${rem}" />
        </div>
        <div>
          <label class="form-label" for="s-wallet">${isForMe ? 'إيداع المبلغ المحصل في محفظة' : 'خصم مبلغ السداد من محفظة'}</label>
          <select id="s-wallet" class="form-select">${walletOpts}</select>
        </div>
        <button type="submit" class="btn-primary" style="padding:12px;">تأكيد التسجيل</button>
      </form>
      `,
      (body) => {
        body.querySelector('#settle-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const amt = Number(body.querySelector('#s-amount').value || 0);
          const walletId = body.querySelector('#s-wallet').value;
          if (amt <= 0) return;

          debt.paidAmount = Math.min(debt.totalAmount, Number(debt.paidAmount || 0) + amt);
          if (walletId) {
            state.data.transactions.unshift({
              id: uid('tx'),
              type: isForMe ? 'income' : 'expense',
              amount: amt,
              category: isForMe ? 'debt_in' : 'debt_out',
              walletId,
              date: getTodayISO(),
              note: isForMe ? `تحصيل دين من ${debt.person}` : `سداد دين إلى ${debt.person}`
            });
          }

          saveState();
          closeModal();
          renderAll();
          showToast('تم تحديث رصيد الدين بنجاح ✓');
        });
      }
    );
  }

  function openAddGameyaModal() {
    const walletOpts = state.data.wallets
      .map((w) => `<option value="${w.id}">${escapeHtml(w.icon)} ${escapeHtml(w.name)}</option>`)
      .join('');

    openModal(
      'إضافة جمعية شهرية جديدة',
      `
      <form id="gameya-form" class="form-grid">
        <div>
          <label class="form-label" for="g-name">اسم الجمعية</label>
          <input id="g-name" class="form-input" type="text" required placeholder="مثلاً: جمعية الشغل، جمعية العيلة..." />
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label" for="g-monthly">القسط الشهري (${state.data.currency})</label>
            <input id="g-monthly" class="form-input num" type="number" min="1" step="any" required placeholder="2000" />
          </div>
          <div>
            <label class="form-label" for="g-months">عدد شهور الجمعية</label>
            <input id="g-months" class="form-input num" type="number" min="2" max="60" required value="10" />
          </div>
        </div>
        <div class="form-row-2">
          <div>
            <label class="form-label" for="g-turn">دورك الشهر الكام؟</label>
            <input id="g-turn" class="form-input num" type="number" min="1" max="60" required value="5" />
          </div>
          <div>
            <label class="form-label" for="g-paid">دفعت كام شهر لحد دلوقتي؟</label>
            <input id="g-paid" class="form-input num" type="number" min="0" max="60" required value="0" />
          </div>
        </div>
        <div>
          <label class="form-label" for="g-wallet">المحفظة الافتراضية للأقساط والقبض</label>
          <select id="g-wallet" class="form-select">${walletOpts}</select>
        </div>
        <button type="submit" class="btn-primary" style="padding:12px;">إضافة الجمعية</button>
      </form>
      `,
      (body) => {
        body.querySelector('#gameya-form').addEventListener('submit', (e) => {
          e.preventDefault();
          state.data.gameyat.push({
            id: uid('gam'),
            name: body.querySelector('#g-name').value.trim(),
            monthlyAmount: Number(body.querySelector('#g-monthly').value),
            totalMonths: Number(body.querySelector('#g-months').value),
            myTurnMonth: Number(body.querySelector('#g-turn').value),
            paidCount: Number(body.querySelector('#g-paid').value || 0),
            payoutReceived: false,
            defaultWalletId: body.querySelector('#g-wallet').value
          });
          saveState();
          closeModal();
          renderAll();
          showToast('تم تسجيل الجمعية بنجاح ✓');
        });
      }
    );
  }

  function openInstallGuideModal() {
    if (state.deferredInstallPrompt) {
      state.deferredInstallPrompt.prompt();
      state.deferredInstallPrompt.userChoice.finally(() => {
        state.deferredInstallPrompt = null;
      });
      return;
    }

    openModal(
      'تثبيت "مصاريفي" على شاشة موبايلك',
      `
      <div class="stack-list" style="font-size:0.9rem;">
        <div class="item-box">
          <strong>🍎 لو فاتح من سفاري على الآيفون دلوقتي:</strong>
          <p style="margin:4px 0 0; color:var(--text-secondary);">
            اضغط على زر <strong>المشاركة (Share ↑)</strong> أسفل الشاشة، ثم اختر <strong>"إضافة إلى الشاشة الرئيسية" (Add to Home Screen)</strong> واضغط إضافة.
          </p>
        </div>
        <div class="item-box">
          <strong>🤖 لو فاتح من أندرويد (Google Chrome):</strong>
          <p style="margin:4px 0 0; color:var(--text-secondary);">
            افتح قائمة المتصفح <strong>(⋮)</strong> أعلى الشاشة، واختر <strong>"تثبيت التطبيق" (Install App)</strong> أو <strong>"الإضافة إلى الشاشة الرئيسية"</strong>.
          </p>
        </div>
        <div class="item-box" style="background:var(--brand-soft);">
          <strong>💻 لو فاتح من الكمبيوتر وعايز تطلعه برابط لسفاري:</strong>
          <p style="margin:4px 0 10px; color:var(--text-secondary);">
            اضغط الزرار ده لتحميل حزمة التطبيق الكاملة (ZIP) وارفعها مباشرة على Tiiny.host أو GitHub Pages:
          </p>
          <a href="./masarifi-pwa.zip" download="masarifi-pwa.zip" class="btn-primary" style="text-decoration:none; width:100%;">⬇️ تحميل ملف التطبيق الجاهز (masarifi-pwa.zip)</a>
        </div>
      </div>
      `
    );
  }

  // ==================== EVENT LISTENERS ====================

  function bindEvents() {
    // Tab Switching
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        switchTab(tab);
      });
    });

    document.getElementById('btn-goto-wallets').addEventListener('click', () => switchTab('wallets'));

    // Month Navigation
    document.getElementById('btn-prev-month').addEventListener('click', () => {
      state.activeMonth = shiftMonth(state.activeMonth, -1);
      renderAll();
    });
    document.getElementById('btn-next-month').addEventListener('click', () => {
      state.activeMonth = shiftMonth(state.activeMonth, 1);
      renderAll();
    });

    // Currency, Privacy, Theme
    document.getElementById('select-currency').addEventListener('change', (e) => {
      state.data.currency = e.target.value;
      saveState();
      renderAll();
    });

    document.getElementById('btn-toggle-privacy').addEventListener('click', () => {
      state.data.hideAmounts = !state.data.hideAmounts;
      saveState();
      renderAll();
    });

    document.getElementById('btn-toggle-theme').addEventListener('click', () => {
      state.data.theme = state.data.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme();
    });

    document.getElementById('btn-install-pwa').addEventListener('click', openInstallGuideModal);

    // Clear Demo Data
    document.getElementById('btn-clear-demo').addEventListener('click', () => {
      state.data = createEmptyData();
      saveState();
      renderAll();
      showToast('تم تصفير الأمثلة! ابدأ بتسجيل أرصدة محافظك الحقيقية');
      switchTab('wallets');
    });

    // Quick Add Buttons & FAB
    document.getElementById('fab-quick-add').addEventListener('click', () => openTransactionModal('expense'));
    document.getElementById('btn-qa-expense').addEventListener('click', () => openTransactionModal('expense'));
    document.getElementById('btn-qa-income').addEventListener('click', () => openTransactionModal('income'));
    document.getElementById('btn-qa-transfer').addEventListener('click', () => openTransactionModal('transfer'));

    // Search & Filters
    document.getElementById('tx-search-input').addEventListener('input', (e) => {
      state.txSearch = e.target.value;
      renderHome();
    });

    document.getElementById('tx-type-filters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      state.txFilter = btn.getAttribute('data-filter');
      document.querySelectorAll('#tx-type-filters .pill-tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderHome();
    });

    // Section Action Buttons
    document.getElementById('btn-add-wallet').addEventListener('click', openAddWalletModal);
    document.getElementById('btn-edit-budgets').addEventListener('click', openEditBudgetsModal);
    document.getElementById('btn-add-recurring').addEventListener('click', openAddRecurringModal);
    document.getElementById('btn-add-debt').addEventListener('click', openAddDebtModal);
    document.getElementById('btn-add-gameya').addEventListener('click', openAddGameyaModal);

    // Close Modal
    document.getElementById('btn-close-modal').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModal();
    });

    // Delegated Actions in Main Content
    document.getElementById('main-content').addEventListener('click', (e) => {
      const gotoBtn = e.target.closest('[data-goto-tab]');
      if (gotoBtn) {
        switchTab(gotoBtn.getAttribute('data-goto-tab'));
        return;
      }

      const editTxBtn = e.target.closest('[data-edit-tx]');
      if (editTxBtn) {
        const tx = state.data.transactions.find((t) => t.id === editTxBtn.getAttribute('data-edit-tx'));
        if (tx) openTransactionModal(tx.type, tx);
        return;
      }

      const adjWalletBtn = e.target.closest('[data-adjust-wallet]');
      if (adjWalletBtn) {
        openAdjustWalletModal(adjWalletBtn.getAttribute('data-adjust-wallet'));
        return;
      }

      const trFromBtn = e.target.closest('[data-transfer-from]');
      if (trFromBtn) {
        openTransactionModal('transfer', null, trFromBtn.getAttribute('data-transfer-from'));
        return;
      }

      const delWalletBtn = e.target.closest('[data-delete-wallet]');
      if (delWalletBtn) {
        const wId = delWalletBtn.getAttribute('data-delete-wallet');
        if (state.data.wallets.length <= 1) return;
        state.data.wallets = state.data.wallets.filter((w) => w.id !== wId);
        saveState();
        renderAll();
        showToast('تم حذف المحفظة');
        return;
      }

      const payRecBtn = e.target.closest('[data-pay-recurring]');
      if (payRecBtn) {
        const rec = state.data.recurring.find((r) => r.id === payRecBtn.getAttribute('data-pay-recurring'));
        if (!rec) return;
        rec.paidMonths = rec.paidMonths || [];
        if (!rec.paidMonths.includes(state.activeMonth)) rec.paidMonths.push(state.activeMonth);
        const day = String(Math.min(28, Number(rec.dayOfMonth || 1))).padStart(2, '0');
        state.data.transactions.unshift({
          id: uid('tx'),
          type: rec.kind,
          amount: Number(rec.amount),
          category: rec.category,
          walletId: rec.walletId || state.data.wallets[0]?.id,
          date: `${state.activeMonth}-${day}`,
          note: rec.title,
          recurringId: rec.id
        });
        saveState();
        renderAll();
        showToast(`تم تسجيل "${rec.title}" وخصمه من المحفظة ✓`);
        return;
      }

      const unpayRecBtn = e.target.closest('[data-unpay-recurring]');
      if (unpayRecBtn) {
        const rec = state.data.recurring.find((r) => r.id === unpayRecBtn.getAttribute('data-unpay-recurring'));
        if (!rec) return;
        rec.paidMonths = (rec.paidMonths || []).filter((m) => m !== state.activeMonth);
        saveState();
        renderAll();
        showToast('تم التراجع عن علامة السداد لهذا الشهر');
        return;
      }

      const delRecBtn = e.target.closest('[data-delete-recurring]');
      if (delRecBtn) {
        const id = delRecBtn.getAttribute('data-delete-recurring');
        state.data.recurring = state.data.recurring.filter((r) => r.id !== id);
        saveState();
        renderAll();
        showToast('تم حذف البند الثابت');
        return;
      }

      const settleBtn = e.target.closest('[data-settle-debt]');
      if (settleBtn) {
        openSettleDebtModal(settleBtn.getAttribute('data-settle-debt'));
        return;
      }

      const delDebtBtn = e.target.closest('[data-delete-debt]');
      if (delDebtBtn) {
        const id = delDebtBtn.getAttribute('data-delete-debt');
        state.data.debts = state.data.debts.filter((d) => d.id !== id);
        saveState();
        renderAll();
        showToast('تم حذف سجل الدين');
        return;
      }

      const payGamBtn = e.target.closest('[data-pay-gameya]');
      if (payGamBtn) {
        const gam = state.data.gameyat.find((g) => g.id === payGamBtn.getAttribute('data-pay-gameya'));
        if (!gam || gam.paidCount >= gam.totalMonths) return;
        gam.paidCount += 1;
        const wId = gam.defaultWalletId || state.data.wallets[0]?.id;
        if (wId) {
          state.data.transactions.unshift({
            id: uid('tx'),
            type: 'expense',
            amount: Number(gam.monthlyAmount),
            category: 'gameya_out',
            walletId: wId,
            date: getTodayISO(),
            note: `قسط ${gam.name} (شهر ${gam.paidCount}/${gam.totalMonths})`
          });
        }
        saveState();
        renderAll();
        showToast(`تم تسجيل قسط "${gam.name}" ✓`);
        return;
      }

      const recGamBtn = e.target.closest('[data-receive-gameya]');
      if (recGamBtn) {
        const gam = state.data.gameyat.find((g) => g.id === recGamBtn.getAttribute('data-receive-gameya'));
        if (!gam || gam.payoutReceived) return;
        gam.payoutReceived = true;
        const totalPayout = Number(gam.monthlyAmount) * Number(gam.totalMonths);
        const wId = gam.defaultWalletId || state.data.wallets[0]?.id;
        if (wId) {
          state.data.transactions.unshift({
            id: uid('tx'),
            type: 'income',
            amount: totalPayout,
            category: 'gameya_in',
            walletId: wId,
            date: getTodayISO(),
            note: `قبض ${gam.name} بالكامل`
          });
        }
        saveState();
        renderAll();
        showToast(`مبروك! تم إضافة قبض "${gam.name}" إلى محفظتك 🎉`);
        return;
      }

      const delGamBtn = e.target.closest('[data-delete-gameya]');
      if (delGamBtn) {
        const id = delGamBtn.getAttribute('data-delete-gameya');
        state.data.gameyat = state.data.gameyat.filter((g) => g.id !== id);
        saveState();
        renderAll();
        showToast('تم حذف الجمعية');
      }
    });

    // Backup & Restore Actions
    document.getElementById('btn-export-json').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `masarifi-backup-${getTodayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('تم تحميل ملف النسخة الاحتياطية ✓');
    });

    document.getElementById('btn-export-csv').addEventListener('click', () => {
      const rows = [['التاريخ', 'النوع', 'البند', 'المبلغ', 'المحفظة', 'ملاحظات']];
      for (const tx of state.data.transactions) {
        const typeAr = tx.type === 'income' ? 'دخل' : tx.type === 'expense' ? 'مصروف' : 'تحويل';
        const cat = getCategoryMeta(tx.type, tx.category).name;
        const wallet = getWalletById(tx.walletId)?.name || '';
        rows.push([tx.date, typeAr, cat, tx.amount, wallet, (tx.note || '').replace(/"/g, '""')]);
      }
      const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `masarifi-statement-${getTodayISO()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('تم تصدير كشف الحساب بصيغة Excel CSV ✓');
    });

    document.getElementById('input-import-json').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || !Array.isArray(parsed.wallets) || !Array.isArray(parsed.transactions)) {
            showToast('ملف النسخة الاحتياطية غير صالح');
            return;
          }
          state.data = parsed;
          saveState();
          renderAll();
          showToast('تمت استعادة كل بياناتك بنجاح ✓');
        } catch (_) {
          showToast('تعذر قراءة الملف');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btn-load-demo').addEventListener('click', () => {
      state.data = createDemoData();
      state.activeMonth = getCurrentMonthKey();
      saveState();
      renderAll();
      showToast('تم تحميل البيانات التوضيحية');
    });

    document.getElementById('btn-reset-all').addEventListener('click', () => {
      openModal(
        'تأكيد مسح البيانات والبدء من الصفر',
        `
        <p style="margin:0 0 14px; font-size:0.9rem; color:var(--text-secondary);">
          سيتم مسح جميع المعاملات والبدء بمحافظ صفرية جاهزة لحساباتك الحقيقية. يُنصح بتحميل نسخة احتياطية أولاً إذا كان لديك بيانات مهمة.
        </p>
        <div style="display:flex; gap:10px;">
          <button id="confirm-reset-btn" type="button" class="btn-danger-soft" style="flex:1; padding:12px; font-weight:800;">نعم، ابدأ من الصفر</button>
          <button id="cancel-reset-btn" type="button" class="btn-soft" style="flex:1; padding:12px;">إلغاء</button>
        </div>
        `,
        (body) => {
          body.querySelector('#cancel-reset-btn').addEventListener('click', closeModal);
          body.querySelector('#confirm-reset-btn').addEventListener('click', () => {
            state.data = createEmptyData();
            saveState();
            closeModal();
            renderAll();
            showToast('تم تصفير التطبيق — جاهز لحساباتك الجديدة ✓');
          });
        }
      );
    });

    // PWA Install Prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
    });
  }

  function switchTab(tab) {
    state.activeTab = tab;
    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });
    document.querySelectorAll('.tab-view').forEach((v) => {
      v.classList.toggle('active', v.id === `view-${tab}`);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Register Service Worker for Offline PWA
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Boot
  bindEvents();
  renderAll();
})();
