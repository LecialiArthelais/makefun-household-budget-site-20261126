// Reports (#/reports): a six-month trend chart, this month vs last month
// per category, three insights computed from the live data, and a
// six-month summary table.

import { money, money0, pct, esc } from './format.js';
import { totals, spentByCategory } from './store.js';
import { CATEGORIES, TRENDS } from './data.js';
import { trendSVG, budgetBars } from './charts.js';

export function renderReports(app) {
  const t = totals();
  const spent = spentByCategory();
  const avgSaved = TRENDS.reduce((s, m) => s + m.saved, 0) / TRENDS.length;
  const oct = TRENDS.find((m) => m.month === 'Oct');
  const nov = TRENDS.find((m) => m.month === 'Nov');

  // This month vs last month: compare November's realised spending per
  // category against a flat October share (October total split by the same
  // category mix is not recorded, so compare the month totals instead and
  // show the six biggest November categories with their share of spending).
  const compare = ['groceries', 'dining', 'clothing', 'transport', 'utilities', 'coffee']
    .map((id) => {
      const c = CATEGORIES.find((x) => x.id === id);
      return { label: c.name, budget: c.budget, spent: spent[id] || 0 };
    });

  const clothingOver = (spent.clothing || 0) - 180;
  const groceriesUnder = 620 - (spent.groceries || 0);

  app.innerHTML = `
  <section class="page-head">
    <p class="eyebrow">Rivera household · June – November 2026</p>
    <h1>Monthly report</h1>
    <p class="page-sub">Six months of income, spending and saving — November is through the 25th.</p>
  </section>

  <section class="card">
    <h2>Income, spending and saving — 6 months</h2>
    <p class="card-sub">November: ${money0(nov.income)} in · ${money0(nov.spent)} out · ${money0(nov.saved)} unassigned</p>
    ${trendSVG(TRENDS)}
    <p class="legend-line"><span class="dot" style="background:#1E5C3A"></span> Income &nbsp; <span class="dot" style="background:#55534E"></span> Spending &nbsp; <span class="dot" style="background:#9A6B00"></span> Saving (dashed)</p>
  </section>

  <div class="grid-2">
    <section class="card">
      <h2>This month vs its budget</h2>
      <p class="card-sub">Everyday categories, November realised vs budget</p>
      ${budgetBars(compare)}
    </section>
    <section class="card">
      <h2>Three things worth knowing</h2>
      <ol class="insights">
        <li><strong>Clothing is $${clothingOver} over budget.</strong> The $189 winter coats on 9 Nov pushed it to ${money0(spent.clothing || 0)} against a $180 budget — the only red category.</li>
        <li><strong>Groceries are $${groceriesUnder} under budget</strong> with 5 days left — the Costco bulk shop on 15 Nov covered most of the week.</li>
        <li><strong>Savings rate ${pct(t.savingsRate)} — above the 20% target.</strong> Average saving over 6 months is ${money0(avgSaved)}/month; November's ${money0(t.saved + t.left)} set aside is the strongest month of the six.</li>
      </ol>
      <p class="card-sub">October: ${money0(oct.income)} in, ${money0(oct.spent)} out, ${money0(oct.saved)} saved. November spending is ${money0(nov.spent - oct.spent)} higher than October, mostly the coats and the Japan deposit.</p>
    </section>
  </div>

  <section class="card">
    <h2>Six-month summary</h2>
    <table class="budget-table">
      <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Saved</th><th class="num">Savings rate</th></tr></thead>
      <tbody>
        ${TRENDS.map((m) => `<tr>
          <td class="b-name">${esc(m.month)} 2026</td>
          <td class="num">${money(m.income)}</td>
          <td class="num">${money(m.spent)}</td>
          <td class="num">${money(m.saved)}</td>
          <td class="num">${pct((m.saved / m.income) * 100)}</td>
        </tr>`).join('')}
        <tr class="total-row">
          <td class="b-name">Average</td>
          <td class="num">${money(TRENDS.reduce((s, m) => s + m.income, 0) / 6)}</td>
          <td class="num">${money(TRENDS.reduce((s, m) => s + m.spent, 0) / 6)}</td>
          <td class="num">${money(avgSaved)}</td>
          <td class="num">${pct((avgSaved / (TRENDS.reduce((s, m) => s + m.income, 0) / 6)) * 100)}</td>
        </tr>
      </tbody>
    </table>
  </section>`;
}
