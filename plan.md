# plan.md: HOW we will build it

## Files
- `logic.js`: the rules only (R1 to R8). One function, `createKhata(savedData)`. It does not touch the page or localStorage.
- `ui.js`: connects the page to logic.js. It reads the form inputs, converts amounts to numbers, calls logic.js, shows messages, redraws the customer table, handles search/total/history/clear-all, and saves/loads data with localStorage (R7).
- `index.html`: the page layout only: add-customer form, udhaar/payment forms (with date fields), search box, total outstanding, customer table with history view, clear-all button, message area. Loads logic.js then ui.js with normal script tags (not type="module").
- `tests.js`: the 8 given tests (T1 to T8) updated to use valid 11-digit Pakistani phone numbers where needed by R1, and kept as the regression set. Our own tests (T9+) go at the bottom.
- `tests.html`: runs the tests in the browser. Provided.
- `test-tool.js`: test helpers. Provided, not changed.
- `spec.md`, `plan.md`, `tasks.md`, `client-brief.md`, `AGENTS.md`: documents.

## Data
logic.js keeps one object with two lists. Customers are found by phone.

{
  "customers": [
    { "name": "Ahmed", "phone": "03001234567", "limit": 5000 },
    { "name": "Bilal", "phone": "03009876543", "limit": null }
  ],
  "transactions": [
    { "id": 1, "phone": "03001234567", "type": "udhaar",  "amount": 1500, "date": "2026-12-01" },
    { "id": 2, "phone": "03001234567", "type": "payment", "amount": 500,  "date": "2026-12-02" }
  ]
}

- `limit` is a whole number above 0, or `null` when there is no limit (R1, R4).
- Every transaction has a numeric `id` that never repeats while the page is open. On load, any saved transaction without an `id` gets one, so old saved data still works. The delete functions use this `id`.
- Balances are NOT saved. They are always calculated from transactions (R3).
- Money is whole rupees (integers). No decimals.
- `date` is stored exactly as received; logic.js never validates or parses it (R3).
- `getData()` returns a copy of the customers and transactions, so the caller cannot change the khata by editing the returned arrays (R3, R7).
- Saving (R7): ui.js saves the result of `getData()` as JSON in localStorage (key `miniKhata`) after every accepted action and after a confirmed clear-all. On page load, `loadData()` reads the JSON and checks the shape itself (an object with `customers` and `transactions` lists) before passing it to `createKhata(savedData)`. logic.js cannot show messages, so ui.js owns this check: if reading or parsing throws, or the shape is wrong, ui.js starts empty and shows the one warning (R6, R7).
- `createKhata()` with no argument starts empty. This is why every test gets a clean khata.

## Functions
(Names come from tests.js and AGENTS.md.)
- `createKhata(savedData)`: returns the khata object. If savedData is given, it starts from that data (R7). If savedData is missing or `null`, it starts empty and shows no message (R7).
- `addCustomer({ name, phone, limit })`: trims name and phone, then checks name (1-50 chars and contains at least one letter), phone (exactly 11 digits, starts with 03, digits only), duplicate phone, and limit (optional; if present must be a whole number above 0). Stores limit as the number or `null` (R1, R6).
- `addUdhaar(phone, amount, date)`: customer exists? (unknown phone -> "Customer not found.") -> amount valid (R2) -> if customer has a limit, balance + amount not above limit (R4) -> save in memory (R6). Date stored exactly as given.
- `addPayment(phone, amount, date)`: customer exists? (unknown phone -> "Customer not found.") -> amount valid (R2) -> amount not more than balance (R5) -> date not before the customer's first udhaar date (R8) -> save in memory (R6). Date stored exactly as given.
- `getBalance(phone)`: total udhaar minus total payments for that phone; returns 0 for an unknown phone (R3).
- `getData()`: returns a copy of the customers and transactions (with their `id`), so ui.js can save them and draw the table/history (R3, R7).
- `deleteTransaction(id)`: removes one transaction by its numeric `id` and returns `{ ok: true }`, or `{ ok: false, error: "Transaction not found." }` (F9, R6).
- `deleteCustomer(phone)`: removes the customer and all of that customer's transactions, and returns `{ ok: true }`, or `{ ok: false, error: "Customer not found." }` (F10, R6).
- `clearAll()`: clears customers and transactions in memory and returns `{ ok: true }` (F8, R7). ui.js asks for confirmation first and then saves.
- Helpers inside logic.js: `cleanPhone(p)` (trim ends only, R1), `isValidPakPhone(p)` (03 + 9 digits), `isValidName(name)` (trimmed, 1-50, has a letter, safe characters), `isWholeAmount(x)` (whole number above 0, R2), `isISODate(s)` (yyyy-mm-dd, used only to compare dates for R8), `firstUdhaarDate(phone)` (R8).
- In ui.js: `loadData()`, `saveData()`, `showMessage(text, isError)`, `drawTable()`, `drawCustomerOptions()`, `drawHistory(phone)`, `todayISO()` (yyyy-mm-dd from the local clock), and the button handlers.
- The udhaar and payment forms use a `<select>` dropdown of customers (name + phone); the option value is the phone, and the dropdown is rebuilt after every accepted add (F2, F3). Each has a date input defaulted to `todayISO()`; ui.js refuses an empty date with a clear message before calling logic (R6).
- Search/filter: a text input filters displayed customers by name or phone (case-insensitive, simple `includes` on trimmed search text). It does not change saved data (F6).
- Total outstanding: `sum of getBalance(phone)` for all customers, shown above the table and recalculated on every redraw (F7).
- Clear all data: button shows a confirmation (`confirm(...)` or equivalent clear UI). On cancel do nothing. On confirm call `clearAll()`, save, redraw, and show a clear message (F8, R6, R7).
- Delete one transaction: each history row has a Delete button. ui.js asks for confirmation, then calls `deleteTransaction(id)`, saves, redraws table, total and history, and shows a message (F9, R6, R7).
- Delete one customer: the history panel has a Delete customer button. ui.js asks for confirmation, then calls `deleteCustomer(phone)`, closes the panel, saves, redraws, and shows a message (F10, R6, R7).
- `loadData()` and `saveData()` are wrapped in `try/catch`. A single "warning shown" flag means the one warning appears once, not on every action (R7).
- Table rows are built with `textContent`, never `innerHTML`, and show name, phone, limit (`No limit` when null), balance in insertion order (F4).

Every add-function returns `{ ok: true }` or `{ ok: false, error: "clear message" }`.
The field must be called `error`, because test-tool.js checks `r.error`.
Rule for every action: check everything first, change data only at the end (R6).
ui.js saves only when `ok` is true, so a refused action changes nothing (R6).

## How we will test
- Open tests.html. At the start the existing tests should still be meaningful after the phone-format update.
- After each task, refresh tests.html and see which tests turned green.
- T1, T2, T8 -> R3. T3 -> R1. T4 -> R2. T5, T6 -> R4 (and R6). T7 -> R5.
- Add T9+ for the new rules:
  - T9 (R1): phone not 11 digits / not starting with 03 / has non-digits is refused.
  - T10 (R1): name longer than 50 chars or with no letter is refused.
  - T11 (R1, R4): customer with no limit is accepted and can receive udhaar without a limit block.
  - T12 (R7/F8 logic): `clearAll()` empties customers and transactions.
  - T13 (R8): a payment dated before the first udhaar is refused, the same date is accepted.
  - T14 (R8): a later udhaar does not move the first udhaar date.
  - T15 (F9): `deleteTransaction(id)` removes one transaction and the balance is recalculated.
  - T16 (F10): `deleteCustomer(phone)` removes the customer and their transactions only.
  - T17 (F9, R7): old saved transactions without ids still work and can be deleted.
- Manual checks (the tests cannot check these):
  - Add a customer and udhaar on the page, refresh: data is still there (R7).
  - Try a refused action: a clear message appears and the table does not change (R6).
  - Phone input rejects bad formats like `0300-1`, `12345`, `031234567890` (R1).
  - Empty limit is accepted and table shows `No limit`; no-limit customer can take udhaar (R1, R4).
  - Date field defaults to today and empty date is refused by the page (R3, R6).
  - Search filters by name/phone and clearing search restores the full list (F6).
  - Total outstanding updates after every accepted action and is not changed by search (F7).
  - History view shows udhaar/payment rows with amount and date for the selected customer (F5).
  - Payment before the first udhaar date is refused; payment on the same date is accepted (R8).
  - Delete one transaction: confirm recalculates the balance; cancel changes nothing (F9).
  - Delete one customer: confirm removes the customer and their transactions; cancel changes nothing (F10).
  - "Clear all data" asks for confirmation; cancel keeps data; confirm empties page and storage (F8, R7).
  - Break the saved data by hand in DevTools and refresh: the page starts empty and shows one warning, no crash (R7).
