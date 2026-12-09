(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const buttons = [...document.querySelectorAll(".unit-button")];
  const form = $("#percentageForm");
  const formError = $("#formError");
  const resultPanel = $("#resultPanel");
  const themeToggle = $("#themeToggle");
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");

  let mode = "percent-of";

  const yearSpan = $("#year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // Restore the user's theme preference when available.
  const savedTheme = localStorage.getItem("toolsdara-theme");
  if (savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    themeToggle.textContent = "☽";
  }

  themeToggle.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("toolsdara-theme", "light");
      themeToggle.textContent = "☼";
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("toolsdara-theme", "dark");
      themeToggle.textContent = "☽";
    }
  });

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
    mobileNav.hidden = isExpanded;
  });

  const fieldConfig = {
    "percent-of": {
      labels: ["What is", "of"],
      suffixes: ["%", ""],
      placeholders: ["e.g. 15", "e.g. 200"],
      hints: ["Enter the percentage.", "Enter the total number."]
    },
    "what-percent": {
      labels: ["", "is what percent of"],
      suffixes: ["", ""],
      placeholders: ["e.g. 30", "e.g. 200"],
      hints: ["Enter the part.", "Enter the total number."]
    },
    "percent-change": {
      labels: ["From", "To"],
      suffixes: ["", ""],
      placeholders: ["e.g. 80", "e.g. 100"],
      hints: ["Enter the original value.", "Enter the new value."]
    }
  };

  function updateMode(nextMode) {
    mode = nextMode;
    const config = fieldConfig[mode];

    buttons.forEach((button) => {
      const active = button.dataset.mode === mode;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    $("#fieldLabelOne").textContent = config.labels[0];
    $("#fieldLabelTwo").textContent = config.labels[1];
    $("#fieldOne").placeholder = config.placeholders[0];
    $("#fieldTwo").placeholder = config.placeholders[1];
    $("#fieldHintOne").textContent = config.hints[0];
    $("#fieldHintTwo").textContent = config.hints[1];

    const oneSuffix = $("#fieldSuffixOne");
    const twoSuffix = $("#fieldSuffixTwo");
    oneSuffix.textContent = config.suffixes[0];
    twoSuffix.textContent = config.suffixes[1];
    oneSuffix.hidden = !config.suffixes[0];
    twoSuffix.hidden = !config.suffixes[1];

    formError.hidden = true;
    formError.textContent = "";
    resultPanel.hidden = true;
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => updateMode(button.dataset.mode));
  });

  function formatNumber(value) {
    if (!Number.isFinite(value)) return "—";
    const rounded = Math.round((value + Number.EPSILON) * 100000) / 100000;
    return rounded.toLocaleString("en-US", {
      maximumFractionDigits: 5
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formError.hidden = true;
    formError.textContent = "";

    const first = Number.parseFloat($("#fieldOne").value);
    const second = Number.parseFloat($("#fieldTwo").value);

    if (!Number.isFinite(first) || !Number.isFinite(second)) {
      formError.textContent = "Please enter valid numbers in both fields.";
      formError.hidden = false;
      resultPanel.hidden = true;
      return;
    }

    let result;
    let title;
    let message;

    if (mode === "percent-of") {
      result = (first / 100) * second;
      title = `${formatNumber(first)}% of ${formatNumber(second)}`;
      message = `${formatNumber(first)}% × ${formatNumber(second)} = ${formatNumber(result)}`;
    } else if (mode === "what-percent") {
      if (second === 0) {
        formError.textContent = "The total cannot be zero for this calculation.";
        formError.hidden = false;
        resultPanel.hidden = true;
        return;
      }
      result = (first / second) * 100;
      title = `${formatNumber(first)} is what percent of ${formatNumber(second)}?`;
      message = `${formatNumber(first)} ÷ ${formatNumber(second)} × 100 = ${formatNumber(result)}%`;
    } else {
      if (first === 0) {
        formError.textContent = "The original value cannot be zero for percentage change.";
        formError.hidden = false;
        resultPanel.hidden = true;
        return;
      }
      result = ((second - first) / Math.abs(first)) * 100;
      const direction = result > 0 ? "increase" : result < 0 ? "decrease" : "no change";
      title = `Percentage ${direction}`;
      message = `Change from ${formatNumber(first)} to ${formatNumber(second)}`;
    }

    $("#resultValue").textContent = formatNumber(result);
    $("#resultUnit").textContent = mode === "percent-of" ? "" : "%";
    $("#resultLabel").textContent = title;
    $("#resultMessage").textContent = message;
    resultPanel.hidden = false;
  });

  form.addEventListener("reset", () => {
    formError.hidden = true;
    formError.textContent = "";
    resultPanel.hidden = true;
  });
})();