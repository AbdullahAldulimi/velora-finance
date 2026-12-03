
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

let currentPage = "home";
let recipient = "Pavlo";
let amount = "0";
let balance = 7854.43;
let previous = null;
let operator = null;
let replaceAmount = false;
let paymentMode = "Send";

const money = value => Number(value).toLocaleString("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

// INITIALISE ICONS

function refreshIcons() {
  if (window.lucide) {
    lucide.createIcons();
  }
}

// NAVIGATION

const pages = ["recipients", "home", "cards"];

function navigate(page) {
  if (!pages.includes(page)) return;

  currentPage = page;

  $$(".screen").forEach(screen => {
    screen.classList.toggle("active", screen.id === page);
  });

  $$("#navigation button").forEach(button => {
    button.classList.toggle(
      "selected",
      button.dataset.page === page
    );
  });

  $(".nav-indicator").style.transform =
    `translateX(${pages.indexOf(page) * 100}%)`;
}

$$("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    if (button.classList.contains("send")) {
      paymentMode = "Send";
    }

    if (button.classList.contains("request")) {
      paymentMode = "Request";
    }

    navigate(button.dataset.page);
  });
});

// DIGITAL CARDS

const cards = [
  { color: "yellow", digits: "7642" },
  { color: "mint", digits: "9283" },
  { color: "blue", digits: "3413" }
];

cards.forEach(card => {
  const template = $("#card-template");
  const fragment = template.content.cloneNode(true);

  const element = fragment.querySelector(".digital-card");

  element.classList.add(card.color);

  fragment.querySelector(".card-digits").textContent =
    "•••• " + card.digits;

  $("#cards-list").appendChild(fragment);
});

$$(".digital-card").forEach(card => {
  card.addEventListener("click", () => {
    card.animate([
      { transform: "scale(1)" },
      { transform: "scale(.97)" },
      { transform: "scale(1)" }
    ], {
      duration: 350,
      easing: "cubic-bezier(.22,1,.36,1)"
    });
  });

  const freeze = card.querySelector(".card-controls button");

  freeze.addEventListener("click", event => {
    event.stopPropagation();

    const frozen = card.classList.toggle("frozen");

    card.style.filter = frozen
      ? "saturate(.2)"
      : "none";

    freeze.style.background = frozen
      ? "#ffffff55"
      : "";
  });
});

// PAYMENT SHEET

function openPayment(name) {
  recipient = name;
  amount = "0";
  previous = null;
  operator = null;
  replaceAmount = false;

  $("#recipient-name").textContent = name;
  $("#available").textContent = "$" + money(balance);

  updatePaymentTabs();
  updateAmount();

  $("#payment-overlay").classList.add("active");
}

function closePayment() {
  $("#payment-overlay").classList.remove("active");
}

$$("[data-person]").forEach(button => {
  button.addEventListener("click", () => {
    openPayment(button.dataset.person);
  });
});

$("#payment-overlay").addEventListener("click", event => {
  if (event.target === $("#payment-overlay")) {
    closePayment();
  }
});

function updatePaymentTabs() {
  $$(".payment-tabs button").forEach(button => {
    button.classList.toggle(
      "selected",
      button.textContent.trim() === paymentMode
    );
  });

  $("#send-button").innerHTML =
    paymentMode === "Send"
      ? 'Simulate payment <i data-lucide="arrow-right"></i>'
      : 'Simulate request <i data-lucide="arrow-right"></i>';

  refreshIcons();
}

$$(".payment-tabs button").forEach(button => {
  button.addEventListener("click", () => {
    paymentMode = button.textContent.trim();
    updatePaymentTabs();
    updateAmount();
  });
});

// CALCULATOR

function updateAmount() {
  const display = $("#amount");
  const value = Number(amount);

  let formatted;

  if (amount === "0") {
    formatted = "0.00";
  } else {
    const parts = amount.split(".");

    formatted = Number(parts[0]).toLocaleString("en-US");

    if (parts.length > 1) {
      formatted += "." + parts[1];
    }
  }

  display.textContent = "$ " + formatted;
  display.classList.toggle("entered", value > 0);

  const invalid =
    !Number.isFinite(value) ||
    value <= 0 ||
    (paymentMode === "Send" && value > balance);

  $("#send-button").disabled = invalid;

  $("#send-button").style.display =
    value > 0 ? "flex" : "none";
}

function calculate() {
  if (previous === null || operator === null) return;

  const value = Number(amount);
  let result = value;

  if (operator === "+") result = previous + value;
  if (operator === "-") result = previous - value;
  if (operator === "*") result = previous * value;

  if (operator === "/") {
    result = value === 0 ? 0 : previous / value;
  }

  result = Math.max(
    0,
    Math.min(99999999, result)
  );

  amount = String(Math.round(result * 100) / 100);

  previous = null;
  operator = null;
  replaceAmount = false;
}

$$("[data-key]").forEach(button => {
  button.addEventListener("click", () => {
    const key = button.dataset.key;

    if (["+", "-", "*", "/"].includes(key)) {
      if (previous !== null && !replaceAmount) {
        calculate();
      }

      previous = Number(amount);
      operator = key;
      replaceAmount = true;

    } else if (key === "delete") {
      amount = amount.slice(0, -1) || "0";

    } else if (key === ".") {
      if (replaceAmount) {
        amount = "0";
        replaceAmount = false;
      }

      if (!amount.includes(".")) {
        amount += ".";
      }

    } else {
      if (replaceAmount || amount === "0") {
        amount = key;
        replaceAmount = false;

      } else {
        const decimals = amount.split(".")[1];

        if (
          amount.length < 11 &&
          (decimals === undefined || decimals.length < 2)
        ) {
          amount += key;
        }
      }
    }

    updateAmount();
  });
});

$("#amount").addEventListener("click", () => {
  calculate();
  updateAmount();
});

// UPDATE DEMO BALANCE

function updateBalance() {
  const parts = money(balance).split(".");

  $("#balance-main").textContent = "$ " + parts[0];
  $("#balance-decimal").textContent = "." + parts[1];
  $("#available").textContent = "$" + money(balance);
}

// SIMULATED CONFIRMATION

$("#send-button").addEventListener("click", () => {
  calculate();

  const value = Number(amount);

  if (!Number.isFinite(value) || value <= 0) return;

  if (paymentMode === "Send" && value > balance) {
    return;
  }

  if (paymentMode === "Send") {
    balance = Math.round((balance - value) * 100) / 100;
    updateBalance();
  }

  $("#confirmed-amount").textContent =
    "$ " + value.toLocaleString("en-US", {
      maximumFractionDigits: 2
    });

  const message = $(".confirmation-center p");

  message.textContent =
    paymentMode === "Send"
      ? "Demo transfer to " + recipient
      : "Demo request to " + recipient;

  $("#confirmation").classList.add("active");

  closePayment();
});

$("#confirmation").addEventListener("click", () => {
  $("#confirmation").classList.remove("active");

  amount = "0";
  updateAmount();

  navigate("home");
});

// SWIPE TO DISMISS PAYMENT

let startX = 0;
let startY = 0;

$("#payment").addEventListener("touchstart", event => {
  startX = event.touches[0].clientX;
  startY = event.touches[0].clientY;
}, { passive: true });

$("#payment").addEventListener("touchend", event => {
  const dx = event.changedTouches[0].clientX - startX;
  const dy = event.changedTouches[0].clientY - startY;

  if (dy > 100 && Math.abs(dy) > Math.abs(dx)) {
    closePayment();
  }
}, { passive: true });

// RECIPIENT FILTER

$$(".segmented button").forEach(button => {
  button.addEventListener("click", () => {
    $$(".segmented button").forEach(item => {
      item.classList.remove("selected");
    });

    button.classList.add("selected");
  });
});

// START APPLICATION

refreshIcons();
updateBalance();
updateAmount();
navigate("home");
