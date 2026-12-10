// The 8 given tests. Do not change them. Add your own at the bottom.
// Version 2: only the phone numbers were updated to the 11-digit Pakistani format (client rule change).
function shop() { const k = createKhata(); accepted(k.addCustomer({ name: "Ahmed", phone: "03001234567", limit: 5000 }), "Add customer"); return k; }

test("T1 (R3) Udhaar of 1,500 makes the balance 1,500", () => {
  const k = shop(); accepted(k.addUdhaar("03001234567", 1500, "2026-12-01")); equal(k.getBalance("03001234567"), 1500, "Balance");
});
test("T2 (R3) Payment of 500 makes the balance 1,000", () => {
  const k = shop(); k.addUdhaar("03001234567", 1500, "2026-12-01"); accepted(k.addPayment("03001234567", 500, "2026-12-02")); equal(k.getBalance("03001234567"), 1000, "Balance");
});
test("T3 (R1) The same phone number twice is refused", () => {
  const k = shop(); refused(k.addCustomer({ name: "Sara", phone: "03001234567", limit: 3000 }), "Second customer");
});
test("T4 (R2) Amounts of 0 and -100 are refused", () => {
  const k = shop(); refused(k.addUdhaar("03001234567", 0, "2026-12-01"), "Amount 0"); refused(k.addUdhaar("03001234567", -100, "2026-12-01"), "Amount -100"); equal(k.getBalance("03001234567"), 0, "Balance");
});
test("T5 (R4) Udhaar exactly up to the limit is accepted", () => {
  const k = shop(); k.addUdhaar("03001234567", 4000, "2026-12-01"); accepted(k.addUdhaar("03001234567", 1000, "2026-12-02")); equal(k.getBalance("03001234567"), 5000, "Balance");
});
test("T6 (R4, R6) Rs 1 above the limit is refused and the balance stays the same", () => {
  const k = shop(); k.addUdhaar("03001234567", 5000, "2026-12-01"); refused(k.addUdhaar("03001234567", 1, "2026-12-02")); equal(k.getBalance("03001234567"), 5000, "Balance");
});
test("T7 (R5) A payment bigger than the balance is refused", () => {
  const k = shop(); k.addUdhaar("03001234567", 1000, "2026-12-01"); refused(k.addPayment("03001234567", 1001, "2026-12-02")); equal(k.getBalance("03001234567"), 1000, "Balance");
});
test("T8 (R3) Two customers have separate balances", () => {
  const k = shop(); accepted(k.addCustomer({ name: "Sara", phone: "03009876543", limit: 3000 })); k.addUdhaar("03001234567", 700, "2026-12-01"); k.addUdhaar("03009876543", 200, "2026-12-01");
  equal(k.getBalance("03001234567"), 700, "Ahmed"); equal(k.getBalance("03009876543"), 200, "Sara");
});

// MY TESTS (Version 2: phone format, optional limit, clear all)

test("T9 (R1) Bad phone numbers are refused", () => {
  const k = createKhata();
  refused(k.addCustomer({ name: "Ali", phone: "0300123456", limit: 100 }), "10 digits");
  refused(k.addCustomer({ name: "Ali", phone: "04001234567", limit: 100 }), "not 03");
  refused(k.addCustomer({ name: "Ali", phone: "0300-1234567", limit: 100 }), "dash inside");
  refused(k.addCustomer({ name: "Ali", phone: "0300123456a", limit: 100 }), "letter inside");
});

test("T10 (R1) Bad names are refused", () => {
  const k = createKhata();
  refused(k.addCustomer({ name: "12345", phone: "03001234567", limit: 100 }), "no letter");
  refused(k.addCustomer({ name: "A".repeat(51), phone: "03009876543", limit: 100 }), "more than 50 characters");
});

test("T11 (R1, R4) A customer with no limit can take any udhaar", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Bilal", phone: "03009876543" }), "Customer without a limit");
  accepted(k.addUdhaar("03009876543", 999999, "2026-12-01"));
  equal(k.getBalance("03009876543"), 999999, "Balance");
});

test("T12 (F8) clearAll removes every customer and transaction", () => {
  const k = shop();
  accepted(k.addUdhaar("03001234567", 500, "2026-12-01"));
  accepted(k.clearAll(), "Clear all");
  equal(k.getData().customers.length, 0, "Customers");
  equal(k.getData().transactions.length, 0, "Transactions");
});

// MY TESTS (Version 3: payment date rule, delete transaction, delete customer)

test("T13 (R8) A payment dated before the first udhaar is refused", () => {
  const k = shop();
  accepted(k.addUdhaar("03001234567", 1500, "2026-10-12"));
  refused(k.addPayment("03001234567", 500, "2026-10-06"), "Payment before the first udhaar");
  equal(k.getBalance("03001234567"), 1500, "Balance after the refusal");
  accepted(k.addPayment("03001234567", 500, "2026-10-12"), "Payment on the first udhaar date");
  equal(k.getBalance("03001234567"), 1000, "Balance after the payment");
});

test("T14 (R8) A later udhaar does not move the first udhaar date", () => {
  const k = shop();
  accepted(k.addUdhaar("03001234567", 1000, "2026-10-12"));
  accepted(k.addUdhaar("03001234567", 1000, "2026-11-01"));
  accepted(k.addPayment("03001234567", 500, "2026-10-20"), "Payment after the first udhaar date");
  equal(k.getBalance("03001234567"), 1500, "Balance");
});

test("T15 (F9) deleteTransaction removes one transaction and recalculates the balance", () => {
  const k = shop();
  accepted(k.addUdhaar("03001234567", 1500, "2026-12-01"));
  accepted(k.addPayment("03001234567", 500, "2026-12-02"));
  const transactions = k.getData().transactions;
  equal(transactions.length, 2, "Transactions before delete");
  const paymentId = transactions[1].id;
  accepted(k.deleteTransaction(paymentId), "Delete the payment");
  equal(k.getBalance("03001234567"), 1500, "Balance after deleting the payment");
  equal(k.getData().transactions.length, 1, "Transactions after delete");
  refused(k.deleteTransaction(paymentId), "Delete the same transaction again");
});

test("T16 (F10) deleteCustomer removes that customer and their transactions only", () => {
  const k = shop();
  accepted(k.addCustomer({ name: "Sara", phone: "03009876543", limit: 3000 }));
  accepted(k.addUdhaar("03001234567", 700, "2026-12-01"));
  accepted(k.addUdhaar("03009876543", 200, "2026-12-01"));
  accepted(k.deleteCustomer("03001234567"), "Delete the customer");
  equal(k.getData().customers.length, 1, "Customers left");
  equal(k.getData().customers[0].phone, "03009876543", "Remaining customer");
  equal(k.getData().transactions.length, 1, "Transactions left");
  equal(k.getBalance("03009876543"), 200, "Other customer balance");
  equal(k.getBalance("03001234567"), 0, "Deleted customer balance");
  refused(k.deleteCustomer("03001234567"), "Delete the same customer again");
});

test("T17 (F9, R7) Old saved transactions without ids still work and can be deleted", () => {
  const k = createKhata({
    customers: [{ name: "Ahmed", phone: "03001234567", limit: null }],
    transactions: [{ phone: "03001234567", type: "udhaar", amount: 400, date: "2026-12-01" }]
  });
  const transactions = k.getData().transactions;
  equal(typeof transactions[0].id, "number", "An id is assigned on load");
  accepted(k.deleteTransaction(transactions[0].id), "Delete the old transaction");
  equal(k.getBalance("03001234567"), 0, "Balance after delete");
});
