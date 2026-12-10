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
- Spaces around a phone number are ignored when comparing (R1).
- Two customers with the same name but different phones are allowed (R1).
- Udhaar or payment for a phone number that is not a customer is refused with a clear message (R6).
- Udhaar on customer A must not change the balance of customer B (R3).
- A refused action must not change the balance, the customer list or the saved data (R6).


## Not included
- Login
- Online payment
- SMS
- Editing or deleting a customer

## Change log
- Version 1: first version
