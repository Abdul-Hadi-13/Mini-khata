# spec.md: WHAT we are building

## Goal
A simple single page where a Pakistani shop owner records customers, udhaar and
payments, and always sees the correct balance for each customer. It must
replace the paper khata and remove calculation mistakes.
The current version is Version 2 (latest).

## Features
- F1: Add a customer (name, Pakistani mobile number, optional udhaar limit)
- F2: Add udhaar to a customer (amount and date)
- F3: Receive a payment from a customer (amount and date)
- F4: Show every customer with their balance
- F5: Show a transaction history for a customer (udhaar/payment entries with amount and date)
- F6: Search/filter the customer list by name or phone
- F7: Show total outstanding balance (sum of all customer balances)
- F8: Clear all data with confirmation
- F9: Delete one transaction (udhaar or payment) from a customer's history
- F10: Delete one customer together with all of that customer's transactions

## Rules
- R1: A customer needs a name and a Pakistani mobile phone number. The name is trimmed, must be 1 to 50 characters, must contain at least one letter (A-Z or a-z), and may contain only letters, spaces, dots, apostrophes and hyphens. The phone is trimmed, must be exactly 11 digits, must start with 03, and must contain digits only (example: 03001234567). The udhaar limit is optional: if no limit is entered, the customer has no limit; if a limit is entered, it must be a whole number above 0. Two customers cannot have the same phone number.
- R2: Udhaar and payment amounts are whole rupees, more than 0.
- R3: Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4: If a customer has an udhaar limit, new udhaar cannot take the balance above that limit. Exactly at the limit is allowed. If a customer has no limit, udhaar is not blocked by a limit.
- R5: A payment cannot be more than the balance.
- R6: If something is refused, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.
- R8: A payment date cannot be earlier than that customer's first udhaar date. The first udhaar is the earliest udhaar date recorded for that customer. A payment on the same date as the first udhaar is allowed. Later udhaar entries do not move the first udhaar date.

## Details agreed with the client
- Phone numbers are trimmed at the ends before checking. A valid phone is exactly 11 digits, starts with 03, and contains digits only (example: "03001234567"). The trimmed phone is stored and used for comparison (R1).
- Customer names are trimmed before saving: "  Ahmed  " is saved as "Ahmed". A name must be 1 to 50 characters, must contain at least one letter, and may contain only letters, spaces, dots, apostrophes and hyphens (R1).
- The udhaar limit is optional. An empty limit means no limit (stored as `null`). If a limit is entered, it must be a whole number above 0 (R1, R4).
- getBalance(phone) returns 0 when the phone is not a customer (R3).
- Udhaar or payment on an unknown phone is refused with the message "Customer not found." (R6).
- Dates are stored exactly as given. logic.js does not parse or reject a date; it only compares yyyy-mm-dd strings for R8. The udhaar and payment forms each show a date field (yyyy-mm-dd) that defaults to today's local date; an empty date is refused by the page with a clear message (R3, R6).
- R8 is checked by comparing the payment date with the earliest udhaar date of the same customer. The comparison is done only when both dates are in yyyy-mm-dd form, because the page always sends that form and logic.js does not validate dates. An udhaar date in another form is ignored when finding the first udhaar date.
- The customer table shows four columns: name, phone, limit, balance, in the order the customers were added. If a customer has no limit, the limit column shows "No limit". No totals row inside the table and no sorting (F4).
- Each customer row has a simple way to view that customer's transaction history: type (udhaar/payment), amount, and date, in the order they were recorded (F5).
- In the history panel, each transaction has a Delete button. It asks for confirmation, then removes that one transaction and recalculates the balance (F9, R6).
- In the history panel, a Delete customer button asks for confirmation, then removes the customer and all of that customer's transactions (F10, R6).
- Deleting is final. There is no undo. R4 and R5 are checked when a transaction is added; deleting a transaction only recalculates the balance (R3).
- The page shows a search/filter box that filters the customer list by name or phone (case-insensitive match). Clearing the search shows all customers again (F6).
- The page shows "Total outstanding: Rs X" for all customers (sum of balances). This total is not affected by the search filter (F7).
- The page has a "Clear all data" button. It asks for confirmation before clearing. When confirmed, all customers and transactions are removed, storage is cleared, and the page shows the empty state (F8, R7).
- The udhaar and payment forms choose the customer from a dropdown of name + phone; the phone is what is passed to logic.js (F2, F3).
- ui.js saves the data after every accepted action and after a confirmed clear-all. A refused action is never saved (R6, R7).

## Edge cases
- Udhaar that brings the balance exactly to the limit is accepted (R4).
- Udhaar Rs 1 above the limit is refused and the balance stays the same (R4, R6).
- A customer with no limit can receive udhaar of any valid amount (R2, R4).
- Payment exactly equal to the balance is accepted, and the balance becomes 0 (R5).
- Payment when the balance is 0 is refused (R5).
- Amount 0 and negative amounts (like -100) are refused (R2).
- Decimal amounts (10.5) and text ("abc", empty) are refused (R2).
- Limit 0, a negative limit or a decimal limit is refused when a limit is entered (R1).
- An empty udhaar limit is allowed and means no limit (R1).
- A name with only spaces is refused (R1).
- A name longer than 50 characters is refused (R1).
- A name with no letter characters (for example "12345" or "----") is refused (R1).
- A name with characters other than letters, spaces, dots, apostrophes and hyphens (for example "Ali123") is refused (R1).
- A missing phone is refused (R1).
- A phone that is not exactly 11 digits is refused (R1).
- A phone that does not start with 03 is refused (R1).
- A phone that contains letters, symbols, or spaces inside is refused (R1).
- Same phone number twice is refused, even if the name is different (R1).
- Spaces at the ends of a phone number are ignored when comparing (R1).
- Two customers with the same name but different phones are allowed (R1).
- Udhaar or payment for a phone number that is not a customer is refused with a clear message (R6).
- An empty date on the udhaar or payment form is refused by the page and nothing changes (R6).
- A payment dated before the first udhaar is refused (R8, R6).
- A payment dated on the same day as the first udhaar is accepted (R8).
- A payment dated after the first udhaar is accepted even if a newer udhaar has a later date (R8).
- A payment date that is not in yyyy-mm-dd form is not compared and is stored as given (R8, R3).
- Deleting a transaction that does not exist is refused with a clear message (R6).
- Deleting the last udhaar of a customer who has no payments makes the balance 0 (R3).
- Deleting an udhaar when payments are already recorded can make the balance negative; the page shows the recalculated value. The shopkeeper can delete those payments too or add a correcting udhaar (R3, F9).
- Deleting a customer removes all of that customer's transactions (F10).
- Deleting an unknown customer is refused with a clear message (R6).
- Cancelling a delete confirmation changes nothing (R6).
- Old saved transactions without an `id` get an `id` when the page loads, so they can still be deleted (F9, R7).
- Udhaar on customer A must not change the balance of customer B (R3).
- A refused action must not change the balance, the customer list or the saved data (R6).
- Clearing data asks for confirmation; cancelling the confirmation changes nothing (F8, R6).
- localStorage is blocked (private mode, quota or security error) or the saved JSON is
  corrupted: the page starts empty and shows one warning message. It must not crash (R7).
- Saved data with the wrong shape (for example not an object, or customers not a list) is
  treated like corrupted data: start empty, one warning (R7).
- If the saved file has the right top-level shape but a damaged item inside (for example a
  transaction amount saved as text), the page still loads it; item-level damage is not
  repaired (known limit, R7).

## Not included
- Login
- Online payment
- SMS
- Sharing data between devices
- Editing a customer or a transaction (deleting a transaction or a customer is covered by F9 and F10)

## Change log
- Version 1: first version. Add a customer, add udhaar, receive a payment, see each balance, and keep the data after refresh.
- Version 2 (latest): Pakistani phone format (03XXXXXXXXX, 11 digits, digits only). Name rule (1-50 characters, at least one letter, safe characters only). Udhaar limit optional. Date fields added to the udhaar and payment forms (default today, yyyy-mm-dd). R8 added: a payment cannot be dated before the customer's first udhaar. Transaction history (F5), search/filter (F6), total outstanding (F7), clear-all with confirmation (F8), delete one transaction (F9) and delete one customer with all their transactions (F10), both with confirmation. Every transaction now has an `id`, and old saved data gets ids on load.
