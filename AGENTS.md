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
- Do not change test-tool.js, tests.html or the given tests T1 to T8 in tests.js.

## Function names in logic.js (the tests use these names)
- `createKhata(savedData)` returns an object with the functions below. `savedData` is optional.
- `addCustomer({ name, phone, limit })`
- `addUdhaar(phone, amount, date)` (date looks like "2026-12-09")
- `addPayment(phone, amount, date)`
- `getBalance(phone)` returns a number
- `getData()` returns the data to save
- The three "add" functions return `{ ok: true }` or `{ ok: false, error: "clear message" }`

## My rules (add 3 to 5 of your own)
## My rules (add 3 to 5 of your own)
- Before writing code, say which task and which rule numbers (R1 to R7) you are working on.
- Put a short comment with the rule number (for example `// R4`) next to the code that enforces it.
- Only change the files that the current task needs. If you must change another file, tell me which one and why before you do it.
- If a test fails, fix the code, never the test. If you think a test is wrong, tell me and wait.
- After each task, tell me which tests should turn green and how I can check it by hand. Do not tick the task yourself.
