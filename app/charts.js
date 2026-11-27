// Hand-drawn SVG charts — no library, no network. One accent green plus a
// warm grey scale; red appears only for an over-budget slice or line.
// Every chart is a pure function of numbers, so it always matches the data.

const GREENS = ['#1E5C3A', '#4C8A67', '#7FB08F', '#A8C6B4'];
const GRAYS = ['#55534E', '#A8A6A0', '#C9B18C', '#D8D5CE'];

// Donut of spending by slice: [{label, value, color}]. Returns SVG string.
export function donutSVG(slices, size = 220) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const r = 82;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const rings = slices
    .map((s) => {
      const frac = s.value / total;
      const len = Math.max(frac * c - 2, 0.5);
      const out = `<circle cx="110" cy="110" r="${r}" fill="none" stroke="${s.color}" stroke-width="30" stroke-dasharray="${len.toFixed(1)} ${c.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
      offset += frac * c;
      return out;
    })
    .join('');
  const mid = slices[0];
  return `<svg viewBox="0 0 220 220" width="${size}" height="${size}" role="img" aria-label="Spending donut chart">
    <g transform="rotate(-90 110 110)">${rings}</g>
    <text x="110" y="104" text-anchor="middle" class="donut-big">${mid ? mid.label : ''}</text>
    <text x="110" y="126" text-anchor="middle" class="donut-small">top category</text>
  </svg>`;
}

// Legend rows for a donut: colour dot, label, amount, share.
export function donutLegend(slices) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  return slices
    .map(
      (s) => `<li><span class="dot" style="background:${s.color}"></span><span class="leg-label">${s.label}</span><span class="leg-val">$${Math.round(s.value).toLocaleString('en-US')}</span><span class="leg-pct">${Math.round((s.value / total) * 100)}%</span></li>`,
    )
    .join('');
}

// Six-month trend lines: income, spending, saving. Returns SVG string.
export function trendSVG(months, width = 640, height = 260) {
  const padL = 46;
  const padR = 12;
  const padT = 18;
  const padB = 28;
  const all = months.flatMap((m) => [m.income, m.spent, m.saved]);
  const max = Math.max(...all, 1000);
  const min = 0;
  const x = (i) => padL + (i * (width - padL - padR)) / (months.length - 1);
  const y = (v) => padT + (1 - (v - min) / (max - min)) * (height - padT - padB);
  const line = (key, color, dashed) => {
    const pts = months.map((m, i) => `${x(i).toFixed(1)},${y(m[key]).toFixed(1)}`).join(' ');
    const dots = months
      .map((m, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(m[key]).toFixed(1)}" r="3.5" fill="${color}" />`)
      .join('');
    return `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" ${dashed ? 'stroke-dasharray="6 4"' : ''} />${dots}`;
  };
  const grid = [0, 0.5, 1].map((f) => {
    const v = min + (max - min) * f;
    const gy = y(v);
    return `<line x1="${padL}" y1="${gy}" x2="${width - padR}" y2="${gy}" class="gridline" /><text x="${padL - 8}" y="${gy + 4}" text-anchor="end" class="axis">$${Math.round(v / 1000)}k</text>`;
  }).join('');
  const labels = months
    .map((m, i) => `<text x="${x(i).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis">${m.month}</text>`)
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="trend" role="img" aria-label="Six month trend chart">
    ${grid}
    ${line('income', '#1E5C3A', false)}
    ${line('spent', '#55534E', false)}
    ${line('saved', '#9A6B00', true)}
    ${labels}
  </svg>`;
}

// Horizontal budget bars rendered as HTML (easier to label than SVG).
// rows: [{label, budget, spent}] — green under 80%, amber 80–100%, red over.
export function budgetBars(rows) {
  return rows
    .map((r) => {
      const ratio = r.budget > 0 ? r.spent / r.budget : 0;
      const w = Math.min(ratio * 100, 100);
      const cls = ratio > 1 ? 'over' : ratio >= 0.8 ? 'warn' : 'ok';
      const flag = ratio > 1 ? `<span class="flag over-flag">Over by $${Math.round(r.spent - r.budget)}</span>` : `<span class="flag">$${Math.round(r.budget - r.spent)} left</span>`;
      return `<div class="bar-row">
        <div class="bar-head"><span class="bar-label">${r.label}</span>${flag}</div>
        <div class="bar-track"><div class="bar-fill ${cls}" style="width:${w.toFixed(1)}%"></div></div>
        <div class="bar-nums"><span>$${Math.round(r.spent).toLocaleString('en-US')} spent</span><span>of $${Math.round(r.budget).toLocaleString('en-US')}</span></div>
      </div>`;
    })
    .join('');
}
