# spec.md: WHAT we are building

## Goal
A simple single page where the shop owner records customers, udhaar and
payments, and always sees the correct balance for each customer. It must
replace the paper khata and remove calculation mistakes.

## Features
- F1: Add a customer (name, phone, udhaar limit)
- F2: Add udhaar to a customer
- F3: Receive a payment from a customer
- F4: Show every customer with their balance


## Rules
- R1: A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0). Two customers cannot have the same phone number.
- R2: Udhaar and payment amounts are whole rupees, more than 0.
- R3: Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4: New udhaar cannot take the balance above the limit. Exactly at the limit is allowed.
- R5: A payment cannot be more than the balance.
- R6: If something is refused, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.

## Details agreed with the client
- Phone numbers are compared after trimming spaces at the ends only. Inner spaces and
  dashes are kept, so "0300 1234" and "03001234" are different phones (R1).
- Customer names are trimmed before saving: "  Ahmed  " is saved as "Ahmed" (R1).
- getBalance(phone) returns 0 when the phone is not a customer (R3).
- Udhaar or payment on an unknown phone is refused with the message "Customer not found." (R6).
- Dates are stored exactly as given. logic.js does not validate the date. The page has no date field and sends today's date as yyyy-mm-dd from the local clock (R3).
- The customer table shows four columns: name, phone, limit, balance, in the order the
  customers were added. No history, totals, search or sort (F4).
- The udhaar and payment forms choose the customer from a dropdown of name + phone; the
  phone is what is passed to logic.js (F2, F3).

## Edge cases
- Udhaar that brings the balance exactly to the limit is accepted (R4).
- Udhaar Rs 1 above the limit is refused and the balance stays the same (R4, R6).
- Payment exactly equal to the balance is accepted, and the balance becomes 0 (R5).
- Payment when the balance is 0 is refused (R5).
- Amount 0 and negative amounts (like -100) are refused (R2).
- Decimal amounts (10.5) and text ("abc", empty) are refused (R2).
- Limit 0, a negative limit or a decimal limit is refused (R1).
- A name with only spaces is refused (R1).
- A missing phone is refused (R1).
- Same phone number twice is refused, even if the name is different (R1).
- Spaces at the ends of a phone number are ignored when comparing (R1).
- Two customers with the same name but different phones are allowed (R1).
- Udhaar or payment for a phone number that is not a customer is refused with a clear message (R6).
- Udhaar on customer A must not change the balance of customer B (R3).
- A refused action must not change the balance, the customer list or the saved data (R6).
- localStorage is blocked (private mode, quota or security error) or the saved JSON is
  corrupted: the page starts empty and shows one warning message. It must not crash (R7).
- Saved data with the wrong shape (for example not an object, or customers not a list) is
  treated like corrupted data: start empty, one warning (R7).


## Not included
- Login
- Online payment
- SMS
- Editing or deleting a customer

## Change log
- Version 1: first version
