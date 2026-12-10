// ui.js: connects the page to logic.js. No rules live here.

const STORAGE_KEY = "miniKhata";
let warningShown = false; // R7: the storage warning is shown only once per page load.

const customerForm = document.getElementById("customer-form");
const udhaarForm = document.getElementById("udhaar-form");
const paymentForm = document.getElementById("payment-form");
const customerRows = document.getElementById("customer-rows");
const messageBox = document.getElementById("message");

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

// "abc" and "10.5" reach logic.js unchanged so it can refuse them with its own message.
function readAmount(input) {
  const text = input.value.trim();
  return text === "" ? NaN : Number(text);
}

function drawTable() {
  const customers = khata.getData().customers;
  customerRows.textContent = "";

  if (customers.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "empty";
    cell.textContent = "No customers yet. Add one above.";
    row.appendChild(cell);
    customerRows.appendChild(row);
    return;
  }

  for (let i = 0; i < customers.length; i++) {
    const c = customers[i];
    const row = document.createElement("tr");
    // R3: the balance always comes from logic.js, never from a stored total.
    const cells = [c.name, c.phone, money(c.limit), money(khata.getBalance(c.phone))];
    for (let j = 0; j < cells.length; j++) {
      const cell = document.createElement("td");
      if (j > 1) cell.className = "num";
      cell.textContent = cells[j]; // textContent, never innerHTML, so names cannot break the page
      row.appendChild(cell);
    }
    customerRows.appendChild(row);
  }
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
    limit: readAmount(document.getElementById("customer-limit"))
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

  const result = khata.addUdhaar(phone, readAmount(document.getElementById("udhaar-amount")), todayISO());

  if (!result.ok) {
    showMessage(result.error, true);
    return;
  }

  document.getElementById("udhaar-amount").value = "";
  drawTable();
  if (saveData()) showMessage("Udhaar added.", false); // R7
});

paymentForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const phone = document.getElementById("payment-customer").value;
  if (!phone) {
    showMessage("Add a customer first.", true);
    return;
  }

  const result = khata.addPayment(phone, readAmount(document.getElementById("payment-amount")), todayISO());

  if (!result.ok) {
    showMessage(result.error, true);
    return;
  }

  document.getElementById("payment-amount").value = "";
  drawTable();
  if (saveData()) showMessage("Payment added.", false); // R7
});

drawTable();
drawCustomerOptions();
