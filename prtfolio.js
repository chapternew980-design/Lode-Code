
import * as Security from "./security.js";

    const counters = document.querySelectorAll(".counter");
    const animateCounter = (el) => {
      const target = parseInt(el.dataset.target, 10);
      const pad = el.dataset.pad === "true";
      const suffix = el.dataset.suffix || "";
      const duration = 1200;
      const startTime = performance.now();
      const update = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(eased * target);
        const formatted = pad && current < 10 ? `0${current}` : `${current}`;
        el.textContent = `${formatted}${suffix}`;
        if (progress < 1) requestAnimationFrame(update);
      };
      requestAnimationFrame(update);
    };
    if ("IntersectionObserver" in window) {
      const counterObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.35 });
      counters.forEach(counter => counterObserver.observe(counter));
    }

    // Reveal content only when it approaches the viewport.
    const revealElements = document.querySelectorAll(`
      .section2 .section-tag,
      .section2 h2,
      .section2 .about-desc,
      .section2 .about-actions,
      .section2 .stats-row,
      .section2 .wt,
      .section2 .abs,
      .section3 .section-tag,
      .section3 h2,
      .section3 .projects-intro,
      .section3 .pr,
      .section3 .spanr,
      .section3 .project-stats-bar,
      #section-hobbies .section-tag,
      #section-hobbies h2,
      #section-hobbies .hobbies-intro,
      #section-hobbies .science-card,
      .section4 .contact-header,
      .section4 .concard,
      .contact-footer > *
    `);

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: "0px 0px -20px 0px"
  });

  revealElements.forEach((el, index) => {
    el.classList.add("reveal");
    el.style.transitionDelay = `${(index % 3) * 35}ms`;
    revealObserver.observe(el);
  });
} else {
  revealElements.forEach(el => {
    el.classList.add("show");
  });
}
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -20px 0px" });

      revealElements.forEach((el, index) => {
        el.classList.add("reveal");
        el.style.transitionDelay = `${(index % 3) * 35}ms`;
        revealObserver.observe(el);
      });
    }

    // Copy contact details with a clear fallback message.
    document.querySelectorAll(".copy-trigger").forEach(btn => {
      btn.addEventListener("click", async () => {
        const original = btn.textContent;
        try {
          if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
          await navigator.clipboard.writeText(btn.dataset.copy || "");
          btn.textContent = "Copied!";
        } catch {
          btn.textContent = "Copy unavailable";
        }
        window.setTimeout(() => { btn.textContent = original; }, 1800);
      });
    });

    // Shared modal controls: update accessibility state, focus, and page scrolling.
    let lastFocusedElement = null;

    function openModal(modal) {
      if (!modal) return;
      lastFocusedElement = document.activeElement;
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      const dialog = modal.querySelector(".modal-card");
      dialog?.setAttribute("role", "dialog");
      dialog?.setAttribute("aria-modal", "true");
      requestAnimationFrame(() => {
        (modal.querySelector(".modal-close") || dialog)?.focus();
      });
    }

    function closeModal(modal) {
      if (!modal) return;
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      if (modal.id === "enlargeModal") enlargeFrame.src = "";
      if (!document.querySelector(".modal-backdrop.open")) {
        document.body.classList.remove("modal-open");
        lastFocusedElement?.focus();
        lastFocusedElement = null;
      }
    }

    document.getElementById("openProfileModal").addEventListener("click", () => openModal(profileModal));

    const profileModal = document.getElementById("profileModal");
    const enlargeModal = document.getElementById("enlargeModal");
    const hobbyModal = document.getElementById("hobbyModal");
    const enlargeFrame = document.getElementById("enlargeFrame");
    const enlargeTitle = document.getElementById("enlargeTitle");
    const enlargeSubtitle = document.getElementById("enlargeSubtitle");
    const enlargeExternal = document.getElementById("enlargeExternal");
    const enlargePurpose = document.getElementById("enlargePurpose");
    const enlargeSolution = document.getElementById("enlargeSolution");
    let activeProjectName = "Project Build";

    document.querySelectorAll(".enlarge-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const src = btn.dataset.src;
        activeProjectName = btn.dataset.title || "Project Build";
        enlargeTitle.textContent = activeProjectName;
        enlargeSubtitle.textContent = btn.dataset.subtitle || "";
        document.getElementById("mStat1").textContent = btn.dataset.stat1 || "01";
        document.getElementById("mLabel1").textContent = btn.dataset.label1 || "Metric";
        document.getElementById("mStat2").textContent = btn.dataset.stat2 || "HTML";
        document.getElementById("mLabel2").textContent = btn.dataset.label2 || "Metric";
        document.getElementById("mStat3").textContent = btn.dataset.stat3 || "DRAFT";
        document.getElementById("mLabel3").textContent = btn.dataset.label3 || "Metric";
        enlargePurpose.textContent = btn.dataset.purpose || "";
        enlargeSolution.textContent = btn.dataset.solution || "";
        enlargeFrame.src = src;
        enlargeExternal.href = src;
        openModal(enlargeModal);
      });
    });

    document.getElementById("modalRequestSimilar").addEventListener("click", () => {
      closeModal(enlargeModal);
      const briefBox = document.getElementById("projectBrief");
      briefBox.value = `Hi, I'd like to discuss a project inspired by: ${activeProjectName}.\n\nDetails: `;
      document.getElementById("section4").scrollIntoView({ behavior: "smooth" });
      briefBox.focus();
    });

    document.querySelectorAll(".hobby-enlarge-card").forEach(card => {
      const showHobby = () => {
        document.getElementById("hobbyModalField").textContent = card.dataset.field || "";
        document.getElementById("hobbyModalTitle").textContent = card.dataset.title || "";
        document.getElementById("hobbyModalSummary").textContent = card.dataset.summary || "";
        document.getElementById("hobbyModalExtra").textContent = card.dataset.extra || "";
        openModal(hobbyModal);
      };
      card.addEventListener("click", showHobby);
      card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          showHobby();
        }
      });
    });

    document.querySelectorAll(".modal-close").forEach(btn => {
      btn.addEventListener("click", () => closeModal(document.getElementById(btn.dataset.close)));
    });

    document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
      backdrop.addEventListener("click", event => {
        if (event.target === backdrop) closeModal(backdrop);
      });
    });

    document.addEventListener("keydown", event => {
      const modal = document.querySelector(".modal-backdrop.open");
      if (!modal) return;
      if (event.key === "Escape") {
        closeModal(modal);
        return;
      }
      if (event.key === "Tab") {
        const focusable = [...modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
          .filter(el => el.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    // Contact choices behave like a single-select group.
    document.querySelectorAll(".option-group").forEach(group => {
      const buttons = group.querySelectorAll(".pill-btn");
      buttons.forEach(btn => {
        btn.addEventListener("click", () => {
          buttons.forEach(button => {
            button.classList.remove("active");
            button.setAttribute("aria-pressed", "false");
          });
          btn.classList.add("active");
          btn.setAttribute("aria-pressed", "true");
        });
        btn.setAttribute("aria-pressed", btn.classList.contains("active") ? "true" : "false");
      });
    });

    // Telegram opens with a prepared message. The visitor still chooses to send it.
    document.getElementById("contactForm").addEventListener("submit", event => {
      event.preventDefault();
      const projectType = document.querySelector('.option-group[data-group="projectType"] .pill-btn.active')?.dataset.value || "Website";
      const name = document.getElementById("senderName").value.trim();
      const email = document.getElementById("senderEmail").value.trim();
      const brief = document.getElementById("projectBrief").value.trim();
      const message =
        `Portfolio message:\n` +
        `Name: ${name}\n` +
        `Email: ${email}\n` +
        `Topic: ${projectType}\n` +
        `Message: ${brief}`;
      const telegramUrl = `https://t.me/edomlab?text=${encodeURIComponent(message)}`;
      window.open(telegramUrl, "_blank", "noopener,noreferrer");
    });

    // Highlight the navigation link for the section currently in view.
    const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
    const navSections = navLinks
      .map(link => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window) {
      const navObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          navLinks.forEach(link => {
            const active = link.getAttribute("href") === `#${entry.target.id}`;
            if (active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "-30% 0px -60% 0px" });
      navSections.forEach(section => navObserver.observe(section));
    }
