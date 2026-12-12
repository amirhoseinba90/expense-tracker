(() => {
  "use strict";

  const STORAGE = { tx: "kharj:transactions", budget: "kharj:budget", theme: "kharj:theme" };
  const $ = (sel) => document.querySelector(sel);

  const els = {
    form: $("#txForm"), title: $("#title"), amount: $("#amount"), category: $("#category"), date: $("#date"),
    error: $("#formError"), list: $("#txList"), empty: $("#emptyState"),
    balance: $("#balance"), income: $("#totalIncome"), expense: $("#totalExpense"),
    search: $("#search"), filterType: $("#filterType"), filterCategory: $("#filterCategory"),
    budgetBar: $("#budgetBar"), budgetText: $("#budgetText"), editBudget: $("#editBudget"),
    canvas: $("#chart"), legend: $("#legend"), theme: $("#themeToggle"), exportBtn: $("#exportBtn"), toast: $("#toast")
  };

  const state = {
    transactions: load(STORAGE.tx, SAMPLE_TRANSACTIONS),
    budget: load(STORAGE.budget, 15000000),
    filters: { search: "", type: "all", category: "all" }
  };

  // ---------- Helpers ----------
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

  const money = (n) => `${Math.round(n).toLocaleString("fa-IR")} تومان`;
  const faDate = (iso) => new Date(iso).toLocaleDateString("fa-IR", { year: "numeric", month: "long", day: "numeric" });
  const allCategories = () => [...CATEGORIES.expense, ...CATEGORIES.income];
  const findCategory = (id) => allCategories().find((c) => c.id === id) || CATEGORIES.expense.at(-1);
  const currentType = () => els.form.querySelector('input[name="type"]:checked').value;

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  let toastTimer;
  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("is-visible"), 2200);
  }

  // ---------- Selects ----------
  function fillCategorySelect() {
    els.category.innerHTML = CATEGORIES[currentType()]
      .map((c) => `<option value="${c.id}">${c.icon} ${c.label}</option>`).join("");
  }
  function fillFilterSelect() {
    els.filterCategory.innerHTML = `<option value="all">همه دسته‌ها</option>` +
      allCategories().map((c) => `<option value="${c.id}">${c.label}</option>`).join("");
  }

  // ---------- Rendering ----------
  function filteredTransactions() {
    const { search, type, category } = state.filters;
    const q = search.trim().toLowerCase();
    return state.transactions
      .filter((tx) => (type === "all" || tx.type === type)
        && (category === "all" || tx.category === category)
        && (!q || tx.title.toLowerCase().includes(q)))
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  function renderList() {
    const items = filteredTransactions();
    els.empty.hidden = items.length > 0;
    els.list.innerHTML = items.map((tx) => {
      const cat = findCategory(tx.category);
      const sign = tx.type === "income" ? "+" : "−";
      return `
        <li class="tx" data-id="${tx.id}">
          <span class="tx__icon" style="background:${cat.color}22">${cat.icon}</span>
          <div class="tx__info">
            <p class="tx__title">${escapeHtml(tx.title)}</p>
            <p class="tx__meta">${cat.label} · ${faDate(tx.date)}</p>
          </div>
          <span class="tx__amount tx__amount--${tx.type}">${sign} ${money(tx.amount)}</span>
          <button class="tx__delete" type="button" aria-label="حذف ${escapeHtml(tx.title)}">✕</button>
        </li>`;
    }).join("");
  }

  function renderSummary() {
    const income = state.transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = state.transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    els.income.textContent = money(income);
    els.expense.textContent = money(expense);
    els.balance.textContent = money(income - expense);
  }

  function renderBudget() {
    const month = new Date().toISOString().slice(0, 7);
    const spent = state.transactions
      .filter((t) => t.type === "expense" && t.date.startsWith(month))
      .reduce((s, t) => s + t.amount, 0);
    const pct = state.budget > 0 ? (spent / state.budget) * 100 : 0;
    els.budgetBar.style.width = `${Math.min(pct, 100)}%`;
    els.budgetBar.classList.toggle("is-warning", pct >= 70 && pct < 100);
    els.budgetBar.classList.toggle("is-danger", pct >= 100);
    els.budgetText.textContent = pct >= 100
      ? `از بودجه ${money(state.budget)} عبور کرده‌اید!`
      : `${money(spent)} از ${money(state.budget)} خرج شده (${Math.round(pct).toLocaleString("fa-IR")}٪)`;
  }

  function renderChart() {
    const ctx = els.canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const size = 260;
    els.canvas.width = size * dpr;
    els.canvas.height = size * dpr;
    els.canvas.style.width = `${size}px`;
    els.canvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const totals = CATEGORIES.expense
      .map((c) => ({ ...c, total: state.transactions.filter((t) => t.type === "expense" && t.category === c.id).reduce((s, t) => s + t.amount, 0) }))
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total);
    const sum = totals.reduce((s, c) => s + c.total, 0);
    const styles = getComputedStyle(document.documentElement);
    const cx = size / 2, cy = size / 2, radius = 110, inner = 70;

    if (!sum) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.arc(cx, cy, inner, 0, Math.PI * 2, true);
      ctx.fillStyle = styles.getPropertyValue("--border");
      ctx.fill();
    } else {
      let start = -Math.PI / 2;
      totals.forEach((c) => {
        const angle = (c.total / sum) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, start, start + angle);
        ctx.arc(cx, cy, inner, start + angle, start, true);
        ctx.closePath();
        ctx.fillStyle = c.color;
        ctx.fill();
        start += angle;
      });
    }

    ctx.fillStyle = styles.getPropertyValue("--text");
    ctx.textAlign = "center";
    ctx.font = "700 16px Vazirmatn, Tahoma";
    ctx.fillText(Math.round(sum / 1000).toLocaleString("fa-IR") + " هزار", cx, cy + 2);
    ctx.font = "400 12px Vazirmatn, Tahoma";
    ctx.fillStyle = styles.getPropertyValue("--muted");
    ctx.fillText("تومان هزینه", cx, cy + 22);

    els.legend.innerHTML = totals.map((c) => `
      <li>
        <span class="legend__dot" style="background:${c.color}"></span>
        <span>${c.icon} ${c.label}</span>
        <span class="legend__value">${Math.round((c.total / sum) * 100).toLocaleString("fa-IR")}٪</span>
      </li>`).join("") || `<li class="legend__value">هنوز هزینه‌ای ثبت نشده است.</li>`;
  }

  function render() {
    renderSummary();
    renderBudget();
    renderChart();
    renderList();
  }

  // ---------- Actions ----------
  function addTransaction(event) {
    event.preventDefault();
    const title = els.title.value.trim();
    const amount = Number(els.amount.value);
    const date = els.date.value;

    if (!title) return showError("عنوان را وارد کنید.");
    if (!Number.isFinite(amount) || amount <= 0) return showError("مبلغ باید بیشتر از صفر باشد.");
    if (!date) return showError("تاریخ را انتخاب کنید.");

    state.transactions.push({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title, amount, date, type: currentType(), category: els.category.value
    });
    save(STORAGE.tx, state.transactions);
    showError("");
    els.title.value = "";
    els.amount.value = "";
    els.title.focus();
    render();
    toast("تراکنش با موفقیت ثبت شد");
  }

  function showError(message) { els.error.textContent = message; }

  function deleteTransaction(event) {
    const btn = event.target.closest(".tx__delete");
    if (!btn) return;
    const id = btn.closest(".tx").dataset.id;
    state.transactions = state.transactions.filter((t) => t.id !== id);
    save(STORAGE.tx, state.transactions);
    render();
    toast("تراکنش حذف شد");
  }

  function editBudget() {
    const value = prompt("بودجه ماهانه (تومان):", state.budget);
    if (value === null) return;
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0) return toast("عدد معتبر وارد کنید");
    state.budget = num;
    save(STORAGE.budget, num);
    renderBudget();
    toast("بودجه به‌روز شد");
  }

  function exportCsv() {
    const header = ["title", "amount", "type", "category", "date"];
    const rows = state.transactions.map((t) => header.map((k) => `"${String(t[k]).replace(/"/g, '""')}"`).join(","));
    const blob = new Blob(["\uFEFF" + [header.join(","), ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `kharjnameh-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    els.theme.textContent = theme === "dark" ? "☀️" : "🌙";
    save(STORAGE.theme, theme);
    renderChart();
  }

  // ---------- Init ----------
  function init() {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(load(STORAGE.theme, prefersDark ? "dark" : "light"));
    els.date.value = new Date().toISOString().slice(0, 10);
    fillCategorySelect();
    fillFilterSelect();

    els.form.addEventListener("submit", addTransaction);
    els.form.querySelectorAll('input[name="type"]').forEach((r) => r.addEventListener("change", fillCategorySelect));
    els.list.addEventListener("click", deleteTransaction);
    els.search.addEventListener("input", (e) => { state.filters.search = e.target.value; renderList(); });
    els.filterType.addEventListener("change", (e) => { state.filters.type = e.target.value; renderList(); });
    els.filterCategory.addEventListener("change", (e) => { state.filters.category = e.target.value; renderList(); });
    els.editBudget.addEventListener("click", editBudget);
    els.exportBtn.addEventListener("click", exportCsv);
    els.theme.addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));

    render();
    if (document.fonts) document.fonts.ready.then(renderChart);
  }

  init();
})();
