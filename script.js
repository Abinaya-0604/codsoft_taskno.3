// ===================== CALCULATOR STATE =====================
let current = "0";       // the number currently being typed / shown
let previous = null;     // the stored operand
let operator = null;     // the pending operator (+ - * /)
let justEvaluated = false; // true right after pressing "="

const currentEl = document.getElementById("current");
const historyEl = document.getElementById("history");

const opSymbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

// ===================== DISPLAY =====================
function updateDisplay() {
  // Show a trimmed version so very long numbers don't break the layout
  currentEl.textContent = formatNumber(current);

  if (operator !== null && previous !== null) {
    historyEl.textContent = formatNumber(previous) + " " + opSymbols[operator];
  } else {
    historyEl.innerHTML = "&nbsp;";
  }
}

function formatNumber(value) {
  if (value === "Error") return value;
  const str = String(value);
  if (str.includes(".") || str === "-") return str;          // leave partial input alone
  const num = Number(str);
  if (!isFinite(num)) return "Error";
  // Add thousands separators for readability
  return num.toLocaleString("en-US", { maximumFractionDigits: 10 });
}

// ===================== INPUT HANDLERS =====================
function inputNumber(digit) {
  if (justEvaluated) {
    current = digit;
    justEvaluated = false;
  } else {
    current = current === "0" ? digit : current + digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (justEvaluated) {
    current = "0.";
    justEvaluated = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
  updateDisplay();
}

function chooseOperator(nextOp) {
  // If an operator is already pending and the user typed a new number, evaluate first
  if (operator !== null && !justEvaluated) {
    compute();
  }
  previous = current;
  operator = nextOp;
  justEvaluated = false;
  current = "0";
  highlightOperator(nextOp);
  updateDisplay();
}

function compute() {
  if (operator === null || previous === null) return;

  const a = parseFloat(previous);
  const b = parseFloat(current);
  let result;

  switch (operator) {
    case "+": result = a + b; break;
    case "-": result = a - b; break;
    case "*": result = a * b; break;
    case "/":
      if (b === 0) {
        showError();
        return;
      }
      result = a / b;
      break;
    default: return;
  }

  // round away floating-point noise like 0.1 + 0.2
  result = Math.round((result + Number.EPSILON) * 1e10) / 1e10;

  historyEl.textContent =
    formatNumber(previous) + " " + opSymbols[operator] + " " + formatNumber(current) + " =";

  current = String(result);
  operator = null;
  previous = null;
  justEvaluated = true;
  highlightOperator(null);
  currentEl.textContent = formatNumber(current);
}

function showError() {
  current = "Error";
  previous = null;
  operator = null;
  justEvaluated = true;
  highlightOperator(null);
  currentEl.textContent = "Error";
  historyEl.innerHTML = "&nbsp;";
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  justEvaluated = false;
  highlightOperator(null);
  updateDisplay();
}

function deleteLast() {
  if (justEvaluated || current === "Error") {
    clearAll();
    return;
  }
  current = current.length > 1 ? current.slice(0, -1) : "0";
  updateDisplay();
}

function percent() {
  if (current === "Error") return;
  current = String(parseFloat(current) / 100);
  justEvaluated = true;
  updateDisplay();
}

// ===================== OPERATOR HIGHLIGHT =====================
function highlightOperator(op) {
  document.querySelectorAll(".key.op").forEach((btn) => {
    btn.classList.toggle("active", op !== null && btn.dataset.op === op);
  });
}

// ===================== BUTTON CLICKS =====================
document.querySelectorAll(".key").forEach((btn) => {
  btn.addEventListener("click", () => {
    const { num, action, op } = btn.dataset;

    if (num !== undefined) return inputNumber(num);

    switch (action) {
      case "decimal": return inputDecimal();
      case "operator": return chooseOperator(op);
      case "equals": return compute();
      case "clear": return clearAll();
      case "delete": return deleteLast();
      case "percent": return percent();
    }
  });
});

// ===================== KEYBOARD SUPPORT =====================
document.addEventListener("keydown", (e) => {
  const k = e.key;
  let selector = null;

  if (k >= "0" && k <= "9") { inputNumber(k); selector = `[data-num="${k}"]`; }
  else if (k === ".") { inputDecimal(); selector = `[data-action="decimal"]`; }
  else if (["+", "-", "*", "/"].includes(k)) { chooseOperator(k); selector = `[data-op="${k}"]`; }
  else if (k === "Enter" || k === "=") { e.preventDefault(); compute(); selector = `[data-action="equals"]`; }
  else if (k === "Backspace") { deleteLast(); selector = `[data-action="delete"]`; }
  else if (k === "Escape") { clearAll(); selector = `[data-action="clear"]`; }
  else if (k === "%") { percent(); selector = `[data-action="percent"]`; }

  // flash the matching on-screen key for visual feedback
  if (selector) {
    const btn = document.querySelector(`.key${selector}`);
    if (btn) {
      btn.classList.add("flash");
      setTimeout(() => btn.classList.remove("flash"), 120);
    }
  }
});

// ===================== INIT =====================
updateDisplay();
