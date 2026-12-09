(() => {
  "use strict";

  const $ = s => document.querySelector(s);

  const themeToggle = $("#themeToggle");
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");
  const yearSpan = $("#year");

  // Dynamic current year in the footer
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // Dark mode toggle (shared across every page)
  if (themeToggle) {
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
  }

  // Mobile menu toggle (shared across every page)
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      mobileNav.hidden = isExpanded;
    });
  }

  // Contact form (only present on the Contact page)
  const contactForm = $("#contactForm");
  if (contactForm) {
    const formError = $("#formError");
    const formSuccess = $("#formSuccess");

    contactForm.addEventListener("submit", event => {
      event.preventDefault();

      formError.hidden = true;
      formError.textContent = "";
      formSuccess.hidden = true;
      formSuccess.textContent = "";

      const name = $("#contactName").value.trim();
      const email = $("#contactEmail").value.trim();
      const message = $("#contactMessage").value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || !email || !message) {
        formError.textContent = "Please fill in every field before sending.";
        formError.hidden = false;
        return;
      }

      if (!emailPattern.test(email)) {
        formError.textContent = "Please enter a valid email address.";
        formError.hidden = false;
        return;
      }

      // No backend is wired up yet — replace this with a real API call
      // (fetch to your form endpoint) when one is available.
      formSuccess.textContent = "Thanks, " + name + "! Your message has been noted — we'll reply by email soon.";
      formSuccess.hidden = false;
      contactForm.reset();
    });

    contactForm.addEventListener("reset", () => {
      formError.hidden = true;
      formError.textContent = "";
      formSuccess.hidden = true;
      formSuccess.textContent = "";
    });
  }
})();
