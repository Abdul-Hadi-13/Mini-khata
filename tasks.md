# tasks.md: small steps in order

- [ ] Task 1 (R3): In logic.js, write createKhata(savedData) with empty data, addCustomer (valid case only), getBalance and getData. Check: tests.html loads with no console errors, and the "Add customer" step inside the tests works.
- [ ] Task 2 (R1, R6): Add the R1 checks to addCustomer: name not empty, phone not empty, limit a whole number above 0, phone not already used. Check: T3 turns green; empty name, limit 0 and limit 1.5 return `{ ok: false, error }`.
- [ ] Task 3 (R2, R6): Write isWholeAmount and addUdhaar (customer exists, amount valid). Check: T1 and T4 turn green.
- [ ] Task 4 (R4, R6): Add the limit check to addUdhaar. Check: T5 (exactly at limit) and T6 (Rs 1 above, balance unchanged) turn green.
- [ ] Task 5 (R3, R5, R6): Write addPayment with the amount check and the "not more than balance" check. Check: T2, T7 and T8 turn green, so all 8 tests are green.
- [ ] Task 6 (R3, R6): Build index.html and ui.js without saving yet: forms, customer table with balances, message area. Check: all 4 features work by hand, and a refused action shows a clear message and the table stays the same.
- [ ] Task 7 (R7): In ui.js add saveData and loadData with localStorage, and pass the saved data to createKhata(savedData). Check: add a customer and udhaar, refresh the page, and everything is still there. Then corrupt the saved data by hand (in DevTools set localStorage `miniKhata` to `{oops}`) and refresh: the page starts empty and shows one warning, and does not crash.
- [ ] Task 8 (R1 to R7): Final review. Check: all 8 tests green, every rule R1 to R7 can be pointed to in logic.js and in a test or manual check, and the spec edge cases were tried by hand.