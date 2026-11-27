// Hearth — Household Budget. Hash router over five pages, all reading the
// same store, so every figure agrees everywhere:
//
//   #/                Dashboard — November at a glance
//   #/transactions    Add, edit, delete and filter transactions
//   #/budget          50/30/20 calculator + editable budgets
//   #/goals           Savings goals with Add funds
//   #/reports         Six-month trend, insights, summary table
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { renderDashboard } from './views-dashboard.js';
import { renderTransactions, demoFill } from './views-transactions.js';
import { renderBudget } from './views-budget.js';
import { renderGoals } from './views-goals.js';
import { renderReports } from './views-reports.js';
import { totals } from './store.js';
import { money0 } from './format.js';

const app = document.getElementById('app');
const nav = document.getElementById('nav');
const leftBadge = document.getElementById('left-badge');

const ROUTES = [
  { hash: '#/', label: 'Dashboard', render: renderDashboard, title: 'Dashboard' },
  { hash: '#/transactions', label: 'Transactions', render: renderTransactions, title: 'Transactions' },
  { hash: '#/budget', label: 'Budget', render: renderBudget, title: 'Budget & 50/30/20' },
  { hash: '#/goals', label: 'Goals', render: renderGoals, title: 'Savings goals' },
  { hash: '#/reports', label: 'Reports', render: renderReports, title: 'Monthly report' },
];

function currentRoute() {
  const hash = location.hash || '#/';
  return ROUTES.find((r) => hash === r.hash || hash.startsWith(r.hash + '?')) || ROUTES[0];
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  const t = totals();
  document.title = route.title + ' | Hearth — Household Budget';
  nav.innerHTML = ROUTES.map((r) =>
    `<a href="${r.hash}" class="${r === route ? 'active' : ''}">${r.label}</a>`).join('');
  leftBadge.textContent = money0(t.left) + ' left';
  route.render(app);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
document.addEventListener('hearth:rerender', render);

// The screenshot driver calls this after the transactions page renders to
// show the filled-in add form and an active Groceries filter.
window.__hearthDemoFill = demoFill;

render();
