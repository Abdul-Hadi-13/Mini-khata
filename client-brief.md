# Client brief: Mini Khata

“I own a small shop in Karachi. I write udhaar in a paper khata, and I make mistakes. I want a simple page that shows who owes me how much.”

## Features
- Add a customer (name, phone, udhaar limit)
- Add udhaar
- Receive a payment
- Show every customer with their balance

## Rules
- R1: A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0). Two customers cannot have the same phone number.
- R2: Udhaar and payment amounts are whole rupees, more than 0.
- R3: Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4: New udhaar cannot take the balance above the limit. Exactly at the limit is allowed.
- R5: A payment cannot be more than the balance.
- R6: If something is refused, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.

## Not included
- Login, online payment, SMS.

## Client updates after Version 1
- The udhaar limit is now optional. Empty means "no limit".
- A phone number must be a Pakistani mobile number: 11 digits, starts with 03, digits only.
- A name must be 1 to 50 characters and contain at least one letter.
- Udhaar and payment entries have a date (yyyy-mm-dd). A payment cannot be dated before that customer's first udhaar (R8).
- The history shows each customer's entries, and the shopkeeper can delete one transaction or one customer (with all of that customer's transactions), after a confirmation.
- Search by name or phone, see the total outstanding at the top, and clear all data with a confirmation.
