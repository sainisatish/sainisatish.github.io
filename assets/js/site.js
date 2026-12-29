// Theme toggle, mobile menu and current-section highlight. The page stays usable without this file.
(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector("[data-theme-toggle]");
  const menuButton = document.querySelector("[data-menu-toggle]");
  const nav = document.getElementById("site-nav");

  if (themeButton) {
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
    const theme = () => root.dataset.theme || (systemDark.matches ? "dark" : "light");
    const describe = () => {
      const next = theme() === "dark" ? "light" : "dark";
      themeButton.setAttribute("aria-label", `Switch to ${next} theme`);
    };

    themeButton.addEventListener("click", () => {
      root.dataset.theme = theme() === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", root.dataset.theme);
      } catch {
        // Storage can be blocked; the choice then lasts for this visit only.
      }
      describe();
    });
    systemDark.addEventListener("change", describe);
    describe();
  }

  if (menuButton && nav) {
    const setOpen = (open) => {
      nav.toggleAttribute("data-open", open);
      menuButton.setAttribute("aria-expanded", String(open));
    };

    menuButton.addEventListener("click", () => setOpen(!nav.hasAttribute("data-open")));
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.hasAttribute("data-open")) {
        setOpen(false);
        menuButton.focus();
      }
    });
  }

  // Mark the nav link for the section being read.
  const links = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];
  const sections = links.map((link) => document.getElementById(link.hash.slice(1))).filter(Boolean);

  if (sections.length) {
    let queued = false;
    const update = () => {
      queued = false;
      // A section counts as current once its top passes the upper third of the window.
      const line = window.innerHeight / 3;
      const atEnd = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
      // At the end of a tall window the last sections cannot reach that line, so
      // keep the one named in the address while it is still on screen.
      const chosen = sections.find((section) => `#${section.id}` === location.hash);
      const current = atEnd
        ? (chosen && chosen.getBoundingClientRect().top >= 0 ? chosen : sections[sections.length - 1])
        : sections.filter((section) => section.getBoundingClientRect().top <= line).pop() || sections[0];

      links.forEach((link) => {
        if (link.hash === `#${current.id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    };
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };

    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    // Choosing a link at the end of the page changes the address without scrolling.
    window.addEventListener("hashchange", queue);
    update();
  }
})();
