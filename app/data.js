// Seed data for Hearth — the Rivera household, November 2026.
// One dataset feeds every page: income, budgets, transactions, goals,
// six-month trends and upcoming bills all read from here, so no page can
// disagree with another. All money is USD. TODAY is fixed so screenshots
// and derived figures (days left, safe-to-spend) are deterministic.

export const TODAY = '2026-11-25';
export const DAYS_IN_MONTH = 30;
export const DAY_OF_MONTH = 25;

export const HOUSEHOLD = {
  name: 'Rivera household',
  members: 'Maya & Daniel + 2 kids',
  month: 'November 2026',
  tagline: 'Every dollar has a job.',
};

export const INCOME_SOURCES = [
  { id: 'maya', label: "Maya's salary — nurse", amount: 3400 },
  { id: 'daniel', label: "Daniel's salary — teacher", amount: 2150 },
  { id: 'freelance', label: 'Maya freelance design', amount: 300 },
];

// Budget categories. group: needs / wants / savings. The 50/30/20 split is
// needs $2,925 (50%), wants $1,755 (30%), savings $1,170 (20%) of $5,850.
export const CATEGORIES = [
  { id: 'rent', name: 'Rent', group: 'needs', budget: 1450 },
  { id: 'groceries', name: 'Groceries', group: 'needs', budget: 620 },
  { id: 'utilities', name: 'Utilities', group: 'needs', budget: 210 },
  { id: 'transport', name: 'Transport', group: 'needs', budget: 285 },
  { id: 'insurance', name: 'Insurance', group: 'needs', budget: 240 },
  { id: 'phone', name: 'Phone', group: 'needs', budget: 120 },
  { id: 'dining', name: 'Dining out', group: 'wants', budget: 320 },
  { id: 'subscriptions', name: 'Subscriptions', group: 'wants', budget: 48 },
  { id: 'gym', name: 'Gym', group: 'wants', budget: 65 },
  { id: 'clothing', name: 'Clothing', group: 'wants', budget: 180 },
  { id: 'hobbies', name: 'Hobbies', group: 'wants', budget: 150 },
  { id: 'vacation-fund', name: 'Vacation fund', group: 'wants', budget: 400 },
  { id: 'gifts', name: 'Gifts', group: 'wants', budget: 120 },
  { id: 'coffee', name: 'Coffee', group: 'wants', budget: 72 },
  { id: 'decor', name: 'Home decor', group: 'wants', budget: 150 },
  { id: 'books', name: 'Books & courses', group: 'wants', budget: 120 },
  { id: 'kids', name: 'Kids activities', group: 'wants', budget: 130 },
  { id: 'emergency', name: 'Emergency fund', group: 'savings', budget: 500 },
  { id: 'vacation-goal', name: 'Vacation savings', group: 'savings', budget: 250 },
  { id: 'retirement', name: 'Retirement', group: 'savings', budget: 300 },
  { id: 'education', name: 'Kids education', group: 'savings', budget: 120 },
];

// Transactions, newest last in the array; views sort by date descending.
// kind: 'expense' | 'transfer' | 'income'. Transfers move money to savings
// and are NOT spending. Amounts per category sum exactly to the realised
// figures: needs $2,761, wants $1,659, savings $1,170 — total out $5,590.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', amount: 3400, kind: 'income', category: 'income', note: "Maya's salary — November" },
  { id: 't02', date: '2026-11-01', amount: 2150, kind: 'income', category: 'income', note: "Daniel's salary — November" },
  { id: 't03', date: '2026-11-01', amount: 300, kind: 'income', category: 'income', note: 'Freelance design — logo job' },
  { id: 't04', date: '2026-11-01', amount: 1450, kind: 'expense', category: 'rent', note: 'November rent — Maple St apartment' },
  { id: 't05', date: '2026-11-01', amount: 240, kind: 'expense', category: 'insurance', note: 'Home + car insurance' },
  { id: 't06', date: '2026-11-01', amount: 65, kind: 'expense', category: 'gym', note: 'Family gym membership' },
  { id: 't07', date: '2026-11-01', amount: 500, kind: 'transfer', category: 'emergency', note: 'To emergency fund' },
  { id: 't08', date: '2026-11-01', amount: 250, kind: 'transfer', category: 'vacation-goal', note: 'To Japan trip fund' },
  { id: 't09', date: '2026-11-01', amount: 300, kind: 'transfer', category: 'retirement', note: 'To retirement account' },
  { id: 't10', date: '2026-11-01', amount: 120, kind: 'transfer', category: 'education', note: 'To kids education fund' },
  { id: 't11', date: '2026-11-01', amount: 148.2, kind: 'expense', category: 'groceries', note: 'Whole Foods — weekly shop' },
  { id: 't12', date: '2026-11-02', amount: 98, kind: 'expense', category: 'transport', note: 'Metro cards — both' },
  { id: 't13', date: '2026-11-02', amount: 48, kind: 'expense', category: 'subscriptions', note: 'Streaming bundle' },
  { id: 't14', date: '2026-11-03', amount: 86.4, kind: 'expense', category: 'utilities', note: 'Electricity bill' },
  { id: 't15', date: '2026-11-03', amount: 400, kind: 'expense', category: 'vacation-fund', note: 'Japan flights — deposit' },
  { id: 't16', date: '2026-11-04', amount: 12.5, kind: 'expense', category: 'coffee', note: 'Coffee — Maya' },
  { id: 't17', date: '2026-11-05', amount: 64.5, kind: 'expense', category: 'dining', note: 'Osteria — date night' },
  { id: 't18', date: '2026-11-05', amount: 120, kind: 'expense', category: 'phone', note: 'Two phone plans' },
  { id: 't19', date: '2026-11-06', amount: 130, kind: 'expense', category: 'kids', note: 'Swimming lessons' },
  { id: 't20', date: '2026-11-07', amount: 54, kind: 'expense', category: 'hobbies', note: 'Art supplies — kids' },
  { id: 't21', date: '2026-11-08', amount: 121.45, kind: 'expense', category: 'groceries', note: "Trader Joe's — weekly shop" },
  { id: 't22', date: '2026-11-09', amount: 189, kind: 'expense', category: 'clothing', note: 'Winter coats — both kids' },
  { id: 't23', date: '2026-11-10', amount: 42.75, kind: 'expense', category: 'utilities', note: 'Water bill' },
  { id: 't24', date: '2026-11-10', amount: 120, kind: 'expense', category: 'books', note: 'Online course — Maya' },
  { id: 't25', date: '2026-11-11', amount: 14, kind: 'expense', category: 'coffee', note: 'Coffee — Daniel' },
  { id: 't26', date: '2026-11-12', amount: 76.3, kind: 'expense', category: 'transport', note: 'Petrol — family car' },
  { id: 't27', date: '2026-11-13', amount: 142, kind: 'expense', category: 'decor', note: 'Curtains — living room' },
  { id: 't28', date: '2026-11-14', amount: 82, kind: 'expense', category: 'dining', note: 'Sushi — family dinner' },
  { id: 't29', date: '2026-11-15', amount: 156.8, kind: 'expense', category: 'groceries', note: 'Costco — bulk shop' },
  { id: 't30', date: '2026-11-16', amount: 85, kind: 'expense', category: 'gifts', note: "Birthday gift — Daniel's mum" },
  { id: 't31', date: '2026-11-17', amount: 25, kind: 'expense', category: 'clothing', note: 'School basics — kids' },
  { id: 't32', date: '2026-11-18', amount: 16.25, kind: 'expense', category: 'coffee', note: 'Coffee — Maya' },
  { id: 't33', date: '2026-11-18', amount: 68.85, kind: 'expense', category: 'utilities', note: 'Internet bill' },
  { id: 't34', date: '2026-11-19', amount: 42, kind: 'expense', category: 'hobbies', note: 'Board game — family night' },
  { id: 't35', date: '2026-11-20', amount: 66.7, kind: 'expense', category: 'transport', note: 'Petrol — family car' },
  { id: 't36', date: '2026-11-21', amount: 41.25, kind: 'expense', category: 'dining', note: 'Pizza night' },
  { id: 't37', date: '2026-11-22', amount: 85.55, kind: 'expense', category: 'groceries', note: 'Farmers market' },
  { id: 't38', date: '2026-11-24', amount: 58.75, kind: 'expense', category: 'dining', note: 'Brunch — Sunday' },
  { id: 't39', date: '2026-11-25', amount: 51.5, kind: 'expense', category: 'dining', note: 'Takeaway — busy Tuesday' },
  { id: 't40', date: '2026-11-25', amount: 18.25, kind: 'expense', category: 'coffee', note: 'Coffee — both' },
];

// Savings goals. saved + monthly feed the "on track" estimate:
// monthsLeft = ceil((target - saved) / monthly), counted from Dec 2026.
export const GOALS = [
  { id: 'g1', name: 'Emergency fund', note: '6 months of essentials', saved: 8400, target: 12000, monthly: 500, targetDate: 'Jul 2027' },
  { id: 'g2', name: 'Family trip — Japan', note: 'Flights + 10 days, July 2027', saved: 2850, target: 4500, monthly: 250, targetDate: 'Jun 2027' },
  { id: 'g3', name: 'Kids education', note: 'College fund, both kids', saved: 3720, target: 6000, monthly: 120, targetDate: 'Jun 2028' },
  { id: 'g4', name: 'New car', note: 'Replace the 2012 sedan', saved: 1200, target: 9000, monthly: 0, targetDate: 'Starts Jan 2027' },
];

// Six months of income / spending / saving. November is through the 25th.
export const TRENDS = [
  { month: 'Jun', income: 5650, spent: 5210, saved: 440 },
  { month: 'Jul', income: 5720, spent: 5480, saved: 240 },
  { month: 'Aug', income: 5850, spent: 5320, saved: 530 },
  { month: 'Sep', income: 5900, spent: 5610, saved: 290 },
  { month: 'Oct', income: 5850, spent: 5455, saved: 395 },
  { month: 'Nov', income: 5850, spent: 5590, saved: 260 },
];

// Bills coming up in December. Marking one paid records the expense.
export const BILLS = [
  { id: 'b1', name: 'Rent — December', due: '2026-12-01', amount: 1450, category: 'rent', paid: false },
  { id: 'b2', name: 'Gym membership', due: '2026-12-01', amount: 65, category: 'gym', paid: false },
  { id: 'b3', name: 'Home + car insurance', due: '2026-12-01', amount: 240, category: 'insurance', paid: false },
  { id: 'b4', name: 'Electricity — estimate', due: '2026-12-03', amount: 90, category: 'utilities', paid: false },
  { id: 'b5', name: 'Phone plans', due: '2026-12-05', amount: 120, category: 'phone', paid: false },
];
