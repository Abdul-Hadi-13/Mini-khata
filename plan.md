# plan.md: HOW we will build it

## Files
- `logic.js`: the rules only (R1 to R6). One function, `createKhata(savedData)`. It does not touch the page or localStorage.
- `ui.js`: connects the page to logic.js. It reads the form inputs, converts amounts to numbers, calls logic.js, shows messages, redraws the customer table, and saves/loads data with localStorage (R7).
- `index.html`: the page layout only: add-customer form, udhaar/payment form, customer table, message area. Loads logic.js then ui.js with normal script tags (not type="module").
- `tests.js`: the 8 given tests (T1 to T8). Not changed. Our own tests go at the bottom.
- `tests.html`: runs the tests in the browser. Provided.
- `test-tool.js`: test helpers. Provided, not changed.
- `spec.md`, `plan.md`, `tasks.md`, `client-brief.md`, `AGENTS.md`: documents.

## Data
logic.js keeps one object with two lists. Customers are found by phone.

{
  "customers": [
    { "name": "Ahmed", "phone": "0300-1", "limit": 5000 }
  ],
  "transactions": [
    { "phone": "0300-1", "type": "udhaar",  "amount": 1500, "date": "2026-12-01" },
    { "phone": "0300-1", "type": "payment", "amount": 500,  "date": "2026-12-02" }
  ]
}

- Balances are NOT saved. They are always calculated from transactions (R3).
- Money is whole rupees (integers). No decimals.
- `date` is stored exactly as received; logic.js never validates or parses it (R3).
- `getData()` returns a copy of the customers and transactions, so the caller cannot change the khata by editing the returned arrays (R3, R7).
- Saving (R7): ui.js saves the result of `getData()` as JSON in localStorage (key `miniKhata`) after every accepted action. On page load, `loadData()` reads the JSON and checks the shape itself (an object with `customers` and `transactions` lists) before passing it to `createKhata(savedData)`. logic.js cannot show messages, so ui.js owns this check: if reading or parsing throws, or the shape is wrong, ui.js starts empty and shows the one warning (R6, R7).
- `createKhata()` with no argument starts empty. This is why every test gets a clean khata.

## Functions
(Names come from tests.js and AGENTS.md.)
- `createKhata(savedData)`: returns the khata object. If savedData is given, it starts from that data (R7). If savedData is missing or `null`, it starts empty and shows no message (R7).
- `addCustomer({ name, phone, limit })`: trims the name first, then checks name, phone, limit, duplicate phone (R1, R6)
- `addUdhaar(phone, amount, date)`: customer exists? (unknown phone → "Customer not found.") → amount valid (R2) → balance + amount not above limit (R4) → save in memory (R6)
- `addPayment(phone, amount, date)`: customer exists? (unknown phone → "Customer not found.") → amount valid (R2) → amount not more than balance (R5) → save in memory (R6)
- `getBalance(phone)`: total udhaar minus total payments for that phone; returns 0 for an unknown phone (R3)
- `getData()`: returns a copy of the customers and transactions, so ui.js can save them and draw the table (R3, R7)
- Helpers inside logic.js: `cleanPhone(p)` (trim spaces at the ends only, R1), `isWholeAmount(x)` (whole number above 0, R2)
- In ui.js: `loadData()`, `saveData()`, `showMessage(text, isError)`, `drawTable()`, `todayISO()` (yyyy-mm-dd from the local clock), and the button handlers.
- The udhaar and payment forms use a `<select>` dropdown of customers (name + phone); the option value is the phone, and the dropdown is rebuilt after every accepted add (F2, F3). There is no date field; ui.js passes `todayISO()` as the date (R3).
- `loadData()` and `saveData()` are wrapped in `try/catch`. A single "warning shown" flag means the one warning appears once, not on every action (R7).
- Table rows are built with `textContent`, never `innerHTML`, and show name, phone, limit, balance in insertion order (F4).

Every add-function returns `{ ok: true }` or `{ ok: false, error: "clear message" }`.
The field must be called `error`, because test-tool.js checks `r.error`.
Rule for every action: check everything first, change data only at the end (R6).
ui.js saves only when `ok` is true, so a refused action changes nothing (R6).

## How we will test
- Open tests.html. At the start all 8 are red.
- After each task, refresh tests.html and see which tests turned green.
- T1, T2, T8 → R3. T3 → R1. T4 → R2. T5, T6 → R4 (and R6). T7 → R5.
- Manual checks (the tests cannot check these):
  - Add a customer and udhaar on the page, refresh: data is still there (R7).
  - Try a refused action: a clear message appears and the table does not change (R6).
  - Try the edge cases from spec.md (payment equal to balance, name with only spaces, unknown phone, amount 10.5).
  - Break the saved data by hand in DevTools and refresh: the page starts empty and shows one warning, no crash (R7).
- Our own tests (T9 and later) go at the bottom of tests.js after any client change.