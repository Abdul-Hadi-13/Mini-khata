// logic.js: the rules only. It must not touch the page or localStorage.

function createKhata(savedData) {
  // R3: one khata holds customers and transactions. Balances are never stored.
  let data = { customers: [], transactions: [] };
  if (savedData && Array.isArray(savedData.customers) && Array.isArray(savedData.transactions)) {
    data = { customers: savedData.customers, transactions: savedData.transactions };
  }

  // F9: every transaction needs a stable id so one row can be deleted.
  // Old saved data has no ids, so ids are assigned on load.
  let nextTransactionId = 1;
  for (let i = 0; i < data.transactions.length; i++) {
    const t = data.transactions[i];
    if (typeof t.id !== "number") t.id = nextTransactionId++;
    else if (t.id >= nextTransactionId) nextTransactionId = t.id + 1;
  }

  function cleanPhone(p) {
    // R1: spaces at the ends are ignored.
    return typeof p === "string" ? p.trim() : "";
  }

  function isValidPakPhone(p) {
    // R1: Pakistani mobile number = 03 + 9 digits, exactly 11 digits, digits only.
    return /^03[0-9]{9}$/.test(cleanPhone(p));
  }

  function isValidName(name) {
    // R1: trimmed name of 1 to 50 characters that contains at least one letter.
    return name.length >= 1 && name.length <= 50 && /[A-Za-z]/.test(name) && /^[A-Za-z .'-]+$/.test(name);
  }

  function isWholeAmount(x) {
    // R2: whole rupees only, and more than 0.
    return typeof x === "number" && isFinite(x) && x % 1 === 0 && x > 0;
  }

  function isISODate(s) {
    // R8: dates are only compared when both are yyyy-mm-dd, because logic.js
    // does not validate dates. This format can be compared as text.
    return typeof s === "string" && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(s);
  }

  function firstUdhaarDate(phone) {
    // R8: the earliest udhaar date recorded for this customer, or null.
    const wanted = cleanPhone(phone);
    let first = null;
    for (let i = 0; i < data.transactions.length; i++) {
      const t = data.transactions[i];
      if (cleanPhone(t.phone) !== wanted) continue;
      if (t.type !== "udhaar" || !isISODate(t.date)) continue;
      if (first === null || t.date < first) first = t.date;
    }
    return first;
  }

  function readLimit(limit) {
    // R1: the limit is optional. Empty, null or undefined means "no limit".
    if (limit === undefined || limit === null) return { ok: true, value: null };
    if (typeof limit === "string" && limit.trim() === "") return { ok: true, value: null };
    if (!isWholeAmount(limit)) return { ok: false, value: null };
    return { ok: true, value: limit };
  }

  function addCustomer(customer) {
    const c = customer || {};
    // R1: the name is trimmed before saving, and a name of only spaces is empty.
    const name = typeof c.name === "string" ? c.name.trim() : "";
    const phone = cleanPhone(c.phone);
    const limit = readLimit(c.limit);

    // R1: check everything first; nothing is stored until all checks pass (R6).
    if (!isValidName(name)) {
      return { ok: false, error: "Name must be 1 to 50 characters and include a letter." };
    }
    if (!isValidPakPhone(phone)) {
      return { ok: false, error: "Phone must be 11 digits in the form 03XXXXXXXXX." };
    }
    if (!limit.ok) {
      return { ok: false, error: "Udhaar limit must be a whole number above 0, or left empty." };
    }
    for (let i = 0; i < data.customers.length; i++) {
      // R1: two customers cannot share a phone number (compared after trimming).
      if (cleanPhone(data.customers[i].phone) === phone) {
        return { ok: false, error: "This phone number already belongs to another customer." };
      }
    }

    // R6: every check passed, so this is the only place the data changes.
    data.customers.push({ name: name, phone: phone, limit: limit.value });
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

    // R4: only customers with a limit are capped; exactly at the limit is allowed.
    if (customer.limit !== null && customer.limit !== undefined) {
      if (getBalance(customer.phone) + amount > customer.limit) {
        return { ok: false, error: "This udhaar would take the balance above the limit of Rs " + customer.limit + "." };
      }
    }

    // R6: every check passed, so this is the only place the data changes.
    // The date is stored exactly as given; logic.js does not validate the date.
    data.transactions.push({ id: nextTransactionId++, phone: customer.phone, type: "udhaar", amount: amount, date: date });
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

    // R8: a payment cannot be dated before the customer's first udhaar.
    const first = firstUdhaarDate(customer.phone);
    if (first !== null && isISODate(date) && date < first) {
      return { ok: false, error: "Payment date cannot be before the first udhaar date (" + first + ")." };
    }

    // R6: every check passed, so this is the only place the data changes.
    // R3: payments reduce this customer's balance only.
    data.transactions.push({ id: nextTransactionId++, phone: customer.phone, type: "payment", amount: amount, date: date });
    return { ok: true };
  }

  function getBalance(phone) {
    // R3: balance = all udhaar minus all payments, for this phone only.
    const wanted = cleanPhone(phone);
    let balance = 0;
    for (let i = 0; i < data.transactions.length; i++) {
      const t = data.transactions[i];
      if (cleanPhone(t.phone) !== wanted) continue;
      if (t.type === "udhaar") balance += t.amount;
      if (t.type === "payment") balance -= t.amount;
    }
    return balance;
  }

  function getData() {
    // R3: returns a copy, so the caller cannot change the khata by editing it.
    const customers = data.customers.map(function (c) {
      return { name: c.name, phone: c.phone, limit: c.limit === undefined ? null : c.limit };
    });
    const transactions = data.transactions.map(function (t) {
      return { id: t.id, phone: t.phone, type: t.type, amount: t.amount, date: t.date };
    });
    return { customers: customers, transactions: transactions };
  }

  function deleteTransaction(id) {
    // F9: remove one transaction by id; a refused delete changes nothing (R6).
    const wanted = Number(id);
    for (let i = 0; i < data.transactions.length; i++) {
      if (data.transactions[i].id === wanted) {
        data.transactions.splice(i, 1);
        return { ok: true };
      }
    }
    return { ok: false, error: "Transaction not found." };
  }

  function deleteCustomer(phone) {
    // F10: remove one customer and every transaction that belongs to them.
    const wanted = cleanPhone(phone);
    let found = -1;
    for (let i = 0; i < data.customers.length; i++) {
      if (cleanPhone(data.customers[i].phone) === wanted) found = i;
    }
    if (found === -1) return { ok: false, error: "Customer not found." };

    data.customers.splice(found, 1);
    data.transactions = data.transactions.filter(function (t) {
      return cleanPhone(t.phone) !== wanted;
    });
    return { ok: true };
  }

  function clearAll() {
    // F8: clears everything in memory. The page asks for confirmation first.
    data.customers = [];
    data.transactions = [];
    return { ok: true };
  }

  return {
    addCustomer: addCustomer,
    addUdhaar: addUdhaar,
    addPayment: addPayment,
    getBalance: getBalance,
    getData: getData,
    deleteTransaction: deleteTransaction,
    deleteCustomer: deleteCustomer,
    clearAll: clearAll
  };
}
