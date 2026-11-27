// Transactions (#/transactions): add / edit / delete with validation, plus
// category filter, text search and a live filtered total. Every change
// re-saves to localStorage and every total on the page recomputes.

import { money, shortDate, esc } from './format.js';
import { getState, totals, categoryName, sortedTransactions, addTransaction, updateTransaction, deleteTransaction } from './store.js';
import { CATEGORIES, TODAY } from './data.js';

let filterCategory = 'all';
let filterText = '';
let editingId = null;
let prefill = null;

function amountClass(tx) {
  if (tx.kind === 'income') return 'in';
  if (tx.kind === 'transfer') return 'tr';
  return 'out';
}

function amountSign(tx) {
  if (tx.kind === 'income') return '+';
  return '−';
}

export function renderTransactions(app) {
  const state = getState();
  const t = totals();
  const all = sortedTransactions();
  const filtered = all.filter((tx) => {
    if (filterCategory !== 'all' && tx.category !== filterCategory) return false;
    if (filterText && !tx.note.toLowerCase().includes(filterText)) return false;
    return true;
  });
  const filteredOut = filtered.filter((tx) => tx.kind === 'expense').reduce((s, tx) => s + tx.amount, 0);
  const editing = editingId ? state.transactions.find((x) => x.id === editingId) : null;

  const options = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');

  app.innerHTML = `
  <section class="page-head">
    <p class="eyebrow">Rivera household · November 2026</p>
    <h1>Transactions</h1>
    <p class="page-sub">${state.transactions.length} transactions · ${money(t.spent)} spent · ${money(t.saved)} moved to savings · ${money(t.left)} left this month</p>
  </section>

  <div class="grid-2">
    <section class="card">
      <h2>${editing ? 'Edit transaction' : 'Add transaction'}</h2>
      <p class="card-sub">Saved instantly — totals, charts and the budget update everywhere</p>
      <form id="tx-form" novalidate>
        <div class="field"><label for="f-date">Date</label>
          <input id="f-date" type="date" value="${editing ? editing.date : prefill ? prefill.date : TODAY}" min="2026-11-01" max="2026-11-30" required></div>
        <div class="field"><label for="f-amount">Amount (USD)</label>
          <input id="f-amount" type="number" step="0.01" min="0.01" placeholder="42.10" value="${editing ? editing.amount : prefill ? prefill.amount : ''}" required></div>
        <div class="field"><label for="f-category">Category</label>
          <select id="f-category">${options}</select></div>
        <div class="field"><label for="f-note">What was it?</label>
          <input id="f-note" type="text" maxlength="80" placeholder="Weekly shop" value="${editing ? esc(editing.note) : prefill ? esc(prefill.note) : ''}" required></div>
        <p class="form-error" id="form-error" role="alert"></p>
        <div class="form-actions">
          <button class="btn primary" type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
          ${editing ? '<button class="btn" type="button" id="cancel-edit">Cancel</button>' : ''}
        </div>
      </form>
      <p class="toast" id="toast" aria-live="polite"></p>
    </section>

    <section class="card">
      <h2>Find a transaction</h2>
      <p class="card-sub">Filter and search work together — the total below follows them</p>
      <div class="filters">
        <label>Category
          <select id="filter-cat">
            <option value="all">All categories</option>
            ${options}
          </select>
        </label>
        <label>Search
          <input id="filter-text" type="search" placeholder="e.g. coffee" value="${esc(filterText)}">
        </label>
      </div>
      <p class="filter-total">Showing <strong>${filtered.length} of ${all.length}</strong> · spending in view: <strong>${money(filteredOut)}</strong></p>
      ${filtered.length === 0
        ? '<p class="empty">No transactions match — try clearing the filters.</p>'
        : `<ul class="tx-list full">
          ${filtered.map((tx) => `<li>
            <span class="tx-date">${shortDate(tx.date)}</span>
            <span class="tx-note">${esc(tx.note)}</span>
            <span class="chip">${esc(categoryName(tx.category))}</span>
            <span class="tx-amt ${amountClass(tx)}">${amountSign(tx)}${money(tx.amount)}</span>
            <span class="tx-actions">
              <button class="btn small" data-edit="${tx.id}">Edit</button>
              <button class="btn small danger" data-del="${tx.id}">Delete</button>
            </span>
          </li>`).join('')}
        </ul>`}
    </section>
  </div>`;

  const catSel = app.querySelector('#filter-cat');
  catSel.value = filterCategory;
  const catField = app.querySelector('#f-category');
  if (editing) catField.value = editing.category;
  else if (prefill) catField.value = prefill.category;

  catSel.addEventListener('change', () => {
    filterCategory = catSel.value;
    document.dispatchEvent(new CustomEvent('hearth:rerender'));
  });
  app.querySelector('#filter-text').addEventListener('input', (e) => {
    filterText = e.target.value.trim().toLowerCase();
    const list = app.querySelector('.tx-list.full');
    const total = app.querySelector('.filter-total');
    if (!list && !total) return;
    document.dispatchEvent(new CustomEvent('hearth:rerender'));
  });

  const form = app.querySelector('#tx-form');
  const err = app.querySelector('#form-error');
  const toast = app.querySelector('#toast');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const date = app.querySelector('#f-date').value;
    const amount = Number(app.querySelector('#f-amount').value);
    const category = app.querySelector('#f-category').value;
    const note = app.querySelector('#f-note').value.trim();
    if (!date || date < '2026-11-01' || date > '2026-11-30') {
      err.textContent = 'Pick a date in November 2026.';
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      err.textContent = 'Enter an amount above $0.';
      return;
    }
    if (!note || note.length > 80) {
      err.textContent = 'Describe the transaction (1–80 characters).';
      return;
    }
    const tx = { date, amount: Math.round(amount * 100) / 100, kind: 'expense', category, note };
    if (editing) {
      updateTransaction(editing.id, tx);
      toast.textContent = 'Saved · ' + categoryName(category) + ' −' + money(tx.amount);
      editingId = null;
    } else {
      addTransaction(tx);
      toast.textContent = 'Added · ' + categoryName(category) + ' −' + money(tx.amount);
    }
    document.dispatchEvent(new CustomEvent('hearth:rerender'));
  });

  const cancel = app.querySelector('#cancel-edit');
  if (cancel) cancel.addEventListener('click', () => {
    editingId = null;
    document.dispatchEvent(new CustomEvent('hearth:rerender'));
  });

  app.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      editingId = btn.getAttribute('data-edit');
      document.dispatchEvent(new CustomEvent('hearth:rerender'));
      window.scrollTo(0, 0);
    });
  });
  app.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tx = state.transactions.find((x) => x.id === btn.getAttribute('data-del'));
      if (tx && window.confirm('Delete "' + tx.note + '" (' + money(tx.amount) + ')?')) {
        deleteTransaction(tx.id);
        document.dispatchEvent(new CustomEvent('hearth:rerender'));
      }
    });
  });
}

// Demo helpers used by the screenshot driver: prefill the form and filter.
export function demoFill() {
  prefill = { date: TODAY, amount: '42.10', category: 'groceries', note: 'Weekly shop' };
  filterCategory = 'groceries';
  document.dispatchEvent(new CustomEvent('hearth:rerender'));
  return true;
}
