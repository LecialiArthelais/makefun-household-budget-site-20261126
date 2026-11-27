// Goals (#/goals): four savings goals with progress bars, an Add funds
// button per goal (capped by the money left this month), a New goal form,
// and a running total. The finish estimate counts forward from Dec 2026.

import { money, money0, pct, esc } from './format.js';
import { getState, totals, addFunds, addGoal } from './store.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function finishMonth(goal) {
  if (goal.monthly <= 0) return 'Starts Jan 2027';
  const left = goal.target - goal.saved;
  if (left <= 0) return 'Reached';
  const months = Math.ceil(left / goal.monthly);
  // Count forward from November 2026 (month index 10, 0-based).
  const idx = (10 + months) % 12;
  const year = 2026 + Math.floor((10 + months) / 12);
  return MONTHS[idx] + ' ' + year + ' (' + months + ' mo)';
}

export function renderGoals(app) {
  const state = getState();
  const t = totals();
  const savedTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const targetTotal = state.goals.reduce((s, g) => s + g.target, 0);
  const overall = targetTotal > 0 ? (savedTotal / targetTotal) * 100 : 0;

  app.innerHTML = `
  <section class="page-head">
    <p class="eyebrow">Rivera household · November 2026</p>
    <h1>Savings goals</h1>
    <p class="page-sub"><strong>${money0(savedTotal)} saved of ${money0(targetTotal)} (${pct(overall, 0)})</strong> · ${money0(t.left)} left this month to put toward a goal</p>
  </section>

  <div class="goal-grid">
    ${state.goals.map((g) => {
      const ratio = g.target > 0 ? g.saved / g.target : 0;
      return `<article class="card goal-card">
        <h2>${esc(g.name)}</h2>
        <p class="card-sub">${esc(g.note)}</p>
        <p class="goal-nums"><strong>${money0(g.saved)}</strong> of ${money0(g.target)}</p>
        <div class="bar-track"><div class="bar-fill ${ratio >= 1 ? 'ok' : 'ok'}" style="width:${Math.min(ratio * 100, 100).toFixed(1)}%"></div></div>
        <p class="goal-meta">${pct(ratio * 100, 0)} there · ${g.monthly > 0 ? money0(g.monthly) + '/month' : 'no monthly deposit yet'} · on track for <strong>${finishMonth(g)}</strong></p>
        <div class="goal-actions">
          <input type="number" min="1" step="1" placeholder="Amount" data-amount="${g.id}" aria-label="Amount to add to ${esc(g.name)}">
          <button class="btn primary small" data-add="${g.id}">Add funds</button>
        </div>
        <p class="form-error" data-err="${g.id}"></p>
      </article>`;
    }).join('')}
  </div>

  <section class="card">
    <h2>New goal</h2>
    <p class="card-sub">A goal with a monthly deposit gets a finish date automatically</p>
    <form id="goal-form" class="inline-form" novalidate>
      <label>Goal name <input id="ng-name" type="text" maxlength="60" placeholder="New bike" required></label>
      <label>Target ($) <input id="ng-target" type="number" min="1" step="1" placeholder="800" required></label>
      <label>Monthly deposit ($) <input id="ng-monthly" type="number" min="0" step="1" placeholder="50"></label>
      <button class="btn primary" type="submit">Add goal</button>
    </form>
    <p class="form-error" id="goal-form-error"></p>
  </section>`;

  app.querySelectorAll('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-add');
      const input = app.querySelector('[data-amount="' + id + '"]');
      const errEl = app.querySelector('[data-err="' + id + '"]');
      const amount = Number(input.value);
      if (!Number.isFinite(amount) || amount <= 0) {
        errEl.textContent = 'Enter an amount above $0.';
        return;
      }
      if (amount > t.left) {
        errEl.textContent = 'More than the ' + money(t.left) + ' left this month.';
        return;
      }
      addFunds(id, amount);
      document.dispatchEvent(new CustomEvent('hearth:rerender'));
    });
  });

  app.querySelector('#goal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = app.querySelector('#ng-name').value.trim();
    const target = Number(app.querySelector('#ng-target').value);
    const monthly = Number(app.querySelector('#ng-monthly').value) || 0;
    const errEl = app.querySelector('#goal-form-error');
    if (!name) { errEl.textContent = 'Give the goal a name.'; return; }
    if (!Number.isFinite(target) || target <= 0) { errEl.textContent = 'Enter a target above $0.'; return; }
    if (monthly < 0) { errEl.textContent = 'Monthly deposit cannot be negative.'; return; }
    addGoal({ name, note: 'Added by the family', saved: 0, target: Math.round(target), monthly: Math.round(monthly), targetDate: finishMonth({ saved: 0, target: Math.round(target), monthly: Math.round(monthly) }) });
    document.dispatchEvent(new CustomEvent('hearth:rerender'));
  });
}
