# Inventory Management System Frontend – Step-by-Step Guide

This document explains how the Angular frontend is structured and what happens from app startup to key user flows (transactions, details, profile, dashboard). It maps UI elements to files and API endpoints so you can trace behavior end to end.

Last updated: 2025-10-26

---

## 1) Project anatomy

- Framework: Angular 20 (standalone components)
- Entry points
  - `src/main.ts`: bootstraps the standalone `App` with `appConfig`
  - `src/app/app.ts`: root component with header/nav and router outlet
  - `src/app/app.config.ts`: provides router, HttpClient, zone config
  - `src/app/app.routes.ts`: route table (paths → components)
- API layer
  - `src/app/service/api.ts`: ApiService wrapping all HTTP calls
  - Proxy: `ng serve --proxy-config proxy.conf.json` maps `/api` → backend
- Pages/components (selected)
  - Auth: `login`, `register`
  - Catalog: `category`, `supplier`, `add-edit-supplier`, `product`, `add-edit-product`
  - Inventory ops: `purchase`, `sell`
  - Transactions: `transaction` (list), `transaction-details` (detail)
  - User: `profile`
  - Analytics: `dashboard` (ngx-charts)
  - Reusable: `pagination`

---

## 2) App startup flow

1. Browser loads `index.html` which references `main.ts` bundle.
2. `main.ts` calls `bootstrapApplication(App, appConfig)`.
3. `appConfig` sets up:
   - `provideRouter(routes)` – registers routes from `app.routes.ts`
   - `provideHttpClient()` – enables HttpClient in services/components
   - `provideZoneChangeDetection({ eventCoalescing: true })` – perf
4. `App` renders `app.html`, which includes the main layout and `<router-outlet>`.
5. The router resolves the current URL to a component and renders it.

Files:
- `src/main.ts`
- `src/app/app.config.ts`
- `src/app/app.ts`
- `src/app/app.html`

---

## 3) Routing map (guards where applied)

Defined in `src/app/app.routes.ts`:

- `/login` → `LoginComponent`
- `/register` → `RegisterComponent`
- `/category` → `CategoryComponent` (guarded, admin)
- `/supplier` → `Supplier` (guarded, admin)
- `/edit-supplier/:supplierId` → `AddEditSupplier` (guarded, admin)
- `/add-supplier` → `AddEditSupplier` (guarded, admin)
- `/product` → `Product` (guarded, admin)
- `/edit-product/:productId` → `AddEditProduct` (guarded, admin)
- `/add-product` → `AddEditProduct` (guarded, admin)
- `/purchase` → `Purchase` (guarded)
- `/sell` → `Sell` (guarded)
- `/transaction` → `Transaction` (guarded)
- `/transaction/:transactionId` → `TransactionDetails` (guarded)
- `/profile` → `Profile` (guarded)
- `/dashboard` → `Dashboard` (guarded)
- Redirects: `"" → /login`, `** → /dashboard`

Guard logic lives in `src/app/service/guard.ts` and typically checks token/role via `ApiService`.

---

## 4) Authentication basics

Storage managed by `ApiService` (`src/app/service/api.ts`):
- Token and role are AES-encrypted in `localStorage` using `crypto-js`.
- `isAuthenticated()`, `isAdmin()`, `isStrictAdmin()` expose auth state.
- `logout()` clears auth and emits an event; the app navigates to `/login`.

Login/Register flows use `/auth/login` and `/auth/register` endpoints via `ApiService`.

---

## 5) HTTP and proxy

- Base URL: `ApiService.BASE_URL = '/api'`.
- Angular dev server uses `proxy.conf.json` so requests to `/api/...` are forwarded to the backend (e.g., `http://localhost:5050`).
- All endpoints add `Authorization: Bearer <token>` and `Accept: application/json` headers.

---

## 6) Transactions list – step by step

File: `src/app/transaction/transaction.ts` + `transaction.html`

- On init, `loadTransactions()` calls `ApiService.getAllTransactions(searchText)`.
- Response shape expected: `{ transactions: [...] }`.
- The component stores a master list (`allTransactions`) and derives the paged list (`transactions`) via `applyFilterAndPaginate()`.
- Search:
  - `searchInput` is bound to a text input.
  - `handleSearch()` assigns `valueToSearch = searchInput`, resets to page 1, and filters locally for fast UX.
  - Filter checks: `description`, `transactionType`, `status`, and `id`.
- Pagination:
  - Uses `Pagination` standalone component.
  - `itemsPerPage = 7`, computes `totalPages`, and slices the list for the current page.
- Date handling:
  - `formatTransactionDate(tr)` robustly tries `createdAt`, `createdDate`, `date`, `timestamp`, `created_on`, `createdOn`.
  - Supports Date objects, epoch millis, ISO strings, dd/MM/yyyy, etc.; else shows raw string or `-`.
  - `hasDateField` toggles the DATE column visibility based on presence in current list.
- Navigation:
  - `navigateToTransactionDetails(id)` routes to `/transaction/:id`.

Common pitfalls handled:
- Backend ignoring `searchText` parameter → local filtering ensures UX still works.
- Mixed date formats → robust formatter prevents broken displays.

---

## 7) Transaction details – step by step

Files: `src/app/transaction-details/transaction-details.ts/html/css`

- Route param `transactionId` is read in the component.
- Loads details via `ApiService.getTransactionById(id)`.
- Template shows:
  - Header with badges (transaction type, status)
  - Metrics chips (ID, Date, Totals)
  - Product/items table and customer/supplier info
  - Back button navigates to `/transaction`
- Styles are themed (cards with accent strip, gradients, hover effects) and responsive.

---

## 8) Profile – step by step

Files: `src/app/profile/profile.ts/html/css`

- Calls `ApiService.getLoggedInUserInfo()` on init.
- To handle non-JSON backend responses, it requests `responseType: 'text'` and:
  1) Attempts `JSON.parse`.
  2) If parse fails, tries a regex extraction for `name`, `email`, `phoneNumber`, `role` from the raw string.
  3) If still not found, shows the raw text in a message.
- UI shows an avatar circle with the user initial (computed in TS as `userInitial`) and a greeting.
- Info grid shows Name, Email, Phone Number, Role (role styled as a badge).
- Styles match the app’s teal/blue theme and have subtle background overlays.

Note: Once backend returns clean JSON consistently, you can simplify the code by removing the text/regex fallback.

---

## 9) Dashboard (charts) – step by step

Files: `src/app/dashboard/dashboard.ts/html/css`

- Uses `@swimlane/ngx-charts` to show:
  - Bar chart of transaction counts by type
  - Pie chart of total transaction amount by type
  - Bar chart of daily totals for a selected month/year
- On init:
  - `loadTransactions()` → `ApiService.getAllTransactions('')`
  - Builds `transactionTypeData` and `transactionAmountData` from `transactions` via `processChartData()`
- Monthly chart:
  - Select month/year (dropdowns bound with `ngModel`)
  - `loadMonthlyData()` → `ApiService.getTransactionByMonthAndYear(month, year)`
  - Aggregates totals per day using `createdAt`, creates `monthlyTransactionData` via `processMonthlyData()`
- Themed CSS for clean layout; controls are centered; charts wrapped in card-like blocks.

---

## 10) Other pages

- Products/Suppliers/Add-Edit
  - CRUD calls via `ApiService` endpoints like `/products/*`, `/supplier/*`
  - Add/Edit forms handle images (products) and basic input validation
- Purchase/Sell
  - Post to `/transactions/purchase` and `/transactions/sell`
  - Then navigate or show messages upon success
- Category
  - Manage categories via `/category/*`

---

## 11) Reusable pieces

- `Pagination` component – reusable, standalone; parent provides `currentPage`, `totalPages`, and handles `(pageChange)` to fetch/slice.
- Route Guard (`service/guard.ts`) – checks auth and admin flags via `ApiService` methods.

---

## 12) Theming and styles

- Page-specific CSS lives next to each component: `*.css`
- Common theme uses teal/blue accents (gradients, soft shadows, subtle backgrounds).
- Dashboard and Profile have card-like blocks and responsive typography.

---

## 13) Development workflow

- Start dev server: `npm start` (uses proxy)
- Run tests: `npm test`
- Build for prod: `npm run build`

Troubleshooting:
- If port 4200 is in use, the CLI prompts to use a different port.
- If you see JSON parse errors for `/api/users/current`, it’s handled gracefully by Profile; fix backend to return clean JSON when possible.
- `crypto-js` shows a CommonJS warning; it’s safe but may reduce optimization. Consider an ESM alternative if needed.

---

## 14) Data flow examples

### A) Viewing transactions
1. Navigate to `/transaction` → `Transaction` component loads.
2. `loadTransactions()` calls `GET /api/transactions/all`.
3. Response `{ transactions: [...] }` stored in `allTransactions`.
4. `applyFilterAndPaginate()` derives current page `transactions` and `totalPages`.
5. Table renders; DATE column uses `formatTransactionDate(tr)`.
6. Search updates `valueToSearch`, re-applies filter/pagination.
7. Clicking Details calls `navigateToTransactionDetails(id)` → router to `/transaction/:id`.

### B) Viewing transaction details
1. Route `:transactionId` read by `TransactionDetails`.
2. Calls `GET /api/transactions/{id}`.
3. Shows summary metrics, status badge, items, and info blocks.
4. Back button navigates to `/transaction`.

### C) Profile loading
1. `/profile` loads `Profile`.
2. Calls `GET /api/users/current` with token.
3. Tries to parse JSON; falls back to regex extraction if response is non-JSON.
4. Displays avatar initial and user fields; shows message if unavailable.

### D) Dashboard monthly chart
1. `/dashboard` loads `Dashboard`.
2. On init, loads all transactions and builds type/amount charts.
3. User selects Month/Year.
4. Calls `GET /api/transactions/by-month-year?month={m}&year={y}`.
5. Aggregates totals by day (via `createdAt`) and renders the bar chart.

---

## 15) Known caveats and next steps

- Profile endpoint sometimes returns non-JSON. Prefer DTOs and `application/json` responses to remove the text/regex fallback.
- Transaction list assumes response `{ transactions: [...] }`. If backend returns a plain array, adjust to use `Array.isArray(response) ? response : response.transactions`.
- `crypto-js` emits a CommonJS optimization warning. Optional: replace with an ESM-friendly lib or configure allowed CommonJS deps.
- Consider extracting theme colors to CSS variables and providing light/pink/teal theme toggles.

---

## 16) Exporting this guide to PDF

Option A (VS Code):
- Open this file in VS Code.
- Right-click → "Open Preview" (Markdown).
- Use the preview’s menu or your system print dialog to "Print" and choose "Save as PDF".

Option B (HTML print):
- If you prefer, I can generate a `docs/frontend-overview.html` with print-friendly styles; open it in a browser and print to PDF.

---

If you want me to add screenshots, data flow diagrams, or a printable HTML now, tell me and I’ll generate it.