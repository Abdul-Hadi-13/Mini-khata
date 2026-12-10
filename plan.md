# plan.md: HOW we will build it

## Files
- `logic.js`: the rules only (R1 to R8). One function, `createKhata(savedData)`. It does not touch the page or localStorage.
- `ui.js`: connects the page to logic.js. It reads the form inputs, converts amounts to numbers, calls logic.js, shows messages, redraws the customer table, handles search/total/history, deletes a transaction or a customer after confirmation, clears all data after confirmation, and saves/loads data with localStorage (R7).
- `index.html`: the page layout only: add-customer form, udhaar/payment forms (with date fields), search box, total outstanding, customer table, history panel with a Delete button on each row and a Delete customer button, clear-all button, message area. Loads logic.js then ui.js with normal script tags (not type="module").
- `tests.js`: the 8 given tests (T1 to T8) as the regression set. Only their phone values were updated to valid 11-digit Pakistani numbers for R1; the rules they check are unchanged. Our own tests (T9 to T17) are at the bottom.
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

- Balances are NOT saved. They are always calculated from transactions (R3).
- Money is whole rupees (integers). No decimals.
- `limit` is a whole number above 0, or `null` when the customer has no limit (R1, R4).
- Every transaction has a numeric `id`. On load, any saved transaction without an `id` gets one, so old saved data still works. `deleteTransaction` uses this `id`.
- `date` is stored exactly as received; logic.js never parses or rejects dates. It only compares `yyyy-mm-dd` strings when applying R8 (R3, R8).
- `getData()` returns a copy of the two lists, including transaction `id`s, so the caller cannot change the khata by editing the returned arrays (R3, R7).
- Saving (R7): ui.js saves the result of `getData()` as JSON in localStorage
 (key `miniKhata`) after every accepted action and after a confirmed clear-all. On page load, `loadData()` reads the JSON and checks the shape itself (an object with `customers` and `transactions` lists) before passing it to `createKhata(savedData)`. logic.js cannot show messages, so ui.js owns this check: if reading or parsing throws, or the shape is wrong, ui.js starts empty and shows the one warning (R6, R7).
- `createKhata()` with no argument starts empty. This is why every test gets a clean khata.

## Functions
(Names come from tests.js and AGENTS.md.)
- `createKhata(savedData)`: returns the khata object. If savedData is given, it starts from that data (R7); otherwise it starts empty.
- `isValidName(name)`: true only if the trimmed name is 1 to 50 characters (R1), contains at least one letter, and has only letters, spaces, dots, apostrophes and hyphens (R1). Lives in logic.js.
- `isValidPakPhone(phone)`: true only for exactly 11 digits that start with 03 and contain digits only, for example `03001234567` (R1). Lives in logic.js.
- `cleanPhone(p)`: trims spaces at the ends only, so `" 03001234567 "` becomes `03001234567` (R1). Used by addCustomer, addUdhaar, addPayment, getBalance and the delete functions.
- `isWholeAmount(x)`: true only for a whole number above 0 (R2).
- `isISODate(s)`: true only for a `yyyy-mm-dd` string; used only to compare dates for R8, never to reject a stored date.
- `firstUdhaarDate(phone)`: the earliest valid `yyyy-mm-dd` udhaar date recorded for that customer, or `null` (R8).
- `addCustomer({ name, phone, limit })` order: trim name and phone → name (R1) → phone (R1) → limit (R1) → duplicate phone (R1) → save (R6). A limit of `undefined`, `null` or blank is saved as `null`; otherwise it must be a whole number above 0.
- `addUdhaar(phone, amount, date)` order: customer exists? (unknown → "Customer not found.") → amount valid (R2) → if the customer has a limit, balance + amount not above the limit (R4) → save in memory with a new `id` (R6). The date is stored exactly as given.
- `addPayment(phone, amount, date)` order: customer exists? (unknown → "Customer not found.") → amount valid (R2) → amount not more than the balance (R5) → date not before the customer's first udhaar date (R8) → save in memory with a new `id` (R6). The date is stored exactly as given.
- `getBalance(phone)`: total udhaar minus total payments for that phone; 0 for an unknown phone (R3).
- `getData()`: returns a copy of the customers and transactions, so ui.js can save them and draw the table/history (R3, R7).
- `deleteTransaction(id)`: removes one transaction by its numeric `id`, returns `{ ok: true }` or `{ ok: false, error: "Transaction not found." }` (F9, R6).
- `deleteCustomer(phone)`: removes the customer and all of that customer's transactions, returns `{ ok: true }` or `{ ok: false, error: "Customer not found." }` (F10, R6).
- `clearAll()`: clears customers and transactions in memory and returns `{ ok: true }` (F8, R7). ui.js asks for confirmation first and then saves.
- In ui.js: `loadData()`, `saveData()`, `showMessage(text, isError)`, `askConfirm(question)`, `drawTable()`, `drawCustomerOptions()`, `drawHistory()`, `deleteOneTransaction(id)`, `todayISO()` (yyyy-mm-dd from the local clock), and the button handlers.
- The udhaar and payment forms use a `<select>` dropdown of customers (name + phone); the option value is the phone, and the dropdown is rebuilt after every accepted add (F2, F3). Each has a date input defaulted to `todayISO()`; ui.js refuses an empty date with a clear message before calling logic (R6).
- The add-customer limit box passes `null` when blank (after trim). Do NOT use `Number("")`, because it returns 0 and 0 is refused. The table shows "No limit" when the limit is `null` (R1, F4). `maxlength="50"` on the name input is only a convenience; the rule lives in logic.js.
- Search/filter: a text input filters displayed customers by name or phone (case-insensitive, simple `includes` on trimmed search text). It does not change saved data (F6).
- Total outstanding: sum of `getBalance(phone)` for all customers, shown above the table and recalculated on every redraw. It is not affected by the search filter (F7).
- History: clicking a customer's name opens a panel with that customer's transactions only (type, amount, date, in recorded order). Each row has a Delete button with confirmation (F5, F9). The panel also has a Delete customer button with confirmation (F10).
- `loadData()` and `saveData()` are wrapped in `try/catch`. A single "warning shown" flag means the one warning appears once, not on every action (R7).
- Table rows are built with `textContent`, never `innerHTML`, and show name, phone, limit (`No limit` when null), balance in insertion order (F4).

Every add-function returns `{ ok: true }` or `{ ok: false, error: "clear message" }`.
The field must be called `error`, because test-tool.js checks `r.error`.
Rule for every action: check everything first, change data only at the end (R6).
ui.js saves only when `ok` is true and redraws after every accepted add, delete, clear-all or confirmed change, so a refused action changes nothing (R6).

## How we will test
- Open tests.html. The 8 given tests should pass with their updated 11-digit phone numbers.
- After each task, refresh tests.html and see which tests turned green.
- T1, T2, T8 → R3. T3 → R1. T4 → R2. T5, T6 → R4 (and R6). T7 → R5.
- Our tests (T9 to T17) go at the bottom of tests.js:
  - T9 (R1): bad phones (10 digits, not starting with 03, dash inside, letter inside) are refused.
  - T10 (R1): a name with no letter or longer than 50 characters is refused.
  - T11 (R1, R4): a customer with no limit is accepted and can take any valid udhaar.
  - T12 (F8): `clearAll()` empties customers and transactions.
  - T13 (R8): a payment before the first udhaar is refused; the same date is accepted.
  - T14 (R8): a later udhaar does not move the first udhaar date.
  - T15 (F9): `deleteTransaction(id)` removes one transaction and recalculates the balance.
  - T16 (F10): `deleteCustomer(phone)` removes only that customer and their transactions.
  - T17 (F9, R7): old saved transactions without ids get ids and can be deleted.
- Manual checks (the tests cannot check these):
  - Add a customer and udhaar on the page, refresh: data is still there (R7).
  - Try a refused action: a clear message appears and the table does not change (R6).
  - Bad phones like `0300123456`, `04001234567`, `0300-1234567` are refused (R1).
  - Empty limit is accepted and the table shows `No limit`; that customer can take udhaar above any cap (R1, R4).
  - Date fields default to today; an empty date is refused by the page (R3, R6).
  - A payment before the first udhaar date is refused; a payment on the same date is accepted (R8).
  - Search filters by name/phone and clearing it restores the full list; the total stays the same (F6, F7).
  - History shows only the selected customer's rows; Delete asks first and cancel changes nothing (F5, F9).
  - Delete customer asks first and removes only that customer; cancel changes nothing (F10).
  - "Clear all data" asks for confirmation; cancel keeps data; confirm empties page and storage (F8, R7).
  - Corrupt the saved JSON in DevTools and refresh: the page starts empty, shows one warning, and does not crash (R7).
