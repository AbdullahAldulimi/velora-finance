
/* VELORA V3 — FUNCTIONALITY */

const STORAGE_KEY = "velora_demo_v3";

let savedData = {};

try {
  savedData = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "{}"
  );
} catch {
  savedData = {};
}

let history = savedData.history || [
  { name: "Apple", value: -60 },
  { name: "Threads", value: -300 },
  { name: "Apple", value: 2000 },
  { name: "Exoplan", value: -20 },
  { name: "Crunchyroll", value: -140 }
];

let contacts = savedData.contacts || [];
let frozenCards = savedData.frozenCards || {};
let filter = "all";
let searchQuery = "";

if (typeof savedData.balance === "number") {
  balance = savedData.balance;
}

function saveVelora() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      balance,
      history,
      contacts,
      frozenCards
    })
  );
}

/* PREMIUM POPUP STYLING */

const upgradeStyle = document.createElement("style");

upgradeStyle.textContent = `
.v3-overlay {
  position:absolute;
  inset:0;
  z-index:90;
  background:#0007;
  backdrop-filter:blur(8px);
  -webkit-backdrop-filter:blur(8px);
  display:flex;
  align-items:flex-end;
  animation:v3Fade .25s ease;
}

.v3-sheet {
  background:#fff;
  color:#202124;
  width:100%;
  padding:12px 24px 32px;
  padding-bottom:calc(32px + env(safe-area-inset-bottom));
  border-radius:34px 34px 0 0;
  max-height:85%;
  overflow:auto;
  animation:v3Rise .45s cubic-bezier(.22,1,.36,1);
}

.v3-sheet h2 {
  font-size:24px;
  letter-spacing:-.9px;
  margin:18px 0;
}

.v3-sheet p {
  color:#777;
  font-size:14px;
  line-height:1.6;
}

.v3-sheet input {
  width:100%;
  border:0;
  outline:none;
  background:#f2f2f3;
  color:#222;
  border-radius:16px;
  padding:16px;
  font:inherit;
  font-size:16px;
  margin-bottom:12px;
}

.v3-action {
  display:flex;
  align-items:center;
  justify-content:center;
  width:100%;
  padding:15px;
  border-radius:30px;
  background:#202124;
  color:white;
  font-size:15px;
  font-weight:600;
  margin-top:10px;
}

.v3-secondary {
  background:#f1f1f2;
  color:#222;
}

.v3-detail-amount {
  font-size:42px;
  font-weight:650;
  letter-spacing:-2px;
  margin:20px 0;
}

.v3-info {
  display:flex;
  justify-content:space-between;
  padding:16px 0;
  border-bottom:1px solid #eee;
  font-size:14px;
}

.v3-info span {
  color:#888;
}

.v3-empty {
  text-align:center;
  color:#999;
  padding:35px 0;
  font-size:14px;
}

.v3-search {
  width:100%;
  padding:12px 15px;
  border:0;
  outline:none;
  border-radius:15px;
  background:#f0f0f1;
  color:#222;
  font-size:16px;
  margin-bottom:8px;
  flex-shrink:0;
}

.transaction {
  cursor:pointer;
  border-radius:14px;
  transition:background .2s,transform .2s;
}

.transaction:active {
  background:#f1f1f1;
  transform:scale(.98);
}

.v3-avatar {
  width:41px;
  height:41px;
  border-radius:50%;
  background:#e7e8eb;
  color:#333;
  display:grid;
  place-items:center;
  font-weight:600;
  flex-shrink:0;
}

.v3-demo-note {
  text-align:center;
  font-size:11px!important;
  font-weight:600;
  letter-spacing:.6px;
  color:#777!important;
}

@keyframes v3Fade {
  from {opacity:0}
  to {opacity:1}
}

@keyframes v3Rise {
  from {transform:translateY(100%)}
  to {transform:translateY(0)}
}
`;

document.head.appendChild(upgradeStyle);

/* POPUP SYSTEM */

function openSheet(title) {
  document.querySelector(".v3-overlay")?.remove();

  const overlay = document.createElement("div");
  overlay.className = "v3-overlay";

  const sheet = document.createElement("div");
  sheet.className = "v3-sheet";

  const handle = document.createElement("div");
  handle.className = "sheet-handle";

  const heading = document.createElement("h2");
  heading.textContent = title;

  const note = document.createElement("p");
  note.className = "v3-demo-note";
  note.textContent = "VELORA · SIMULATED FINANCE";

  sheet.append(handle, heading, note);
  overlay.appendChild(sheet);
  $("#app").appendChild(overlay);

  overlay.addEventListener("click", e => {
    if (e.target === overlay) overlay.remove();
  });

  return sheet;
}

function closeSheet() {
  document.querySelector(".v3-overlay")?.remove();
}

function sheetButton(sheet, text, callback, secondary = false) {
  const button = document.createElement("button");

  button.className = "v3-action";

  if (secondary) {
    button.classList.add("v3-secondary");
  }

  button.textContent = text;
  button.addEventListener("click", callback);
  sheet.appendChild(button);

  return button;
}

function infoRow(sheet, label, value) {
  const row = document.createElement("div");
  row.className = "v3-info";

  const left = document.createElement("span");
  const right = document.createElement("strong");

  left.textContent = label;
  right.textContent = value;

  row.append(left, right);
  sheet.appendChild(row);
}

/* TRANSACTION HISTORY */

function transactionIcon(name) {
  const icon = document.createElement("span");
  icon.className = "merchant";

  if (name === "Apple") {
    icon.classList.add("apple");
    icon.innerHTML = '<i data-lucide="apple"></i>';
  } else if (name === "Threads") {
    icon.classList.add("threads");
    icon.textContent = "@";
  } else if (name === "Exoplan") {
    icon.classList.add("calendar");
    icon.textContent = "31";
  } else if (name === "Crunchyroll") {
    icon.classList.add("orange");
    icon.textContent = "C";
  } else {
    icon.style.background = "#e8e9ec";
    icon.style.color = "#333";
    icon.textContent = name.charAt(0).toUpperCase();
  }

  return icon;
}

function renderHistory() {
  const list = $(".transaction-list");
  list.replaceChildren();

  const items = history.filter(item => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "income" && item.value > 0) ||
      (filter === "outgoing" && item.value < 0) ||
      (filter === "requests" && item.type === "request");

    return matchesSearch && matchesFilter;
  });

  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "v3-empty";
    empty.textContent = "No transactions found";
    list.appendChild(empty);
  }

  items.forEach(item => {
    const row = document.createElement("div");
    row.className = "transaction";

    const name = document.createElement("span");
    name.textContent = item.name;

    const price = document.createElement("strong");

    price.textContent = item.type === "request"
      ? "Requested"
      : `${item.value < 0 ? "-" : "+"}$${money(Math.abs(item.value))}`;

    if (item.value > 0) {
      price.classList.add("positive");
    }

    row.append(
      transactionIcon(item.name),
      name,
      price
    );

    row.addEventListener("click", () => {
      showTransaction(item);
    });

    list.appendChild(row);
  });

  refreshIcons();
}

function showTransaction(item) {
  const sheet = openSheet(item.name);

  const price = document.createElement("div");
  price.className = "v3-detail-amount";

  price.textContent =
    (item.value < 0 ? "-" : "") +
    "$" + money(Math.abs(item.value));

  sheet.appendChild(price);

  infoRow(sheet, "Status", "Simulated");
  infoRow(sheet, "Currency", "USD");
  infoRow(sheet, "Date", item.date || "Sample transaction");
  infoRow(sheet, "Type", item.type || "Demo transaction");

  sheetButton(sheet, "Close", closeSheet);
}

/* WORKING TRANSACTION SEARCH */

const transactionSearch =
  $(".transaction-header button:last-child");

transactionSearch.addEventListener("click", () => {
  const existing = $(".v3-search");

  if (existing) {
    existing.remove();
    searchQuery = "";
    renderHistory();
    return;
  }

  const input = document.createElement("input");
  input.className = "v3-search";
  input.placeholder = "Search transactions";

  input.addEventListener("input", () => {
    searchQuery = input.value;
    renderHistory();
  });

  $(".transaction-header").after(input);
  input.focus();
});

/* TRANSACTION FILTERS */

$(".transaction-header button:first-child")
  .addEventListener("click", () => {

    const sheet = openSheet("Filter transactions");

    [
      ["All transactions", "all"],
      ["Money received", "income"],
      ["Money spent", "outgoing"],
      ["Payment requests", "requests"]
    ].forEach(([label, value]) => {

      sheetButton(
        sheet,
        label + (filter === value ? " ✓" : ""),
        () => {
          filter = value;
          renderHistory();
          closeSheet();
        },
        filter !== value
      );

    });
  });

/* SAVE SIMULATED PAYMENTS */

let pendingDemoPayment = null;

$("#send-button").addEventListener("click", () => {
  const value = Number(amount);

  if (!Number.isFinite(value) || value <= 0) {
    pendingDemoPayment = null;
    return;
  }

  pendingDemoPayment = {
    name: recipient,
    value: paymentMode === "Send" ? -value : 0,
    requestedAmount: paymentMode === "Request" ? value : null,
    type: paymentMode === "Send" ? "transfer" : "request",
    date: new Date().toLocaleDateString("en-AU")
  };
}, true);

$("#send-button").addEventListener("click", () => {
  if (
    $("#confirmation").classList.contains("active") &&
    pendingDemoPayment
  ) {
    history.unshift(pendingDemoPayment);

    pendingDemoPayment = null;

    saveVelora();
    renderHistory();
  }
});

/* CONTACT MANAGEMENT */

function renderContacts() {
  document.querySelectorAll(".v3-contact")
    .forEach(element => element.remove());

  contacts.forEach((contact, index) => {
    const row = document.createElement("button");

    row.className = "account-row v3-contact";

    const avatar = document.createElement("div");
    avatar.className = "v3-avatar";
    avatar.textContent = contact.name.charAt(0).toUpperCase();

    const name = document.createElement("strong");
    name.textContent = contact.name;

    const account = document.createElement("span");
    account.textContent = "Demo contact";

    row.append(avatar, name, account);

    row.addEventListener("click", () => {
      const sheet = openSheet(contact.name);

      sheetButton(sheet, "Simulate transfer", () => {
        closeSheet();
        paymentMode = "Send";
        openPayment(contact.name);
      });

      sheetButton(sheet, "Remove contact", () => {
        contacts.splice(index, 1);
        saveVelora();
        renderContacts();
        closeSheet();
      }, true);

      sheetButton(sheet, "Cancel", closeSheet, true);
    });

    $(".recipient-sheet").appendChild(row);
  });
}

$("#recipients .white-pill")
  .addEventListener("click", () => {

    const sheet = openSheet("New recipient");

    const name = document.createElement("input");
    name.placeholder = "Display name";
    name.maxLength = 35;

    sheet.appendChild(name);

    sheetButton(sheet, "Add demo recipient", () => {
      const value = name.value.trim();

      if (!value) return;

      contacts.push({ name: value });

      saveVelora();
      renderContacts();
      closeSheet();
    });

    sheetButton(sheet, "Cancel", closeSheet, true);
  });

/* RECIPIENT SEARCH */

$(".recipient-toolbar > button")
  .addEventListener("click", () => {

    const sheet = openSheet("Find recipient");

    const input = document.createElement("input");
    input.placeholder = "Search by name";

    const results = document.createElement("div");

    sheet.append(input, results);

    function showResults() {
      results.replaceChildren();

      const names = [
        "Sarah", "Pavlo", "Jordan",
        "Chris", "Emily", "Taylor",
        "Gigi", "Bella",
        ...contacts.map(c => c.name)
      ];

      [...new Set(names)]
        .filter(name =>
          name.toLowerCase().includes(
            input.value.toLowerCase()
          )
        )
        .forEach(name => {
          sheetButton(results, name, () => {
            closeSheet();
            openPayment(name);
          }, true);
        });
    }

    input.addEventListener("input", showResults);
    showResults();
    input.focus();
  });

/* ACCOUNT FILTER */

$$(".segmented button").forEach(button => {
  button.addEventListener("click", () => {
    const accountsOnly =
      button.textContent.trim() === "My accounts";

    $$(".recipient-sheet .account-row")
      .forEach(row => {
        row.style.display =
          accountsOnly &&
          row.classList.contains("v3-contact")
            ? "none"
            : "flex";
      });
  });
});

/* CARD SETTINGS */

$$(".digital-card").forEach(card => {
  const digits = card.querySelector(".card-digits")
    .textContent.trim();

  const controls = card.querySelectorAll(
    ".card-controls button"
  );

  function updateFrozen() {
    const frozen = Boolean(frozenCards[digits]);

    card.classList.toggle("frozen", frozen);
    card.style.filter = frozen ? "saturate(.2)" : "none";
  }

  controls[0].addEventListener("click", () => {
    frozenCards[digits] = !frozenCards[digits];

    updateFrozen();
    saveVelora();
  });

  controls[1].addEventListener("click", e => {
    e.stopPropagation();

    const sheet = openSheet("Demo card details");

    infoRow(sheet, "Card", digits);
    infoRow(sheet, "Currency", "USD");
    infoRow(sheet, "Status", "Test card only");

    const note = document.createElement("p");
    note.textContent =
      "This is a simulated card and cannot be used for purchases.";

    sheet.appendChild(note);

    sheetButton(sheet, "Close", closeSheet);
  });

  controls[2].addEventListener("click", e => {
    e.stopPropagation();

    const sheet = openSheet("Card settings");

    infoRow(sheet, "Card", digits);

    infoRow(
      sheet,
      "Status",
      frozenCards[digits] ? "Frozen" : "Active"
    );

    sheetButton(
      sheet,
      frozenCards[digits] ? "Unfreeze card" : "Freeze card",
      () => {
        frozenCards[digits] = !frozenCards[digits];
        updateFrozen();
        saveVelora();
        closeSheet();
      }
    );

    sheetButton(sheet, "Close", closeSheet, true);
  });

  updateFrozen();
});

/* NOTIFICATIONS */

$(".notification").addEventListener("click", () => {
  const sheet = openSheet("Notifications");

  const message = document.createElement("p");

  message.textContent =
    "You're all caught up. Your simulated activity is available in Transactions.";

  sheet.appendChild(message);

  sheetButton(sheet, "Done", closeSheet);
});

/* PROFILE SETTINGS */

$(".profile").addEventListener("click", () => {
  const sheet = openSheet("Your profile");

  infoRow(sheet, "Account", "Velora Demo");
  infoRow(sheet, "Version", "3.0");
  infoRow(sheet, "Storage", "On this device");

  sheetButton(sheet, "Reset demo data", () => {
    const reset = openSheet("Reset everything?");

    const text = document.createElement("p");

    text.textContent =
      "This will reset your simulated balance, contacts and transactions.";

    reset.appendChild(text);

    sheetButton(reset, "Confirm reset", () => {
      localStorage.removeItem(STORAGE_KEY);
      location.reload();
    });

    sheetButton(reset, "Cancel", closeSheet, true);
  });

  sheetButton(sheet, "Done", closeSheet, true);
});

/* INITIALISE V3 */

updateBalance();
renderHistory();
renderContacts();
refreshIcons();
