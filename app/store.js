// The single source of truth. State lives in localStorage under one key,
// seeded once from data.js; every view reads totals from here, so the
// dashboard, budget table, goals and reports can never disagree.
// Editing a budget or a goal, adding a transaction or paying a bill all go
// through this module and re-save immediately.

import { CATEGORIES, TRANSACTIONS, GOALS, BILLS, INCOME_SOURCES, TRENDS, TODAY, DAYS_IN_MONTH, DAY_OF_MONTH } from './data.js';

const KEY = 'hearth-budget-v1';

function seed() {
  return {
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: GOALS.map((g) => ({ ...g })),
    bills: BILLS.map((b) => ({ ...b })),
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const fresh = seed();
      localStorage.setItem(KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return seed();
    return parsed;
  } catch {
    return seed();
  }
}

let state = load();

export function getState() {
  return state;
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the page still works in memory.
  }
}

export function resetDemo() {
  state = seed();
  save();
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

export function categoryName(id) {
  if (id === 'income') return 'Income';
  const c = categoryById(id);
  return c ? c.name : id;
}

export function groupOf(id) {
  const c = categoryById(id);
  return c ? c.group : null;
}

// Money actually spent per category (expenses only; transfers are savings,
// income is not spending). Used by every view and every total.
export function spentByCategory() {
  const out = {};
  for (const t of state.transactions) {
    if (t.kind !== 'expense') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function transferredByCategory() {
  const out = {};
  for (const t of state.transactions) {
    if (t.kind !== 'transfer') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function totals() {
  const income = INCOME_SOURCES.reduce((s, x) => s + x.amount, 0);
  const spent = state.transactions
    .filter((t) => t.kind === 'expense')
    .reduce((s, t) => s + t.amount, 0);
  const saved = state.transactions
    .filter((t) => t.kind === 'transfer')
    .reduce((s, t) => s + t.amount, 0);
  const left = income - spent - saved;
  const daysLeft = DAYS_IN_MONTH - DAY_OF_MONTH;
  return {
    income,
    spent,
    saved,
    left,
    daysLeft,
    safePerDay: daysLeft > 0 ? left / daysLeft : left,
    savingsRate: income > 0 ? ((saved + left) / income) * 100 : 0,
    groupSpent: {
      needs: CATEGORIES.filter((c) => c.group === 'needs')
        .reduce((s, c) => s + (spentByCategory()[c.id] || 0), 0),
      wants: CATEGORIES.filter((c) => c.group === 'wants')
        .reduce((s, c) => s + (spentByCategory()[c.id] || 0), 0),
    },
    groupBudget: {
      needs: CATEGORIES.filter((c) => c.group === 'needs')
        .reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0),
      wants: CATEGORIES.filter((c) => c.group === 'wants')
        .reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0),
      savings: CATEGORIES.filter((c) => c.group === 'savings')
        .reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0),
    },
  };
}

export function budgetTotal() {
  return CATEGORIES.reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0);
}

export function addTransaction(tx) {
  const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  state.transactions.push({ id, ...tx });
  save();
  return id;
}

export function updateTransaction(id, tx) {
  const i = state.transactions.findIndex((t) => t.id === id);
  if (i === -1) return false;
  state.transactions[i] = { id, ...tx };
  save();
  return true;
}

export function deleteTransaction(id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (state.transactions.length !== before) save();
  return state.transactions.length !== before;
}

export function setBudget(categoryId, amount) {
  state.budgets[categoryId] = amount;
  save();
}

export function resetBudgets() {
  state.budgets = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget]));
  save();
}

export function addFunds(goalId, amount) {
  const g = state.goals.find((x) => x.id === goalId);
  if (!g) return false;
  g.saved = Math.round((g.saved + amount) * 100) / 100;
  save();
  return true;
}

export function addGoal(goal) {
  const id = 'g' + Date.now().toString(36);
  state.goals.push({ id, ...goal });
  save();
  return id;
}

export function payBill(billId) {
  const b = state.bills.find((x) => x.id === billId);
  if (!b || b.paid) return false;
  b.paid = true;
  state.transactions.push({
    id: 'u' + Date.now().toString(36) + 'b',
    date: TODAY,
    amount: b.amount,
    kind: 'expense',
    category: b.category,
    note: b.name + ' — paid early',
  });
  save();
  return true;
}

export function sortedTransactions() {
  return [...state.transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.id < b.id ? 1 : -1;
  });
}

export { TRENDS, INCOME_SOURCES };
