(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  const display = $("#display");
  const formError = $("#formError");
  const themeToggle = $("#themeToggle");
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");
  const angleIndicator = $("#angleIndicator");
  const memoryIndicator = $("#memoryIndicator");

  let angleMode = "DEG";
  let memory = 0;
  let lastAnswer = 0;
  let justEvaluated = false;

  const FUNCTIONS = new Set([
    "sin", "cos", "tan", "asin", "acos", "atan", "log", "ln", "sqrt", "abs"
  ]);

  const OPERATORS = new Set(["+", "-", "*", "/", "^", "%"]);

  const isOperator = (token) => OPERATORS.has(token);

  function showError(message) {
    formError.textContent = message;
    formError.hidden = false;
  }

  function clearError() {
    formError.textContent = "";
    formError.hidden = true;
  }

  function updateDisplay(value) {
    display.value = value;
  }

  function currentText() {
    return display.value || "";
  }

  function appendText(text) {
    clearError();

    if (justEvaluated) {
      if (/^[0-9.(]$/.test(text) || text === "π" || text === "e") {
        updateDisplay(text);
      } else {
        updateDisplay(String(lastAnswer) + text);
      }
      justEvaluated = false;
      return;
    }

    updateDisplay(currentText() + text);
  }

  function formatResult(value) {
    if (!Number.isFinite(value)) throw new Error("Result is not a finite number.");
    if (Math.abs(value) < 1e-12) value = 0;

    const rounded = Number.parseFloat(value.toPrecision(12));
    return String(rounded);
  }

  function toRadians(value) {
    return angleMode === "DEG" ? value * Math.PI / 180 : value;
  }

  function fromRadians(value) {
    return angleMode === "DEG" ? value * 180 / Math.PI : value;
  }

  function factorial(n) {
    if (!Number.isFinite(n) || n < 0 || Math.floor(n) !== n || n > 170) {
      throw new Error("Factorial requires a whole number from 0 to 170.");
    }
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
  }

  function tokenize(input) {
    const normalized = input
      .replaceAll("×", "*")
      .replaceAll("÷", "/")
      .replaceAll("−", "-")
      .replace(/\s+/g, "")
      .replace(/π/g, "pi");

    const tokens = [];
    let i = 0;

    while (i < normalized.length) {
      const rest = normalized.slice(i);

      if (/^\d*\.?\d+(?:e[+-]?\d+)?/i.test(rest)) {
        const match = rest.match(/^\d*\.?\d+(?:e[+-]?\d+)?/i)[0];
        tokens.push({ type: "number", value: Number(match) });
        i += match.length;
        continue;
      }

      if (/^[a-z]+/i.test(rest)) {
        const match = rest.match(/^[a-z]+/i)[0].toLowerCase();
        if (match === "pi") tokens.push({ type: "number", value: Math.PI });
        else if (match === "e") tokens.push({ type: "number", value: Math.E });
        else if (match === "ans") tokens.push({ type: "number", value: lastAnswer });
        else if (FUNCTIONS.has(match)) tokens.push({ type: "function", value: match });
        else throw new Error(`Unknown function or constant: ${match}`);
        i += match.length;
        continue;
      }

      const char = normalized[i];

      if ("+-*/^%".includes(char)) {
        tokens.push({ type: "operator", value: char });
        i++;
        continue;
      }

      if (char === "(" || char === ")") {
        tokens.push({ type: char === "(" ? "leftParen" : "rightParen", value: char });
        i++;
        continue;
      }

      if (char === "!") {
        tokens.push({ type: "factorial", value: "!" });
        i++;
        continue;
      }

      throw new Error(`Invalid character: ${char}`);
    }

    return tokens;
  }

  function parseExpression(input) {
    const tokens = tokenize(input);
    let position = 0;

    function peek() {
      return tokens[position];
    }

    function consume(type, value) {
      const token = peek();
      if (!token || token.type !== type || (value && token.value !== value)) return null;
      position++;
      return token;
    }

    function parsePrimary() {
      const token = peek();

      if (!token) throw new Error("Incomplete expression.");

      if (consume("operator", "+")) return parsePrimary();
      if (consume("operator", "-")) return -parsePrimary();

      if (token.type === "number") {
        position++;
        return token.value;
      }

      if (token.type === "function") {
        position++;
        const value = parsePrimary();
        return applyFunction(token.value, value);
      }

      if (consume("leftParen")) {
        const value = parseAdditive();
        if (!consume("rightParen")) throw new Error("Missing closing parenthesis.");
        return value;
      }

      throw new Error("Expected a number or function.");
    }

    function parsePostfix() {
      let value = parsePrimary();
      while (peek()?.type === "factorial") {
        position++;
        value = factorial(value);
      }
      return value;
    }

    function parsePower() {
      const left = parsePostfix();
      if (consume("operator", "^")) {
        const right = parsePower();
        return Math.pow(left, right);
      }
      return left;
    }

    function parseMultiplicative() {
      let value = parsePower();

      while (peek()?.type === "operator" && ["*", "/", "%"].includes(peek().value)) {
        const operator = tokens[position++].value;
        const right = parsePower();

        if (operator === "*") value *= right;
        if (operator === "/") {
          if (right === 0) throw new Error("Cannot divide by zero.");
          value /= right;
        }
        if (operator === "%") value %= right;
      }

      return value;
    }

    function parseAdditive() {
      let value = parseMultiplicative();

      while (peek()?.type === "operator" && ["+", "-"].includes(peek().value)) {
        const operator = tokens[position++].value;
        const right = parseMultiplicative();
        value = operator === "+" ? value + right : value - right;
      }

      return value;
    }

    const result = parseAdditive();

    if (position !== tokens.length) {
      throw new Error("Check the expression syntax.");
    }

    return result;
  }

  function applyFunction(name, value) {
    switch (name) {
      case "sin": return Math.sin(toRadians(value));
      case "cos": return Math.cos(toRadians(value));
      case "tan": {
        const radians = toRadians(value);
        if (Math.abs(Math.cos(radians)) < 1e-12) throw new Error("tan is undefined at this angle.");
        return Math.tan(radians);
      }
      case "asin": return fromRadians(Math.asin(value));
      case "acos": return fromRadians(Math.acos(value));
      case "atan": return fromRadians(Math.atan(value));
      case "log":
        if (value <= 0) throw new Error("log requires a positive value.");
        return Math.log10(value);
      case "ln":
        if (value <= 0) throw new Error("ln requires a positive value.");
        return Math.log(value);
      case "sqrt":
        if (value < 0) throw new Error("Square root requires a non-negative value.");
        return Math.sqrt(value);
      case "abs": return Math.abs(value);
      default: throw new Error("Unsupported function.");
    }
  }

  function calculate() {
    clearError();
    const expression = currentText();

    if (!expression) {
      showError("Enter an expression first.");
      return;
    }

    try {
      const result = parseExpression(expression);
      const formatted = formatResult(result);
      updateDisplay(formatted);
      lastAnswer = result;
      justEvaluated = true;
    } catch (error) {
      showError(error.message || "Unable to calculate this expression.");
      justEvaluated = false;
    }
  }

  function insertFunction(name) {
    clearError();
    if (justEvaluated) {
      updateDisplay(`${name}(${lastAnswer})`);
      justEvaluated = false;
    } else {
      appendText(`${name}(`);
    }
  }

  function insertConstant(value) {
    clearError();
    if (value === "ans") {
      appendText(formatResult(lastAnswer));
    } else if (value === "pi") {
      appendText("π");
    } else {
      appendText("e");
    }
  }

  function square() {
    clearError();
    if (!currentText()) return;
    updateDisplay(`(${currentText()})^2`);
    justEvaluated = false;
  }

  function power() {
    clearError();
    if (!currentText()) return;
    updateDisplay(`${currentText()}^`);
    justEvaluated = false;
  }

  function toggleSign() {
    clearError();
    if (!currentText()) {
      updateDisplay("-");
      return;
    }
    updateDisplay(`-(${currentText()})`);
    justEvaluated = false;
  }

  function factorialAction() {
    clearError();
    if (!currentText()) return;
    updateDisplay(`${currentText()}!`);
    justEvaluated = false;
  }

  function backspace() {
    clearError();
    if (justEvaluated) {
      updateDisplay("");
      justEvaluated = false;
      return;
    }
    updateDisplay(currentText().slice(0, -1));
  }

  function setAngleMode(mode) {
    angleMode = mode;
    angleIndicator.textContent = mode;

    $$("[data-action='angle']").forEach((button) => {
      const active = button.dataset.value === mode;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function updateMemoryIndicator() {
    memoryIndicator.textContent = `M: ${formatResult(memory)}`;
  }

  function memoryValue() {
    try {
      return currentText() ? parseExpression(currentText()) : lastAnswer;
    } catch {
      return lastAnswer;
    }
  }

  function memoryAdd() {
    memory += memoryValue();
    updateMemoryIndicator();
  }

  function memorySubtract() {
    memory -= memoryValue();
    updateMemoryIndicator();
  }

  function handleAction(action, value) {
    switch (action) {
      case "number": appendText(value); break;
      case "operator": appendText(value); break;
      case "paren": appendText(value); break;
      case "constant": insertConstant(value); break;
      case "function": insertFunction(value); break;
      case "square": square(); break;
      case "power": power(); break;
      case "factorial": factorialAction(); break;
      case "sign": toggleSign(); break;
      case "equals": calculate(); break;
      case "backspace": backspace(); break;
      case "clear":
        updateDisplay("");
        clearError();
        justEvaluated = false;
        break;
      case "angle": setAngleMode(value); break;
      case "memory-clear":
        memory = 0;
        updateMemoryIndicator();
        break;
      case "memory-recall":
        appendText(formatResult(memory));
        break;
      case "memory-add":
        memoryAdd();
        break;
      case "memory-subtract":
        memorySubtract();
        break;
    }
  }

  $$(".key, .mode-button, .utility-button").forEach((button) => {
    button.addEventListener("click", () => {
      handleAction(button.dataset.action, button.dataset.value);
    });
  });

  themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      themeToggle.textContent = "☼";
      themeToggle.setAttribute("aria-label", "Enable dark mode");
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      themeToggle.textContent = "☽";
      themeToggle.setAttribute("aria-label", "Disable dark mode");
    }
  });

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
    mobileNav.hidden = isExpanded;
  });

  $$("#mobileNav a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.hidden = true;
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    });
  });

  document.addEventListener("keydown", (event) => {
    const key = event.key;

    if (/^[0-9.]$/.test(key)) {
      event.preventDefault();
      appendText(key);
      return;
    }

    if (["+", "-", "*", "/", "^", "%", "(", ")"].includes(key)) {
      event.preventDefault();
      appendText(key);
      return;
    }

    if (key === "Enter" || key === "=") {
      event.preventDefault();
      calculate();
      return;
    }

    if (key === "Backspace") {
      event.preventDefault();
      backspace();
      return;
    }

    if (key === "Escape") {
      event.preventDefault();
      updateDisplay("");
      clearError();
      justEvaluated = false;
    }
  });

  const yearSpan = $("#year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  updateMemoryIndicator();
  setAngleMode("DEG");
})();
