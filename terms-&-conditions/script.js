(() => {
  "use strict";

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  /* ---------- Dynamic current year ---------- */
  const yearSpan = $("#year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  /* ---------- Dark mode toggle ---------- */
  const themeToggle = $("#themeToggle");
  if (themeToggle) {
    const stored = null; // no persistence: local storage intentionally unused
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

  /* ---------- Mobile menu toggle ---------- */
  const menuToggle = $("#menuToggle");
  const mobileNav = $("#mobileNav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      mobileNav.hidden = isExpanded;
    });
  }

  /* ---------- Help & FAQ: live search filter ---------- */
  const helpSearch = $("#helpSearch");
  if (helpSearch) {
    const items = $$(".faq-item");
    const groups = $$(".faq-group");
    const noResults = $("#noResults");

    helpSearch.addEventListener("input", () => {
      const query = helpSearch.value.trim().toLowerCase();
      let visibleCount = 0;

      items.forEach(item => {
        const text = item.textContent.toLowerCase();
        const matches = query === "" || text.includes(query);
        item.hidden = !matches;
        if (matches) visibleCount++;
      });

      groups.forEach(group => {
        const visibleInGroup = group.querySelectorAll(".faq-item:not([hidden])").length;
        group.hidden = visibleInGroup === 0;
      });

      if (noResults) {
        noResults.classList.toggle("show", visibleCount === 0);
      }
    });
  }

  /* ---------- Blog / newsletter form ---------- */
  const newsletterForm = $("#newsletterForm");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", event => {
      event.preventDefault();
      const note = $("#newsletterNote");
      const emailField = $("#newsletterEmail");
      if (emailField && emailField.validity.valid) {
        if (note) note.textContent = "Thanks — please check your inbox to confirm your subscription.";
        newsletterForm.reset();
      } else if (note) {
        note.textContent = "Please enter a valid email address.";
      }
    });
  }

  /* ---------- Legal pages: highlight active table-of-contents entry ---------- */
  const tocLinks = $$(".toc-list a");
  if (tocLinks.length) {
    const sections = tocLinks
      .map(link => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            tocLinks.forEach(link => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      }, { rootMargin: "-40% 0px -50% 0px" });

      sections.forEach(section => observer.observe(section));
    }
  }
})();
