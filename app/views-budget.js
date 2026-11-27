// Budget (#/budget): the 50/30/20 calculator plus an editable per-category
// budget table with progress bars. Income input recalculates the three
// buckets live; editing a category budget updates its bar and the totals.

import { money, money0, pct, esc } from './format.js';
import { getState, totals, spentByCategory, budgetTotal, setBudget, resetBudgets } from './store.js';
import { CATEGORIES } from './data.js';

let incomeInput = null;

function groupRows(group, spent) {
  const state = getState();
  return CATEGORIES.filter((c) => c.group === group).map((c) => {
    const budget = state.budgets[c.id] ?? c.budget;
    const used = group === 'savings'
      ? (state.transactions.filter((t) => t.kind === 'transfer' && t.category === c.id)
        .reduce((s, t) => s + t.amount, 0))
      : (spent[c.id] || 0);
    return { id: c.id, label: c.name, budget, spent: used };
  });
}

function rowHtml(r) {
  const ratio = r.budget > 0 ? r.spent / r.budget : 0;
  const w = Math.min(ratio * 100, 100);
  const cls = ratio > 1 ? 'over' : ratio >= 0.8 ? 'warn' : 'ok';
  const status = ratio > 1
    ? `<span class="flag over-flag">Over by $${Math.round(r.spent - r.budget)}</span>`
    : `<span class="flag">$${Math.round(r.budget - r.spent)} left</span>`;
  return `<tr>
    <td class="b-name">${esc(r.label)}</td>
    <td><input class="budget-input" type="number" min="0" step="1" value="${Math.round(r.budget)}" data-budget="${r.id}" aria-label="Budget for ${esc(r.label)}"></td>
    <td class="num">${money(r.spent)}</td>
    <td class="bar-cell"><div class="bar-track slim"><div class="bar-fill ${cls}" style="width:${w.toFixed(1)}%"></div></div></td>
    <td class="num">${pct(ratio * 100, 0)}</td>
    <td>${status}</td>
  </tr>`;
}

export function renderBudget(app) {
  const t = totals();
  const spent = spentByCategory();
  const income = incomeInput ?? t.income;
  const needs = Math.round(income * 0.5);
  const wants = Math.round(income * 0.3);
  const savings = income - needs - wants;
  const totalBudgets = budgetTotal();
  const diff = totalBudgets - income;

  const section = (title, sub, group) => `
    <section class="card">
      <h2>${title}</h2><p class="card-sub">${sub}</p>
      <table class="budget-table">
        <thead><tr><th>Category</th><th>Budget</th><th>Spent</th><th>Progress</th><th>%</th><th>Status</th></tr></thead>
        <tbody>${groupRows(group, spent).map(rowHtml).join('')}</tbody>
      </table>
    </section>`;

  app.innerHTML = `
  <section class="page-head">
    <p class="eyebrow">Rivera household · November 2026</p>
    <h1>Budget &amp; 50/30/20 calculator</h1>
    <p class="page-sub">Half for needs, 30% for wants, 20% for savings — type a different income and the split follows.</p>
  </section>

  <section class="card calc">
    <div class="calc-input">
      <label for="income-input">Monthly income</label>
      <input id="income-input" type="number" min="0" step="50" value="${income}">
      <p class="calc-note">Needs = income × 50% · Wants = income × 30% · Savings = income × 20%</p>
    </div>
    <div class="calc-results">
      <article class="calc-card"><span class="kpi-label">Needs · 50%</span><span class="kpi-num">${money0(needs)}</span><span class="kpi-sub">Budgeted ${money0(t.groupBudget.needs)} · spent ${money0(t.groupSpent.needs)}</span></article>
      <article class="calc-card"><span class="kpi-label">Wants · 30%</span><span class="kpi-num">${money0(wants)}</span><span class="kpi-sub">Budgeted ${money0(t.groupBudget.wants)} · spent ${money0(t.groupSpent.wants)}</span></article>
      <article class="calc-card"><span class="kpi-label">Savings · 20%</span><span class="kpi-num">${money0(savings)}</span><span class="kpi-sub">Budgeted ${money0(t.groupBudget.savings)} · saved ${money0(t.saved)}</span></article>
    </div>
  </section>

  ${section('Needs — the essentials', 'Rent, food, bills and getting around. Spent ' + money0(t.groupSpent.needs) + ' of ' + money0(t.groupBudget.needs) + '.', 'needs')}
  ${section('Wants — the fun part', 'Eating out, hobbies, the Japan trip fund. Spent ' + money0(t.groupSpent.wants) + ' of ' + money0(t.groupBudget.wants) + '.', 'wants')}
  ${section('Savings — pay yourself first', 'Transfers out of the spending account are not spending. Saved ' + money0(t.saved) + ' of ' + money0(t.groupBudget.savings) + '.', 'savings')}

  <section class="card total-bar">
    <p>Budgets total <strong>${money0(totalBudgets)}</strong> vs income <strong>${money0(income)}</strong> —
    ${diff === 0
      ? '<strong class="good">every dollar has a job ✓</strong>'
      : diff > 0
        ? `<strong class="bad">⚠ ${money0(diff)} over income — trim a category</strong>`
        : `<strong class="good">${money0(-diff)} unassigned</strong>`}</p>
    <button class="btn" id="reset-budgets">Reset to 50/30/20</button>
  </section>`;

  const input = app.querySelector('#income-input');
  input.addEventListener('input', () => {
    const v = Number(input.value);
    incomeInput = Number.isFinite(v) && v > 0 ? Math.round(v) : null;
    if (incomeInput === null) {
      document.dispatchEvent(new CustomEvent('hearth:rerender'));
      return;
    }
    document.dispatchEvent(new CustomEvent('hearth:rerender'));
  });

  app.querySelectorAll('[data-budget]').forEach((el) => {
    el.addEventListener('change', () => {
      const v = Number(el.value);
      if (Number.isFinite(v) && v >= 0) {
        setBudget(el.getAttribute('data-budget'), Math.round(v));
        document.dispatchEvent(new CustomEvent('hearth:rerender'));
      }
    });
  });

  app.querySelector('#reset-budgets').addEventListener('click', () => {
    resetBudgets();
    incomeInput = null;
    document.dispatchEvent(new CustomEvent('hearth:rerender'));
  });
}
