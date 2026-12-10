// ui.js: connects the page to logic.js. No rules live here.

const STORAGE_KEY = "miniKhata";
let warningShown = false; // R7: the storage warning is shown only once per page load.
let selectedPhone = null; // which customer's history is open

const customerForm = document.getElementById("customer-form");
const udhaarForm = document.getElementById("udhaar-form");
const paymentForm = document.getElementById("payment-form");
const customerRows = document.getElementById("customer-rows");
const messageBox = document.getElementById("message");
const searchInput = document.getElementById("search-customers");
const totalOutstanding = document.getElementById("total-outstanding");
const historyPanel = document.getElementById("history-panel");
const historyTitle = document.getElementById("history-title");
const historyRows = document.getElementById("history-rows");
const historyEmpty = document.getElementById("history-empty");
const historyClose = document.getElementById("history-close");
const historyDeleteCustomer = document.getElementById("history-delete-customer");
const clearAllButton = document.getElementById("clear-all");

// R7: start from saved data when it is usable, otherwise from an empty khata.
const khata = createKhata(loadData());

function hasRightShape(data) {
  return !!data && typeof data === "object" &&
    Array.isArray(data.customers) && Array.isArray(data.transactions);
}

// R7: logic.js cannot show messages, so ui.js reads, checks and warns.
function loadData() {
  let text = null;
  try {
    text = localStorage.getItem(STORAGE_KEY);
  } catch (e) {
    showWarning("This browser is blocking storage, so the khata starts empty and will not be saved.");
    return null;
  }

  if (text === null || text === "") return null; // nothing saved yet: not an error, no warning

  try {
    const data = JSON.parse(text);
    if (!hasRightShape(data)) throw new Error("Saved data has the wrong shape.");
    return data;
  } catch (e) {
    showWarning("The saved khata could not be read, so the page starts empty.");
    return null;
  }
}

// R7: called only after an accepted action. Returns false when the browser blocks storage.
function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(khata.getData()));
    return true;
  } catch (e) {
    showWarning("This browser is blocking storage, so changes are kept on this page only.");
    return false;
  }
}

function showWarning(text) {
  if (warningShown) return;
  warningShown = true;
  showMessage(text, true);
}

// yyyy-mm-dd from the local clock (not UTC), so the date is right near midnight.
function todayISO() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

function showMessage(text, isError) {
  messageBox.textContent = text;
  messageBox.className = isError ? "error" : "ok";
}

function money(amount) {
  return "Rs " + amount;
}

// F8, F9, F10: every destructive action asks first. No window.confirm means "no".
function askConfirm(question) {
  return typeof window !== "undefined" && typeof window.confirm === "function"
    ? window.confirm(question)
    : false;
}

// "abc" and "10.5" reach logic.js unchanged so it can refuse them with its own message.
function readAmount(input) {
  const text = input.value.trim();
  return text === "" ? NaN : Number(text);
}

// R1: the limit is optional. Empty means no limit (null); logic.js validates the rest.
function readLimit(input) {
  const text = input.value.trim();
  return text === "" ? null : Number(text);
}

// R3: the date is required on the page; logic.js stores whatever it receives.
function readDate(input) {
  return input.value.trim();
}

function safePhone(phone) {
  return String(phone === undefined || phone === null ? "" : phone);
}

function drawTable() {
  const all = khata.getData().customers;

  // F7: the total is for ALL customers, not only the ones matching the search.
  let total = 0;
  for (let i = 0; i < all.length; i++) total += khata.getBalance(all[i].phone);
  totalOutstanding.textContent = "Total outstanding: " + money(total);

  // F6: simple case-insensitive filter by name or phone.
  const query = searchInput.value.trim().toLowerCase();
  let shown = all;
  if (query !== "") {
    shown = all.filter(function (c) {
      const name = String(c.name === undefined || c.name === null ? "" : c.name).toLowerCase();
      return name.indexOf(query) !== -1 || safePhone(c.phone).indexOf(query) !== -1;
    });
  }

  customerRows.textContent = "";

  if (shown.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "empty";
    cell.textContent = all.length === 0
      ? "No customers yet. Add one above."
      : "No customer matches your search.";
    row.appendChild(cell);
    customerRows.appendChild(row);
    return;
  }

  for (let i = 0; i < shown.length; i++) {
    const c = shown[i];
    const row = document.createElement("tr");

    // Name cell: a button, so the history is reachable by keyboard too (F5).
    const nameCell = document.createElement("td");
    const nameButton = document.createElement("button");
    nameButton.type = "button";
    nameButton.className = "name-btn";
    nameButton.textContent = c.name;
    nameButton.addEventListener("click", function () {
      selectedPhone = selectedPhone === c.phone ? null : c.phone;
      drawTable();
      drawHistory();
    });
    nameCell.appendChild(nameButton);
    row.appendChild(nameCell);

    // R3: the balance always comes from logic.js, never from a stored total.
    const limitText = c.limit === null || c.limit === undefined ? "No limit" : money(c.limit);
    const cells = [safePhone(c.phone), limitText, money(khata.getBalance(c.phone))];
    for (let j = 0; j < cells.length; j++) {
      const cell = document.createElement("td");
      if (j > 0) cell.className = "num";
      if (j === 0) cell.className = "";
      cell.textContent = cells[j]; // textContent, never innerHTML, so names cannot break the page
      row.appendChild(cell);
    }
    customerRows.appendChild(row);
  }
}

function drawHistory() {
  if (selectedPhone === null) {
    historyPanel.hidden = true;
    return;
  }

  const customers = khata.getData().customers;
  let customer = null;
  for (let i = 0; i < customers.length; i++) {
    if (customers[i].phone === selectedPhone) customer = customers[i];
  }
  if (!customer) {
    selectedPhone = null;
    historyPanel.hidden = true;
    return;
  }

  const list = khata.getData().transactions.filter(function (t) {
    return t.phone === selectedPhone;
  });

  historyPanel.hidden = false;
  historyTitle.textContent = customer.name + " (" + customer.phone + ") history";
  historyRows.textContent = "";
  historyEmpty.hidden = list.length !== 0;

  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    const row = document.createElement("tr");
    const values = [t.type === "udhaar" ? "Udhaar" : "Payment", money(t.amount), safePhone(t.date)];
    for (let j = 0; j < values.length; j++) {
      const cell = document.createElement("td");
      if (j === 1) cell.className = "num";
      cell.textContent = values[j];
      row.appendChild(cell);
    }

    // F9: one Delete button per transaction, with confirmation (R6).
    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", function () {
      deleteOneTransaction(t.id);
    });
    actionCell.appendChild(deleteButton);
    row.appendChild(actionCell);

    historyRows.appendChild(row);
  }
}

// F9, R6: confirm first; cancelling changes nothing.
function deleteOneTransaction(id) {
  if (!askConfirm("Delete this transaction? This cannot be undone.")) {
    showMessage("Delete cancelled. Nothing changed.", false);
    return;
  }

  const result = khata.deleteTransaction(id);
  if (!result.ok) {
    showMessage(result.error, true);
    return;
  }

  drawTable();
  drawHistory();
  if (saveData()) showMessage("Transaction deleted.", false); // R7
}

function drawCustomerOptions() {
  const customers = khata.getData().customers;
  const selects = [document.getElementById("udhaar-customer"), document.getElementById("payment-customer")];

  for (let i = 0; i < selects.length; i++) {
    const select = selects[i];
    const previous = select.value;
    select.textContent = "";

    if (customers.length === 0) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No customers yet";
      select.appendChild(option);
      continue;
    }

    for (let j = 0; j < customers.length; j++) {
      const c = customers[j];
      const option = document.createElement("option");
      option.value = c.phone;
      option.textContent = c.name + " (" + c.phone + ")";
      select.appendChild(option);
    }

    for (let j = 0; j < select.options.length; j++) {
      if (select.options[j].value === previous) { select.value = previous; break; }
    }
  }
}

customerForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const result = khata.addCustomer({
    name: document.getElementById("customer-name").value,
    phone: document.getElementById("customer-phone").value,
    limit: readLimit(document.getElementById("customer-limit"))
  });

  // R6: a refused action changes nothing, is not saved, and only shows the message.
  if (!result.ok) {
    showMessage(result.error, true);
    return;
  }

  customerForm.reset();
  drawTable();
  drawCustomerOptions();
  if (saveData()) showMessage("Customer added.", false); // R7
});

udhaarForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const phone = document.getElementById("udhaar-customer").value;
  if (!phone) {
    showMessage("Add a customer first.", true);
    return;
  }

  // R6: the page owns the date field, so an empty date is refused here.
  const date = readDate(document.getElementById("udhaar-date"));
  if (date === "") {
    showMessage("Please choose a date for this udhaar.", true);
    return;
  }

  const result = khata.addUdhaar(phone, readAmount(document.getElementById("udhaar-amount")), date);

  if (!result.ok) {
    showMessage(result.error, true);
    return;
  }

  document.getElementById("udhaar-amount").value = "";
  drawTable();
  drawHistory();
  if (saveData()) showMessage("Udhaar added.", false); // R7
});

paymentForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const phone = document.getElementById("payment-customer").value;
  if (!phone) {
    showMessage("Add a customer first.", true);
    return;
  }

  const date = readDate(document.getElementById("payment-date"));
  if (date === "") {
    showMessage("Please choose a date for this payment.", true);
    return;
  }

  const result = khata.addPayment(phone, readAmount(document.getElementById("payment-amount")), date);

  if (!result.ok) {
    showMessage(result.error, true);
    return;
  }

  document.getElementById("payment-amount").value = "";
  drawTable();
  drawHistory();
  if (saveData()) showMessage("Payment added.", false); // R7
});

searchInput.addEventListener("input", function () {
  drawTable();
});

historyClose.addEventListener("click", function () {
  selectedPhone = null;
  historyPanel.hidden = true;
});

historyDeleteCustomer.addEventListener("click", function () {
  if (selectedPhone === null) return;

  const data = khata.getData();
  let customer = null;
  for (let i = 0; i < data.customers.length; i++) {
    if (data.customers[i].phone === selectedPhone) customer = data.customers[i];
  }
  if (!customer) {
    selectedPhone = null;
    drawHistory();
    return;
  }

  // F10, R6: confirm first; cancelling changes nothing.
  const question = "Delete " + customer.name + " and all of their transactions? This cannot be undone.";
  if (!askConfirm(question)) {
    showMessage("Delete cancelled. Nothing changed.", false);
    return;
  }

  const result = khata.deleteCustomer(selectedPhone);
  if (!result.ok) {
    showMessage(result.error, true);
    return;
  }

  selectedPhone = null;
  drawTable();
  drawHistory();
  drawCustomerOptions();
  if (saveData()) showMessage("Customer deleted.", false); // R7
});

clearAllButton.addEventListener("click", function () {
  const data = khata.getData();
  if (data.customers.length === 0 && data.transactions.length === 0) {
    showMessage("There is nothing to clear.", false);
    return;
  }

  // F8, R6: cancelling the confirmation changes nothing.
  const confirmed = askConfirm("Delete ALL customers and transactions? This cannot be undone.");
  if (!confirmed) {
    showMessage("Clear all cancelled. Nothing changed.", false);
    return;
  }

  khata.clearAll();
  selectedPhone = null;
  historyPanel.hidden = true;
  drawTable();
  drawCustomerOptions();
  if (saveData()) showMessage("All data cleared.", false); // R7
});

// Date fields default to today's local date (R3).
document.getElementById("udhaar-date").value = todayISO();
document.getElementById("payment-date").value = todayISO();

drawTable();
drawCustomerOptions();
drawHistory();
