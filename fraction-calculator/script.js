(() => {
  "use strict";

  const $ = s => document.querySelector(s);
  const opButtons = [...document.querySelectorAll(".unit-button")];
  const operatorSymbol = $("#operatorSymbol");
  const formError = $("#formError");
  const resultPanel = $("#resultPanel");
  const themeToggle = $("#themeToggle");
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");

  const OP_SYMBOLS = { add: "+", subtract: "−", multiply: "×", divide: "÷" };
  let operation = "add";

  // Dynamic current year set
  const yearSpan = $("#year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // Dark Mode Toggle
  themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      themeToggle.textContent = "☼";
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      themeToggle.textContent = "☽";
    }
  });

  // Mobile Menu Toggle
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    mobileNav.hidden = isExpanded;
  });

  // Operation Switcher
  opButtons.forEach(btn => btn.addEventListener("click", () => {
    operation = btn.dataset.op;
    opButtons.forEach(b => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    operatorSymbol.textContent = OP_SYMBOLS[operation];

    formError.hidden = true;
    formError.textContent = "";
    resultPanel.hidden = true;
  }));

  // Math helpers
  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      [a, b] = [b, a % b];
    }
    return a || 1;
  }

  function simplify(num, den) {
    if (den < 0) {
      num = -num;
      den = -den;
    }
    const divisor = gcd(num, den);
    return { num: num / divisor, den: den / divisor };
  }

  function toMixed(num, den) {
    const whole = Math.trunc(num / den);
    const remainder = Math.abs(num % den);
    if (remainder === 0) return `${whole}`;
    if (whole === 0) return `${num}/${den}`;
    return `${whole} ${remainder}/${den}`;
  }

  // Form Submit Handler
  $("#fractionForm").addEventListener("submit", event => {
    event.preventDefault();
    formError.hidden = true;
    formError.textContent = "";

    const num1 = parseInt($("#num1").value, 10);
    const den1 = parseInt($("#den1").value, 10);
    const num2 = parseInt($("#num2").value, 10);
    const den2 = parseInt($("#den2").value, 10);

    if (isNaN(num1) || isNaN(den1) || isNaN(num2) || isNaN(den2)) {
      formError.textContent = "Please enter a numerator and denominator for both fractions.";
      formError.hidden = false;
      resultPanel.hidden = true;
      return;
    }

    if (den1 === 0 || den2 === 0) {
      formError.textContent = "Denominators cannot be zero.";
      formError.hidden = false;
      resultPanel.hidden = true;
      return;
    }

    if (operation === "divide" && num2 === 0) {
      formError.textContent = "Cannot divide by a fraction equal to zero.";
      formError.hidden = false;
      resultPanel.hidden = true;
      return;
    }

    let resultNum, resultDen;

    switch (operation) {
      case "add":
        resultNum = (num1 * den2) + (num2 * den1);
        resultDen = den1 * den2;
        break;
      case "subtract":
        resultNum = (num1 * den2) - (num2 * den1);
        resultDen = den1 * den2;
        break;
      case "multiply":
        resultNum = num1 * num2;
        resultDen = den1 * den2;
        break;
      case "divide":
        resultNum = num1 * den2;
        resultDen = den1 * num2;
        break;
      default:
        return;
    }

    const simplified = simplify(resultNum, resultDen);
    const decimal = simplified.num / simplified.den;
    const mixed = toMixed(simplified.num, simplified.den);
    const simplifiedText = simplified.den === 1 ? `${simplified.num}` : `${simplified.num}/${simplified.den}`;

    $("#resultNumerator").textContent = simplified.num;
    $("#resultDenominator").textContent = simplified.den;
    $("#resultFraction").textContent = simplifiedText;
    $("#resultMessage").textContent = `${num1}/${den1} ${OP_SYMBOLS[operation]} ${num2}/${den2} = ${simplifiedText}`;

    $("#factSimplified").textContent = simplifiedText;
    $("#factDecimal").textContent = Number.isFinite(decimal) ? decimal.toFixed(4).replace(/0+$/, "").replace(/\.$/, "") : "—";
    $("#factMixed").textContent = mixed;

    resultPanel.hidden = false;
  });

  // Reset Button Handler
  $("#fractionForm").addEventListener("reset", () => {
    formError.hidden = true;
    formError.textContent = "";
    resultPanel.hidden = true;
  });
})();
