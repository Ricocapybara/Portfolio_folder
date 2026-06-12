
// ─── CATEGORIES ───
const CATEGORIES = [
  { key: 'Food',          icon: '🍚', label: 'Food & Drinks' },
  { key: 'Transport',     icon: '🚌', label: 'Transport' },
  { key: 'School',        icon: '📚', label: 'School Supplies' },
  { key: 'Shopping',      icon: '🛍️', label: 'Shopping & Things' },
  { key: 'Health',        icon: '💊', label: 'Health & Medicine' },
  { key: 'Entertainment', icon: '🎭', label: 'Entertainment' },
  { key: 'Load',          icon: '📱', label: 'Load & Internet' },
  { key: 'Other',         icon: '📦', label: 'Other' },
];
const CAT_MAP = {};
CATEGORIES.forEach(c => { CAT_MAP[c.key] = c; });

// ─── STORAGE ───
function getData(key)      { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } }
function setData(key, val) { localStorage.setItem(key, JSON.stringify(val)); }
const getAllowances  = () => getData('pt_allowances');
const getExpenses    = () => getData('pt_expenses');
const saveAllowances = d  => setData('pt_allowances', d);
const saveExpenses   = d  => setData('pt_expenses',   d);

// ─── NAVIGATION ───
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active-nav'));
  const navEl = document.getElementById('nav-' + id);
  if (navEl) navEl.classList.add('active-nav');
  window.scrollTo(0, 0);
  if (id === 'allowance') renderAllowance();
  if (id === 'expenses')  renderExpenses();
  if (id === 'records')   renderRecords('all');
}

// ─── TOAST ───
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('show');
  void t.offsetWidth; // reflow to retrigger animation
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ─── HELPERS ───
function fmt(n) { return '₱' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function fmtDate(d) {
  if (!d) return '';
  const dt = new Date(d + 'T00:00:00');
  return dt.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
}
function esc(s) {
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── ALLOWANCE ───
function addAllowance() {
  const amount = parseFloat(document.getElementById('al-amount').value);
  const date   = document.getElementById('al-date').value;
  const period = parseInt(document.getElementById('al-period').value);
  const source = document.getElementById('al-source').value.trim() || 'Allowance';

  if (!amount || amount <= 0) { showToast('⚠ Please enter a valid amount.'); return; }
  if (!date)                  { showToast('⚠ Please choose a date.');        return; }

  const list = getAllowances();
  list.unshift({ id: Date.now(), amount, date, period, source });
  saveAllowances(list);

  document.getElementById('al-amount').value = '';
  document.getElementById('al-source').value = '';
  showToast('₱ Allowance recorded!');
  renderAllowance();
}

function deleteAllowance(id) {
  saveAllowances(getAllowances().filter(a => a.id !== id));
  renderAllowance();
  showToast('Entry removed.');
}

function renderAllowance() {
  const allowances = getAllowances();
  const expenses   = getExpenses();
  const totalOut   = expenses.reduce((s, e) => s + e.amount, 0);
  const latest     = allowances[0];

  if (latest) {
    const daily      = latest.amount / latest.period;
    const start      = new Date(latest.date + 'T00:00:00');
    const today      = new Date();
    const passed     = Math.max(0, Math.floor((today - start) / 86400000));
    const daysLeft   = Math.max(0, latest.period - passed);
    const estLeft    = Math.max(0, latest.amount - totalOut);

    document.getElementById('total-allowance').textContent = fmt(latest.amount);
    document.getElementById('daily-budget').textContent    = fmt(daily);
    document.getElementById('period-label').textContent    = `per day (${latest.period}-day period)`;
    document.getElementById('days-remaining').textContent  = daysLeft;
    document.getElementById('days-sub').textContent        = `of ${latest.period} days in this period`;
    document.getElementById('balance-remaining').textContent = fmt(estLeft);
    document.getElementById('balance-remaining').style.color = estLeft <= 0 ? 'var(--red)' : 'var(--gold)';
  }

  const el = document.getElementById('allowance-list');
  if (!allowances.length) {
    el.innerHTML = `<div class="empty-state"><span class="empty-icon">💵</span><p>No allowance entries yet.<br>Record your first one above.</p></div>`;
    return;
  }
  el.innerHTML = allowances.map(a => `
    <div class="entry-item">
      <div class="entry-left">
        <div class="entry-icon">💰</div>
        <div class="entry-info">
          <div class="entry-title">${esc(a.source)}</div>
          <div class="entry-meta">${fmtDate(a.date)} &nbsp;·&nbsp; ${a.period}-day period &nbsp;·&nbsp; ${fmt(a.amount/a.period)}/day</div>
        </div>
      </div>
      <div class="entry-right">
        <span class="entry-amount income">+${fmt(a.amount)}</span>
        <button class="btn-delete" onclick="deleteAllowance(${a.id})" title="Remove entry">✕</button>
      </div>
    </div>
  `).join('');
}

// ─── EXPENSES ───
function addExpense() {
  const amount = parseFloat(document.getElementById('ex-amount').value);
  const date   = document.getElementById('ex-date').value;
  const cat    = document.getElementById('ex-cat').value;
  const desc   = document.getElementById('ex-desc').value.trim() || cat;

  if (!amount || amount <= 0) { showToast('⚠ Please enter a valid amount.'); return; }
  if (!date)                  { showToast('⚠ Please choose a date.');        return; }

  const list = getExpenses();
  list.unshift({ id: Date.now(), amount, date, cat, desc });
  saveExpenses(list);

  document.getElementById('ex-amount').value = '';
  document.getElementById('ex-desc').value   = '';
  showToast('🧾 Expense recorded!');
  renderExpenses();
}

function deleteExpense(id) {
  saveExpenses(getExpenses().filter(e => e.id !== id));
  renderExpenses();
  showToast('Entry removed.');
}

function renderExpenses() {
  const expenses = getExpenses();

  // Tally by category
  const totals = {}, counts = {};
  CATEGORIES.forEach(c => { totals[c.key] = 0; counts[c.key] = 0; });
  expenses.forEach(e => {
    totals[e.cat]  = (totals[e.cat]  || 0) + e.amount;
    counts[e.cat]  = (counts[e.cat]  || 0) + 1;
  });
  const maxVal = Math.max(...Object.values(totals), 1);

  document.getElementById('category-grid').innerHTML = CATEGORIES.map(c => `
    <div class="cat-card">
      <div class="cat-icon">${c.icon}</div>
      <div class="cat-name">${c.label}</div>
      <div class="cat-total">${fmt(totals[c.key] || 0)}</div>
      <div class="cat-count">${counts[c.key] || 0} entr${counts[c.key] === 1 ? 'y' : 'ies'}</div>
      <div class="cat-bar" style="width:${(((totals[c.key]||0)/maxVal)*100).toFixed(1)}%"></div>
    </div>
  `).join('');

  const el = document.getElementById('expense-list');
  if (!expenses.length) {
    el.innerHTML = `<div class="empty-state"><span class="empty-icon">🧾</span><p>No expenses recorded yet.<br>Log your first one above.</p></div>`;
    return;
  }
  el.innerHTML = expenses.map(e => {
    const cat = CAT_MAP[e.cat] || { icon: '📦', label: e.cat };
    return `
      <div class="entry-item">
        <div class="entry-left">
          <div class="entry-icon">${cat.icon}</div>
          <div class="entry-info">
            <div class="entry-title">${esc(e.desc)}</div>
            <div class="entry-meta">${fmtDate(e.date)} &nbsp;·&nbsp; <span class="cat-badge">${cat.icon} ${cat.label}</span></div>
          </div>
        </div>
        <div class="entry-right">
          <span class="entry-amount expense">−${fmt(e.amount)}</span>
          <button class="btn-delete" onclick="deleteExpense(${e.id})" title="Remove entry">✕</button>
        </div>
      </div>
    `;
  }).join('');
}

// ─── RECORDS ───
let currentFilter = 'all';

function filterRecords(filter, btn) {
  currentFilter = filter;
  document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderRecords(filter);
}

function renderRecords(filter) {
  const allowances = getAllowances();
  const expenses   = getExpenses();

  const totalIn  = allowances.reduce((s, a) => s + a.amount, 0);
  const totalOut = expenses.reduce((s, e)   => s + e.amount, 0);
  const balance  = totalIn - totalOut;

  document.getElementById('rec-total-in').textContent  = fmt(totalIn);
  document.getElementById('rec-total-out').textContent = fmt(totalOut);

  const balEl = document.getElementById('running-balance');
  balEl.textContent = (balance >= 0 ? '+' : '−') + fmt(Math.abs(balance));
  balEl.className   = 'bal-value ' + (balance >= 0 ? 'positive' : 'negative');

  // Build combined list
  let combined = [];
  if (filter !== 'expense')  allowances.forEach(a => combined.push({ ...a, _type: 'allowance' }));
  if (filter !== 'allowance') expenses.forEach(e  => combined.push({ ...e, _type: 'expense'   }));
  combined.sort((a, b) => {
    const da = new Date(a.date + 'T00:00:00'), db = new Date(b.date + 'T00:00:00');
    return db - da || b.id - a.id;
  });

  const el = document.getElementById('records-list');
  if (!combined.length) {
    el.innerHTML = `<div class="empty-state"><span class="empty-icon">📖</span><p>No records to display.<br>Start by adding your allowance and expenses.</p></div>`;
    return;
  }

  el.innerHTML = combined.map(r => {
    if (r._type === 'allowance') {
      return `
        <div class="entry-item">
          <div class="entry-left">
            <div class="entry-icon">💰</div>
            <div class="entry-info">
              <div class="entry-title">${esc(r.source)} &nbsp;<span class="record-type-badge badge-income">Income</span></div>
              <div class="entry-meta">${fmtDate(r.date)} &nbsp;·&nbsp; ${r.period}-day period</div>
            </div>
          </div>
          <span class="entry-amount income">+${fmt(r.amount)}</span>
        </div>
      `;
    } else {
      const cat = CAT_MAP[r.cat] || { icon: '📦', label: r.cat };
      return `
        <div class="entry-item">
          <div class="entry-left">
            <div class="entry-icon">${cat.icon}</div>
            <div class="entry-info">
              <div class="entry-title">${esc(r.desc)} &nbsp;<span class="record-type-badge badge-expense">Expense</span></div>
              <div class="entry-meta">${fmtDate(r.date)} &nbsp;·&nbsp; ${cat.label}</div>
            </div>
          </div>
          <span class="entry-amount expense">−${fmt(r.amount)}</span>
        </div>
      `;
    }
  }).join('');
}

// ─── PASSWORD STRENGTH ───
const passInput = document.getElementById('reg-pass');
if (passInput) {
  passInput.addEventListener('input', function() {
    const fill = document.getElementById('strength-fill');
    const len  = this.value.length;
    if      (len === 0) { fill.style.width = '0%';    fill.style.background = 'var(--red)';   }
    else if (len < 5)   { fill.style.width = '25%';   fill.style.background = 'var(--red)';   }
    else if (len < 8)   { fill.style.width = '58%';   fill.style.background = 'var(--amber)'; }
    else                { fill.style.width = '100%';  fill.style.background = 'var(--green)'; }
  });
}

// ─── SET TODAY AS DEFAULT DATES ───
(function setDefaultDates() {
  const today = new Date().toISOString().split('T')[0];
  ['al-date', 'ex-date'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = today;
  });
})();

// ─── INITIAL RENDER ───
renderAllowance();
renderExpenses();