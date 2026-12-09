(() => {
  "use strict";

  const $ = s => document.querySelector(s);
  const scaleButtons = [...document.querySelectorAll(".unit-button")];
  const subjectRows = $("#subjectRows");
  const addRowBtn = $("#addRowBtn");
  const formError = $("#formError");
  const resultPanel = $("#resultPanel");
  const themeToggle = $("#themeToggle");
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");
  const cgpaForm = $("#cgpaForm");

  let scale = 10; // 10-point or 4-point grading scale

  // Dynamic current year
  const yearSpan = $("#year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // Dark mode toggle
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

  // Mobile menu toggle
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    mobileNav.hidden = isExpanded;
  });

  // Build one subject row
  function createRow() {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="text" class="subject-input" placeholder="e.g. Mathematics" aria-label="Subject name"></td>
      <td><input type="number" class="credit-input" min="0.5" max="10" step="0.5" placeholder="e.g. 4" aria-label="Credit hours" required></td>
      <td><input type="number" class="grade-input" min="0" max="${scale}" step="0.1" placeholder="e.g. ${scale === 10 ? "8.5" : "3.5"}" aria-label="Grade point" required></td>
      <td class="col-remove"><button type="button" class="remove-row-btn" aria-label="Remove this subject row">✕</button></td>
    `;
    return tr;
  }

  function refreshRemoveButtons() {
    const rows = subjectRows.querySelectorAll("tr");
    const disable = rows.length <= 1;
    rows.forEach(row => {
      row.querySelector(".remove-row-btn").disabled = disable;
    });
  }

  function attachRemoveHandler(row) {
    row.querySelector(".remove-row-btn").addEventListener("click", () => {
      if (subjectRows.querySelectorAll("tr").length > 1) {
        row.remove();
        refreshRemoveButtons();
        resultPanel.hidden = true;
      }
    });
  }

  // Wire up remove buttons already in the initial static markup
  subjectRows.querySelectorAll("tr").forEach(attachRemoveHandler);
  refreshRemoveButtons();

  // Add subject row
  addRowBtn.addEventListener("click", () => {
    const row = createRow();
    subjectRows.appendChild(row);
    attachRemoveHandler(row);
    refreshRemoveButtons();
    row.querySelector(".subject-input").focus();
  });

  // Grading scale switcher (10-point / 4-point)
  scaleButtons.forEach(btn => btn.addEventListener("click", () => {
    scale = Number(btn.dataset.scale);
    scaleButtons.forEach(b => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });

    // Update max/placeholder on every existing grade-point input
    subjectRows.querySelectorAll(".grade-input").forEach(input => {
      input.max = String(scale);
      input.placeholder = scale === 10 ? "e.g. 8.5" : "e.g. 3.5";
    });

    formError.hidden = true;
    formError.textContent = "";
    resultPanel.hidden = true;
  }));

  function classify(cgpa, scaleUsed) {
    if (scaleUsed === 10) {
      if (cgpa >= 9) return "Outstanding";
      if (cgpa >= 7) return "Good to Excellent";
      if (cgpa >= 5) return "Average";
      return "Below Average";
    }
    if (cgpa >= 3.5) return "Outstanding";
    if (cgpa >= 2.5) return "Good to Excellent";
    if (cgpa >= 1.5) return "Average";
    return "Below Average";
  }

  // Form submit handler
  cgpaForm.addEventListener("submit", event => {
    event.preventDefault();
    formError.hidden = true;
    formError.textContent = "";

    const rows = [...subjectRows.querySelectorAll("tr")];
    let totalCredits = 0;
    let totalPoints = 0;
    let validRows = 0;

    for (const row of rows) {
      const creditRaw = row.querySelector(".credit-input").value;
      const gradeRaw = row.querySelector(".grade-input").value;

      if (creditRaw === "" && gradeRaw === "") continue; // skip fully empty rows

      const credit = parseFloat(creditRaw);
      const grade = parseFloat(gradeRaw);

      if (isNaN(credit) || credit <= 0 || isNaN(grade) || grade < 0 || grade > scale) {
        formError.textContent = `Please enter a valid credit hour and a grade point between 0 and ${scale} for every subject.`;
        formError.hidden = false;
        resultPanel.hidden = true;
        return;
      }

      totalCredits += credit;
      totalPoints += credit * grade;
      validRows++;
    }

    if (validRows === 0 || totalCredits === 0) {
      formError.textContent = "Please add at least one subject with credit hours and a grade point.";
      formError.hidden = false;
      resultPanel.hidden = true;
      return;
    }

    let cgpa = totalPoints / totalCredits;
    cgpa = Math.round(cgpa * 100) / 100;

    const category = classify(cgpa, scale);

    $("#cgpaValue").textContent = cgpa.toFixed(2);
    $("#cgpaScaleLabel").textContent = `/ ${scale}`;
    $("#cgpaCategory").textContent = category;
    $("#cgpaMessage").textContent = `Calculated from ${validRows} subject${validRows > 1 ? "s" : ""} on the ${scale}-point scale.`;
    $("#totalCredits").textContent = totalCredits.toFixed(1);

    const percentageWrap = $("#percentageWrap");
    if (scale === 10) {
      const percentage = Math.min(100, Math.max(0, (cgpa - 0.75) * 10));
      $("#equivalentPercentage").textContent = `${percentage.toFixed(1)}%`;
      percentageWrap.hidden = false;
    } else {
      percentageWrap.hidden = true;
    }

    resultPanel.hidden = false;
  });

  // Reset button / form reset
  cgpaForm.addEventListener("reset", () => {
    formError.hidden = true;
    formError.textContent = "";
    resultPanel.hidden = true;

    // Trim back down to 3 empty rows for a clean slate
    window.setTimeout(() => {
      subjectRows.innerHTML = "";
      for (let i = 0; i < 3; i++) {
        const row = createRow();
        subjectRows.appendChild(row);
        attachRemoveHandler(row);
      }
      refreshRemoveButtons();
    }, 0);
  });
})();
