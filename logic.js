// logic.js: the rules only. It must not touch the page or localStorage.

function createKhata(savedData) {
  // R3: one khata holds customers and transactions. Balances are never stored.
  let data = { customers: [], transactions: [] };
  if (savedData && Array.isArray(savedData.customers) && Array.isArray(savedData.transactions)) {
    data = { customers: savedData.customers, transactions: savedData.transactions };
  }

  function cleanPhone(p) {
    // R1: spaces at the ends are ignored; inner spaces and dashes are kept.
    return typeof p === "string" ? p.trim() : "";
  }

  function isWholeAmount(x) {
    // R2: whole rupees only, and more than 0.
    return typeof x === "number" && isFinite(x) && x % 1 === 0 && x > 0;
  }

  function addCustomer(customer) {
    const c = customer || {};
    // R1: the name is trimmed before saving, and a name of only spaces is empty.
    const name = typeof c.name === "string" ? c.name.trim() : "";
    const phone = cleanPhone(c.phone);
    const limit = c.limit;

    // R1: check everything first; nothing is stored until all checks pass (R6).
    if (!name) return { ok: false, error: "Please enter the customer name." };
    if (!phone) return { ok: false, error: "Please enter the phone number." };
    if (typeof limit !== "number" || !isFinite(limit) || limit % 1 !== 0 || limit <= 0) {
      return { ok: false, error: "Udhaar limit must be a whole number above 0." };
    }
    for (let i = 0; i < data.customers.length; i++) {
      // R1: two customers cannot share a phone number (compared after trimming).
      if (cleanPhone(data.customers[i].phone) === phone) {
        return { ok: false, error: "This phone number already belongs to another customer." };
      }
    }

    // R6: every check passed, so this is the only place the data changes.
    data.customers.push({ name: name, phone: phone, limit: limit });
    return { ok: true };
  }

  function addUdhaar(phone, amount, date) {
    const wanted = cleanPhone(phone);

    // R6: nothing is stored if the customer does not exist.
    let customer = null;
    for (let i = 0; i < data.customers.length; i++) {
      if (cleanPhone(data.customers[i].phone) === wanted) customer = data.customers[i];
    }
    if (!customer) return { ok: false, error: "Customer not found." };

    // R2: the amount must be whole rupees and more than 0, before anything changes.
    if (!isWholeAmount(amount)) {
      return { ok: false, error: "Udhaar amount must be a whole number above 0." };
    }

    // R4: the new balance may not go above the limit; exactly at the limit is allowed.
    if (getBalance(customer.phone) + amount > customer.limit) {
      return { ok: false, error: "This udhaar would take the balance above the limit of Rs " + customer.limit + "." };
    }

    // R6: every check passed, so this is the only place the data changes.
    // The date is stored exactly as given; logic.js does not validate it.
    data.transactions.push({ phone: customer.phone, type: "udhaar", amount: amount, date: date });
    return { ok: true };
  }

  function addPayment(phone, amount, date) {
    const wanted = cleanPhone(phone);

    // R6: nothing is stored if the customer does not exist.
    let customer = null;
    for (let i = 0; i < data.customers.length; i++) {
      if (cleanPhone(data.customers[i].phone) === wanted) customer = data.customers[i];
    }
    if (!customer) return { ok: false, error: "Customer not found." };

    // R2: the amount must be whole rupees and more than 0, before anything changes.
    if (!isWholeAmount(amount)) {
      return { ok: false, error: "Payment amount must be a whole number above 0." };
    }

    // R5: a payment cannot be more than the balance; exactly the balance is allowed.
    const balance = getBalance(customer.phone);
    if (amount > balance) {
      return { ok: false, error: "Payment cannot be more than the balance of Rs " + balance + "." };
    }

    // R6: every check passed, so this is the only place the data changes.
    // R3: payments reduce this customer's balance only.
    data.transactions.push({ phone: customer.phone, type: "payment", amount: amount, date: date });
    return { ok: true };
  }

  function getBalance(phone) {
    // R3: balance = all udhaar minus all payments, for this phone only.
    let balance = 0;
    for (let i = 0; i < data.transactions.length; i++) {
      const t = data.transactions[i];
      if (t.phone !== phone) continue;
      if (t.type === "udhaar") balance += t.amount;
      if (t.type === "payment") balance -= t.amount;
    }
    return balance;
  }

  function getData() {
    // R3: returns a copy, so the caller cannot change the khata by editing it.
    const customers = data.customers.map(function (c) {
      return { name: c.name, phone: c.phone, limit: c.limit };
    });
    const transactions = data.transactions.map(function (t) {
      return { phone: t.phone, type: t.type, amount: t.amount, date: t.date };
    });
    return { customers: customers, transactions: transactions };
  }

  return {
    addCustomer: addCustomer,
    addUdhaar: addUdhaar,
    addPayment: addPayment,
    getBalance: getBalance,
    getData: getData
  };
}
