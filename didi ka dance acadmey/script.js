"use strict";

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
const navLinks = [...document.querySelectorAll(".nav-link")];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Refined navigation background and mobile menu
function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open menu");
  nav.classList.remove("open");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
  nav.classList.toggle("open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

navLinks.forEach(link => link.addEventListener("click", closeMenu));

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeMenu();
});

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const targetId = link.getAttribute("href");
    if (targetId === "#") return;
    const target = document.querySelector(targetId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });
});

// Scroll reveals
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });

document.querySelectorAll(".reveal, .image-reveal").forEach(element => revealObserver.observe(element));

// Active navigation and header state
const sections = [...document.querySelectorAll("main section[id]")];
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
sections.forEach(section => sectionObserver.observe(section));

// Lightweight parallax and style-track drift
let ticking = false;
function updateScrollEffects() {
  const scrollY = window.scrollY;
  header.classList.toggle("scrolled", scrollY > 40);

  if (!reduceMotion) {
    const heroMedia = document.querySelector(".hero-media");
    if (heroMedia && scrollY < window.innerHeight * 1.15) {
      heroMedia.style.transform = `translate3d(0, ${scrollY * 0.12}px, 0) scale(1.03)`;
    }

    const closing = document.querySelector(".closing-bg");
    if (closing) {
      const rect = closing.parentElement.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
        closing.style.transform = `translate3d(0, ${(progress - 0.5) * -35}px, 0) scale(1.05)`;
      }
    }

    const styleTrack = document.querySelector(".style-track");
    if (styleTrack && window.innerWidth > 999) {
      styleTrack.style.transform = "none";
    }

    document.querySelectorAll(".style-media img").forEach(image => {
      const rect = image.parentElement.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        image.style.transform = `translateY(${progress * -5 + 4}%) scale(1.02)`;
      }
    });
  }

  ticking = false;
}

window.addEventListener("scroll", () => {
  if (!ticking) {
    window.requestAnimationFrame(updateScrollEffects);
    ticking = true;
  }
}, { passive: true });
updateScrollEffects();

// Editable placeholders keep contact actions safe until real details are supplied.
const toast = document.querySelector(".toast");
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

document.querySelectorAll(".js-placeholders").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();
    const type = link.dataset.type;
    const messages = {
      phone: "Phone number details are still to be added.",
      whatsapp: "WhatsApp number details are still to be added.",
      instagram: "Instagram profile link is still to be added."
    };
    showToast(messages[type] || "This detail is still to be added.");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();
