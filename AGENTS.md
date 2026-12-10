# AGENTS.md: rules for AI in this project

## How we work
- Read spec.md, plan.md and tasks.md before any work.
- Do not write app code until these three files are filled in.
- Do one task at a time. Stop after each task so I can check it.
- If a rule is missing or unclear, ask me. Do not guess.
- When a rule changes, update spec.md, plan.md and tasks.md before the code.

## Tech rules
- Use only HTML, CSS and JavaScript. Do not install anything. No build step.
- index.html: the page. Create ui.js for the buttons and for saving data with localStorage.
- logic.js: the rules only. It must not touch the page or localStorage.
- Load the files with normal script tags, not type="module".
- Do not change test-tool.js or tests.html.
- Do not change the given tests T1 to T8 in tests.js, except for the phone numbers when a client rule change requires it (Version 2). Never weaken a rule to make a test pass, and never delete a test. New tests go at the bottom of tests.js.

## Function names in logic.js (the tests use these names)
- `createKhata(savedData)` returns an object with the functions below. `savedData` is optional.
- `addCustomer({ name, phone, limit })` — `limit` may be omitted / null / "" to mean no limit.
- `addUdhaar(phone, amount, date)` (date looks like "2026-12-09"; date is stored as received)
- `addPayment(phone, amount, date)` (date is stored as received)
- `getBalance(phone)` returns a number
- `getData()` returns the data to save; each transaction includes a numeric `id`
- `deleteTransaction(id)` returns `{ ok: true }` or `{ ok: false, error: "clear message" }` (Version 2)
- `deleteCustomer(phone)` returns `{ ok: true }` or `{ ok: false, error: "clear message" }` (Version 2)
- `clearAll()` clears all customers and transactions and returns `{ ok: true }` (Version 2)
- The three "add" functions return `{ ok: true }` or `{ ok: false, error: "clear message" }`

## My rules (add 3 to 5 of your own)
- Before writing code, say which task and which rule numbers (R1 to R8) you are working on.
- Put a short comment with the rule number (for example `// R4`) next to the code that enforces it.
- Only change the files that the current task needs. If you must change another file, tell me which one and why before you do it.
- If a test fails, fix the code, never the test. If you think a test is wrong, tell me and wait.
- After each task, tell me which tests should turn green and how I can check it by hand. Do not tick the task yourself.
