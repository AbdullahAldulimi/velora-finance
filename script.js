

const screens = document.querySelectorAll(".screen");
const amountDisplay = document.getElementById("amount");

let amount = "0";
let previous = null;
let operator = null;
let replaceAmount = false;
let selectedRecipient = null;
let balance = 7854.43;

const recipients = [
  { name: "Alex", color: "#e8dba4" },
  { name: "James", color: "#b9dcca" },
  { name: "Sarah", color: "#b6c7ec" },
  { name: "Daniel", color: "#d6c2e8" },
  { name: "Emma", color: "#ebc4b6" },
  { name: "Adam", color: "#c9d6aa" },
  { name: "Olivia", color: "#e7d2bc" },
  { name: "Michael", color: "#b8d6dd" }
];

function showScreen(id) {
  screens.forEach(screen => {
    screen.classList.toggle("active", screen.id === id);
  });
}

function vibrate() {
  if (navigator.vibrate) {
    navigator.vibrate(10);
  }
}

function formatMoney(value) {
  return Number(value).toLocaleString("en-AU", {
    style: "currency",
    currency: "AUD"
  });
}

document.querySelectorAll("[data-screen]").forEach(button => {
  button.addEventListener("click", () => {
    vibrate();
    showScreen(button.dataset.screen);
  });
});

// RECIPIENTS

const grid = document.getElementById("recipient-grid");
const list = document.getElementById("recipient-list");

recipients.forEach(person => {
  const button = document.createElement("button");
  button.className = "recipient";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.style.background = person.color;
  avatar.textContent = person.name[0];

  const name = document.createElement("span");
  name.textContent = person.name;

  button.append(avatar, name);

  button.addEventListener("click", () => {
    openPayment(person);
  });

  grid.appendChild(button);
});

recipients.slice(0, 4).forEach(person => {
  const row = document.createElement("button");
  row.className = "recipient-row";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.style.background = person.color;
  avatar.textContent = person.name[0];

  const name = document.createElement("span");
  name.textContent = person.name;

  row.append(avatar, name);

  row.addEventListener("click", () => {
    openPayment(person);
  });

  list.appendChild(row);
});

function openPayment(person) {
  selectedRecipient = person;
  amount = "0";
  previous = null;
  operator = null;
  replaceAmount = false;

  document.getElementById("recipient-name")
    .textContent = "To " + person.name;

  document.querySelector(".amount-area p")
    .textContent = "Demo balance: " + formatMoney(balance);

  updateAmount();
  vibrate();
  showScreen("payment");
}

// CALCULATOR

function updateAmount() {
  const parts = amount.split(".");
  const whole = Number(parts[0] || 0)
    .toLocaleString("en-AU");

  amountDisplay.textContent =
    "$" + whole +
    (parts.length > 1 ? "." + parts[1] : "");

  document.getElementById("send-button").disabled =
    Number(amount) <= 0 ||
    Number(amount) > balance;
}

function calculate() {
  if (previous === null || !operator) return;

  const current = Number(amount);
  let result = current;

  switch (operator) {
    case "+":
      result = previous + current;
      break;
    case "-":
      result = previous - current;
      break;
    case "*":
      result = previous * current;
      break;
    case "/":
      if (current === 0) {
        amount = "0";
        previous = null;
        operator = null;
        return;
      }
      result = previous / current;
      break;
  }

  amount = String(
    Math.max(0, Math.min(99999999,
      Math.round(result * 100) / 100))
  );

  previous = null;
  operator = null;
}

document.querySelectorAll("[data-key]").forEach(button => {
  button.addEventListener("click", () => {
    const key = button.dataset.key;

    vibrate();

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

amountDisplay.addEventListener("click", () => {
  calculate();
  updateAmount();
});

// SIMULATED PAYMENT

document.getElementById("send-button")
  .addEventListener("click", () => {

    if (previous !== null) {
      calculate();
    }

    const value = Number(amount);

    if (
      !selectedRecipient ||
      !Number.isFinite(value) ||
      value <= 0 ||
      value > balance
    ) return;

    balance = Math.round((balance - value) * 100) / 100;

    document.getElementById("confirmed-amount")
      .textContent = formatMoney(value);

    vibrate();
    showScreen("confirmation");
  });

document.getElementById("done-button")
  .addEventListener("click", () => {
    amount = "0";
    updateAmount();
    showScreen("recipients");
  });

// SWIPE NAVIGATION

let startX = 0;
let startY = 0;

document.addEventListener("touchstart", event => {
  startX = event.touches[0].clientX;
  startY = event.touches[0].clientY;
}, { passive: true });

document.addEventListener("touchend", event => {
  const dx = event.changedTouches[0].clientX - startX;
  const dy = event.changedTouches[0].clientY - startY;

  const active = document.querySelector(".screen.active");

  if (!active) return;

  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 80) {
    if (active.id === "cards" && dx < 0) {
      showScreen("recipients");
    } else if (active.id === "recipients" && dx > 0) {
      showScreen("cards");
    }
  }

  if (active.id === "payment" && dy > 130) {
    showScreen("recipients");
  }
}, { passive: true });

// CARD PRESS ANIMATION

document.querySelectorAll(".digital-card").forEach(card => {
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
});

updateAmount();
