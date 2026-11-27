// Dashboard (#/): the cover page. Four KPI cards, a spending donut with a
// legend, budget-vs-actual bars for the biggest categories, upcoming bills
// with Mark paid buttons, and the six most recent transactions.

import { money, money0, pct, shortDate, esc } from './format.js';
import { getState, totals, spentByCategory, categoryName, sortedTransactions, payBill } from './store.js';
import { CATEGORIES, HOUSEHOLD, DAY_OF_MONTH } from './data.js';
import { donutSVG, donutLegend, budgetBars } from './charts.js';

const DONUT_COLORS = ['#1E5C3A', '#4C8A67', '#7FB08F', '#55534E', '#A8A6A0', '#C9B18C'];

export function renderDashboard(app) {
  const t = totals();
  const spent = spentByCategory();
  const state = getState();

  const topCats = CATEGORIES.filter((c) => c.group !== 'savings')
    .map((c) => ({ label: c.name, value: spent[c.id] || 0 }))
    .sort((a, b) => b.value - a.value);
  const top5 = topCats.slice(0, 5);
  const other = topCats.slice(5).reduce((s, x) => s + x.value, 0);
  const slices = [...top5.map((s, i) => ({ ...s, color: DONUT_COLORS[i] })),
    { label: 'Everything else', value: other, color: DONUT_COLORS[5] }];

  const barCats = ['clothing', 'rent', 'groceries', 'vacation-fund', 'dining', 'transport']
    .map((id) => {
      const c = CATEGORIES.find((x) => x.id === id);
      return { label: c.name, budget: state.budgets[id] ?? c.budget, spent: spent[id] || 0 };
    });

  const bills = state.bills;
  const recent = sortedTransactions().slice(0, 6);

  app.innerHTML = `
  <section class="hero">
    <p class="eyebrow">${esc(HOUSEHOLD.name)} · ${esc(HOUSEHOLD.month)}</p>
    <h1>November at a glance</h1>
    <p class="hero-line"><strong>${money0(t.left)} left · ${money0(t.safePerDay)} a day</strong> — ${t.daysLeft} days to go, and you are on track.</p>
  </section>

  <section class="kpis" aria-label="Key figures">
    <article class="kpi"><span class="kpi-label">Income</span><span class="kpi-num">${money0(t.income)}</span><span class="kpi-sub">3 sources · Maya, Daniel, freelance</span></article>
    <article class="kpi"><span class="kpi-label">Spent so far</span><span class="kpi-num">${money0(t.spent)}</span><span class="kpi-sub">Needs ${money0(t.groupSpent.needs)} · Wants ${money0(t.groupSpent.wants)}</span></article>
    <article class="kpi"><span class="kpi-label">Saved</span><span class="kpi-num">${money0(t.saved + t.left)}</span><span class="kpi-sub">${pct(t.savingsRate)} savings rate · target 20%</span></article>
    <article class="kpi highlight"><span class="kpi-label">Left to spend</span><span class="kpi-num">${money0(t.left)}</span><span class="kpi-sub">${money0(t.safePerDay)} a day for ${t.daysLeft} days</span></article>
  </section>

  <p class="insight">You are saving <strong>${pct(t.savingsRate)}</strong> — above your 20% target. Only one category is over budget: Clothing, by $34 (the winter coats).</p>

  <div class="grid-2">
    <section class="card">
      <h2>Where the money went</h2>
      <p class="card-sub">Spending by category, 1–${DAY_OF_MONTH} Nov · ${money0(t.spent)} total</p>
      <div class="donut-wrap">${donutSVG(slices)}<ul class="legend">${donutLegend(slices)}</ul></div>
    </section>
    <section class="card">
      <h2>Budget vs actual</h2>
      <p class="card-sub">Biggest categories — green is on track, red is over</p>
      ${budgetBars(barCats)}
      <p class="card-link"><a href="#/budget">Open the 50/30/20 calculator →</a></p>
    </section>
  </div>

  <div class="grid-2">
    <section class="card">
      <h2>Bills coming up</h2>
      <p class="card-sub">December bills — mark one paid and it becomes a transaction</p>
      <ul class="bill-list">
        ${bills.map((b) => `<li>
          <span class="bill-name">${esc(b.name)}</span>
          <span class="bill-due">${shortDate(b.due)}</span>
          <span class="bill-amt">${money(b.amount)}</span>
          ${b.paid
            ? '<span class="pill paid">Paid</span>'
            : `<button class="btn small" data-pay="${b.id}">Mark paid</button>`}
        </li>`).join('')}
      </ul>
    </section>
    <section class="card">
      <h2>Recent transactions</h2>
      <p class="card-sub">Latest activity across all accounts</p>
      <ul class="tx-list">
        ${recent.map((tx) => `<li>
          <span class="tx-date">${shortDate(tx.date)}</span>
          <span class="tx-note">${esc(tx.note)}</span>
          <span class="chip">${esc(categoryName(tx.category))}</span>
          <span class="tx-amt ${tx.kind === 'income' ? 'in' : tx.kind === 'transfer' ? 'tr' : 'out'}">${tx.kind === 'income' ? '+' : '−'}${money(tx.amount)}</span>
        </li>`).join('')}
      </ul>
      <p class="card-link"><a href="#/transactions">See all ${state.transactions.length} transactions →</a></p>
    </section>
  </div>`;

  app.querySelectorAll('[data-pay]').forEach((btn) => {
    btn.addEventListener('click', () => {
      payBill(btn.getAttribute('data-pay'));
      document.dispatchEvent(new CustomEvent('hearth:rerender'));
    });
  });
}
