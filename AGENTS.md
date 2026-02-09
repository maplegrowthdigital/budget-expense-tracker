# Budget & Expense Tracker (MVP) — Agent Instructions

This repo is for a lightweight, local-first Budget & Expense Tracker web app.

## Goal (MVP)

Build a React web app that lets a user:

- Track expenses by date/category (CRUD)
- Set monthly budgets (overall + per category)
- View summaries and charts
- Export/Import data (CSV + JSON backup)
- Store everything locally (no accounts, no backend)

## Hard Constraints

- React (Vite recommended)
- Tailwind CSS v4 using CSS-first tokens via `@theme`
- Do **not** add `tailwind.config.js`
- Charting via Chart.js (`chart.js`, optionally `react-chartjs-2`)
- `localStorage` is the only persistence layer for MVP

## Product Principles

- Local-first: user data remains in the browser
- Fast & simple: minimal steps to add expenses and see insights
- Trust-building: explicit “no server storage” UI copy and easy export/backup
- Upgradeable: storage behind an interface so Phase 2 can add auth/cloud sync

## Data Model (MVP)

Store money as **integer cents**.

```ts
export type Expense = {
  id: string; // uuid
  amountCents: number;
  categoryId: string;
  dateISO: string; // YYYY-MM-DD
  note?: string;
  createdAtISO: string; // timestamp
  updatedAtISO: string; // timestamp
};

export type Category = {
  id: string;
  name: string;
  color?: string;
  isDefault?: boolean;
};

export type MonthlyBudget = {
  month: string; // YYYY-MM
  overallLimitCents?: number;
  categoryLimits?: Record<string, number>; // { [categoryId]: limitCents }
};

export type AppDataV1 = {
  version: 1;
  categories: Category[];
  expenses: Expense[];
  budgets: MonthlyBudget[];
  preferences: {
    currency: "CAD" | "USD" | "INR" | string;
    startOfWeek: "mon" | "sun";
  };
};
```

## Persistence (localStorage)

- Primary key: `bet:data` (stores the full `AppDataV1`)
- Schema versioning:
  - Always persist `version` in the payload.
  - On load:
    - If missing: seed defaults.
    - If version < current: run migrations.
  - Migration functions live in `src/data/migrations/`
- Write strategy:
  - Keep state in React
  - Debounce saves (250–500ms) to avoid excessive writes
  - Also save on `beforeunload` as a safety measure

## State Management

Recommended for MVP: `useReducer + Context`.

Provider responsibilities:

- Expose `state` and `dispatch`
- Keep derived data in selectors (avoid scattering totals in components)
- Keep persistence (load/seed/migrate/save) inside the provider or a dedicated data layer

Reducer action families (examples):

- Expenses: `EXPENSE_ADD`, `EXPENSE_UPDATE`, `EXPENSE_DELETE`
- Budgets: `BUDGET_SET_MONTH`, `BUDGET_SET_CATEGORY_LIMIT`
- Categories: `CATEGORY_ADD`, `CATEGORY_RENAME`, `CATEGORY_DELETE`
- Data ops: `DATA_IMPORT_JSON`, `DATA_RESET`

## App Modules

### Expense Tracking

- Add/edit/delete expense
- Filters: month, category, search (note)

### Budgeting

- Budgets stored per month (`YYYY-MM`)
- Optional overall monthly limit + per-category limits (“envelopes”)

### Analytics

Summary cards for selected month:

- Total spent
- Remaining budget
- Daily average spend
- Top category

Charts (selected month):

- Doughnut: spend by category
- Line: daily spend trend

### Data Portability

- Export CSV (expenses)
- Export JSON backup (full data)
- Import JSON backup (full restore, with validation + migrations)
- Optional: import CSV (expenses)

## CSV Export Format (MVP)

Columns (UTF-8, comma-separated, quotes escaped):

- `date` (YYYY-MM-DD)
- `category` (category name)
- `amount` (decimal string in selected currency; source of truth remains cents in app)
- `note`

## JSON Backup Format (MVP)

Export the full `AppDataV1` object (including `version`).

On import:

- Validate basic shape
- Check version
- Run migrations if needed
- Replace current state only after user confirmation

## Target Folder Structure

Implementers should converge on this structure (or a close variant):

```
src/
  app/
    App.tsx
    providers/
      AppProvider.tsx
  components/
    layout/
      AppShell.tsx
      TopBar.tsx
      PageContainer.tsx
    ui/
      Button.tsx
      Input.tsx
      Select.tsx
      Modal.tsx
      Card.tsx
      Toast.tsx
    expenses/
      ExpenseForm.tsx
      ExpenseTable.tsx
      ExpenseRow.tsx
      ExpenseFilters.tsx
    budgets/
      BudgetForm.tsx
      BudgetSummary.tsx
    charts/
      SpendByCategoryChart.tsx
      SpendOverTimeChart.tsx
      chartConfig.ts
  data/
    defaults/
      categories.ts
      seed.ts
    storage/
      storage.ts
      serialize.ts
    migrations/
      index.ts
      v0_to_v1.ts
  domain/
    money.ts
    date.ts
    csv.ts
    ids.ts
    selectors.ts
  styles/
    tailwind.css
  main.tsx
  index.css
```

If routing is added, prefer `react-router-dom` and create `src/pages/` and `src/app/routes.tsx`.

## Tailwind CSS v4 (No Config File)

- Use `src/styles/tailwind.css` as the Tailwind entry and define tokens using `@theme`.
- Prefer a small, consistent token set (surface/text/muted/border/accent, radii).
- Do not add `tailwind.config.js`.

## Charts (Chart.js)

- Centralize defaults and formatting in `src/components/charts/chartConfig.ts`.
- Chart components accept normalized inputs:
  - Doughnut: `{ label, valueCents }[]`
  - Line: `{ dateISO, valueCents }[]`
- Use `useMemo` for datasets/options; avoid rerenders unless month/data changes.

## Derived Data (Selectors)

Keep calculations in selectors (e.g. `src/domain/selectors.ts`):

- `getExpensesForMonth(state, month)`
- `getTotalSpentForMonth(state, month)`
- `getSpendByCategoryForMonth(state, month)`
- `getDailySpendSeriesForMonth(state, month)`
- `getRemainingBudget(state, month)`

## Validation Rules

- Amount: required, > 0
- Date: required, valid `YYYY-MM-DD`
- Category: required
- Budgets: optional, but if set must be >= 0

Money helpers:

- Input: user types decimal string
- Convert: `toCents()`
- Display: `formatMoney()`

## Accessibility & UX

- Label all form inputs
- Modal: keyboard accessible; focus trap if feasible
- Clear privacy copy:
  - “This app stores your data in your browser (localStorage).”
  - “No account required. No server storage.”
  - “Use Export Backup if you want to keep a copy.”

## Quality Bar

- Prefer TypeScript
- Add basic unit tests for:
  - money conversions (`money.ts`)
  - date helpers (`date.ts`)
  - CSV export (`csv.ts`)

## Phase 2 Hook: Storage Interface

Keep storage behind an interface so later we can swap engines.

```ts
export interface StorageEngine {
  load(): AppDataV1;
  save(data: AppDataV1): void;
  // Future: sync(), signIn(), etc.
}
```

MVP implementation: `LocalStorageEngine`.

## Agent Workflow (When Making Changes)

- Do not introduce any backend calls, accounts, or server-side storage for MVP.
- Keep schema versioning intact; any schema change must include a migration.
- Any new derived numbers should live in selectors, not inside UI components.
- When changing export/import formats, update tests and add explicit validation.
- Avoid adding large dependencies unless clearly necessary for MVP.

