const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.documentElement.classList.add("js-enabled");

const pageName = decodeURIComponent(window.location.pathname.split("/").pop() || "Home.html");

document.querySelectorAll(".navbar").forEach((navbar) => {
  const links = navbar.querySelector(".nav-links");
  const cta = navbar.querySelector(".nav-cta");

  if (links && !navbar.querySelector(".nav-toggle")) {
    const toggle = document.createElement("button");
    toggle.className = "nav-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", "Open navigation menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = "<span></span><span></span><span></span>";
    navbar.insertBefore(toggle, links);

    const closeMenu = () => {
      document.body.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
    };

    toggle.addEventListener("click", () => {
      const isOpen = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });

    links.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });
  }

  navbar.querySelectorAll("a[href]").forEach((link) => {
    const linkName = decodeURIComponent(link.getAttribute("href").split("#")[0]);
    if (linkName === pageName) {
      link.setAttribute("aria-current", "page");
    }
  });

  if (document.body.classList.contains("contact-page") && cta) {
    cta.addEventListener("click", (event) => {
      event.preventDefault();
      document.querySelector(".contact-form-container")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      document.querySelector(".contact-form input, .contact-form textarea, .contact-form select")?.focus({ preventScroll: true });
    });
  }
});

const header = document.querySelector(".site-header");
if (header) {
  const updateHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

document.querySelectorAll('a[target="_blank"]').forEach((link) => {
  link.rel = "noopener noreferrer";
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });
});

document.querySelectorAll(".button, .landing-button, .nav-cta").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    if (reduceMotion) return;
    const rect = button.getBoundingClientRect();
    button.style.setProperty("--ripple-x", `${event.clientX - rect.left}px`);
    button.style.setProperty("--ripple-y", `${event.clientY - rect.top}px`);
    button.classList.remove("is-pressing");
    requestAnimationFrame(() => button.classList.add("is-pressing"));
  });

  button.addEventListener("animationend", () => {
    button.classList.remove("is-pressing");
  });
});

const revealItems = document.querySelectorAll(
  ".landing-content, .financial-hero-visual, .services-hero-copy, .sap-partner-hero-copy, .about-hero-copy, .contact-hero-content, .hero, .diagnostic, .expectations, .partner, .expertise, .cta, .location-card, .card, .metric, .service-card, .sap-challenge-card, .sap-fit-panel, .sap-commercial-panel, .sap-model-step, .contact-info, .contact-form-container, .about-approach-section, .about-statement-section, .investment-section"
);

if (reduceMotion) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  revealItems.forEach((item, index) => {
    item.classList.add("reveal-on-scroll");
    item.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 55}ms`);
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

const toast = document.createElement("div");
toast.className = "site-toast";
toast.setAttribute("role", "status");
toast.setAttribute("aria-live", "polite");
document.body.appendChild(toast);

let toastTimer;
const showToast = (message) => {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 4200);
};

const contactForm = document.querySelector(".contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    const formData = new FormData(contactForm);
    const subjectText = contactForm.querySelector("#subject option:checked")?.textContent || "Website enquiry";
    const name = formData.get("name");
    const email = formData.get("email");
    const message = formData.get("message");
    const mailSubject = `Corenexa enquiry: ${subjectText}`;
    const mailBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nSubject: ${subjectText}\n\n${message}`);

    window.location.href = `mailto:solutions@corenexa.com?subject=${encodeURIComponent(mailSubject)}&body=${mailBody}`;
    contactForm.reset();
    showToast("Thanks, your email app is opening with the message ready to send.");
  });
}

document.querySelectorAll(".contact-form input, .contact-form textarea, .contact-form select").forEach((field) => {
  field.addEventListener("blur", () => {
    field.classList.toggle("has-value", Boolean(field.value));
  });
});
