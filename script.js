window.__siteScriptLoaded = true;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const navColors = ["#1d4ed8", "#2563eb", "#4f46e5", "#6d28d9", "#2c2c32"];

// Small icons that match each page. Drawn here so every menu stays in sync.
const navIcons = {
  "index.html": "M4 10.5 12 4l8 6.5V20H4z",
  "about.html": "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z M12 10.5v6 M12 7.5h.01",
  "equipment.html": "M4 8h16v10H4z M8 8V6h8v2 M9 13h6",
  "programs.html": "M7 4h10v16H7z M9 8h6 M9 12h6 M9 16h4",
  "community-teen.html": "M12 4.5a2.4 2.4 0 0 0-2.4 2.4v4.2a2.4 2.4 0 0 0 4.8 0V6.9A2.4 2.4 0 0 0 12 4.5z M7.2 11.2a4.8 4.8 0 0 0 9.6 0 M12 16v3.2 M9.2 19.2h5.6",
  "community-adult.html": "M12 11a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z M5.5 19.5c1-3 3.2-4.5 6.5-4.5s5.5 1.5 6.5 4.5",
  "hours.html": "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M12 8v4.5l3 1.8",
  "contact.html": "M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z M12 11.2a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2z",
};

function makeNavIcon(href, label) {
  const key = (href || "").split("/").pop().split("#")[0];
  const path = label === "Community" || label === "Teen" || label === "Adult"
    ? (label === "Teen"
      ? navIcons["community-teen.html"]
      : label === "Adult"
        ? navIcons["community-adult.html"]
        : "M8.5 11a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z M15.5 11a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z M3.8 19c.7-2.3 2.4-3.5 4.7-3.5 1.2 0 2.2.3 3 1 M12.5 16.6c.8-.7 1.8-1.1 3-1.1 2.3 0 4 1.2 4.7 3.5")
    : navIcons[key];
  if (!path) return null;

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "nav-icon");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");

  path.split(" M").forEach((segment, index) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", "path");
    node.setAttribute("d", index === 0 ? segment : "M" + segment);
    svg.appendChild(node);
  });

  return svg;
}

function nudgeIcon(icon) {
  if (!icon || !window.anime || reduceMotion) return;
  anime.animate(icon, {
    y: ["0rem", "-0.18rem"],
    rotate: [0, -10],
    duration: 180,
    alternate: true,
    ease: "inOutSine",
  });
}

function pressButton(button) {
  if (!button || !window.anime || reduceMotion) return;
  anime.animate(button, {
    scale: [1, 0.96],
    duration: 120,
    alternate: true,
    ease: "inOutSine",
  });
}

// Split nav words into letters so a click can wiggle them.
document.querySelectorAll(".site-nav nav a").forEach((link) => {
  const label = link.textContent.trim();
  const icon = makeNavIcon(link.getAttribute("href"), label);
  link.textContent = "";
  link.setAttribute("aria-label", label);
  if (icon) link.appendChild(icon);

  const words = document.createElement("span");
  words.className = "nav-label";
  [...label].forEach((character) => {
    const letter = document.createElement("span");
    letter.className = "letter";
    letter.textContent = character === " " ? "\u00a0" : character;
    words.appendChild(letter);
  });
  link.appendChild(words);

  link.addEventListener("pointerenter", () => nudgeIcon(link.querySelector(".nav-icon")));

  link.addEventListener("click", () => {
    if (!window.anime || reduceMotion) return;
    const letters = link.querySelectorAll(".letter");
    letters.forEach((letter, index) => {
      letter.style.color = link.getAttribute("aria-current") === "page" ? "#fff" : navColors[index % navColors.length];
    });
    nudgeIcon(link.querySelector(".nav-icon"));
    pressButton(link);
    anime.animate(letters, {
      y: "-0.28rem",
      rotate: [-8, 8],
      duration: 160,
      alternate: true,
      ease: "inOutSine",
      delay: anime.stagger(30),
      onComplete: () => {
        letters.forEach((letter) => {
          letter.style.color = "";
          letter.style.transform = "";
        });
      },
    });
  });
});

// Community menu: hover opens Teen and Adult. A tap opens it on a computer.
document.querySelectorAll(".nav-drop").forEach((drop) => {
  const toggle = drop.querySelector(".nav-drop-toggle");
  const menu = drop.querySelector(".nav-menu");
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    drop.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (open && window.anime && !reduceMotion) {
      anime.animate(menu, {
        opacity: [0, 1],
        y: ["-0.4rem", "0rem"],
        duration: 220,
        ease: "outQuad",
      });
    }
  };

  drop.addEventListener("pointerenter", () => setOpen(true));
  drop.addEventListener("pointerleave", () => setOpen(false));

  toggle.addEventListener("click", (event) => {
    event.preventDefault();
    setOpen(!drop.classList.contains("is-open"));
  });
});

document.querySelectorAll(".page-move a, footer a, .scroll-cue, .community-switch a").forEach((button) => {
  const label = button.textContent.trim();
  const icon = makeNavIcon(button.getAttribute("href"), label);
  if (icon && !button.querySelector(".nav-icon")) {
    button.insertBefore(icon, button.firstChild);
  }
  button.addEventListener("pointerenter", () => {
    nudgeIcon(button.querySelector(".nav-icon"));
    pressButton(button);
  });
  button.addEventListener("click", () => pressButton(button));
});

// Clickable map on the Contact page.
const mapEl = document.querySelector("#map");
const mapsUrl = "https://www.google.com/maps/search/?api=1&query=1400+North+Broad+Street+Philadelphia+PA+19121";

if (mapEl && window.L) {
  const lab = [39.9749831, -75.1591506];
  const map = L.map(mapEl).setView(lab, 16);

  L.tileLayer("https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap France &copy; OpenStreetMap contributors",
  }).addTo(map);

  L.marker(lab).addTo(map).bindPopup("Columbia North YMCA");

  map.on("click", () => {
    window.open(mapsUrl, "_blank", "noopener");
  });
}

// Gentle page entrance with Anime.js. Remove this block to show pages at once.
function showPageNow() {
  document.documentElement.classList.remove("motion");
  document.querySelectorAll(".home img, .page, .page li, .community .reveal, .community li, .video-stage").forEach((element) => {
    element.style.opacity = "";
    element.style.transform = "";
  });
}

if (document.documentElement.classList.contains("motion") && window.anime && !reduceMotion) {
  const { animate, stagger } = anime;
  const logo = document.querySelector(".home img");
  const page = document.querySelector(".page");
  const items = document.querySelectorAll(".page li");

  if (logo) {
    animate(logo, {
      opacity: [0, 1],
      y: ["1.15rem", "0rem"],
      duration: 750,
      ease: "outQuad",
      onComplete: () => {
        logo.style.opacity = "1";
        logo.style.transform = "";
      },
    });
  }

  if (page) {
    animate(page, {
      opacity: [0, 1],
      y: ["0.7rem", "0rem"],
      duration: 480,
      ease: "outQuad",
      onComplete: () => {
        page.style.opacity = "1";
        page.style.transform = "";
      },
    });
  }

  if (items.length) {
    animate(items, {
      opacity: [0, 1],
      y: ["0.45rem", "0rem"],
      duration: 360,
      delay: stagger(80),
      ease: "outQuad",
      onComplete: () => {
        items.forEach((item) => {
          item.style.opacity = "1";
          item.style.transform = "";
        });
      },
    });
  }

  const communityBits = document.querySelectorAll(".community .reveal");
  const communityItems = document.querySelectorAll(".community li");
  const videoStage = document.querySelector(".video-stage");

  if (communityBits.length) {
    animate(communityBits, {
      opacity: [0, 1],
      y: ["2.4rem", "0rem"],
      scale: [0.96, 1],
      duration: 780,
      delay: stagger(160),
      ease: "outQuad",
      onComplete: () => {
        communityBits.forEach((bit) => {
          bit.style.opacity = "1";
          bit.style.transform = "";
        });
      },
    });
  }

  if (videoStage) {
    animate(videoStage, {
      opacity: [0, 1],
      y: ["1.6rem", "0rem"],
      scale: [0.92, 1],
      duration: 900,
      delay: 420,
      ease: "outQuad",
      onComplete: () => {
        videoStage.style.opacity = "1";
        videoStage.style.transform = "";
      },
    });
  }

  if (communityItems.length) {
    animate(communityItems, {
      opacity: [0, 1],
      x: ["-0.8rem", "0rem"],
      duration: 420,
      delay: stagger(70, { start: 520 }),
      ease: "outQuad",
      onComplete: () => {
        communityItems.forEach((item) => {
          item.style.opacity = "1";
          item.style.transform = "";
        });
      },
    });
  }

  window.setTimeout(showPageNow, 2800);
} else {
  showPageNow();
}

// Home page: scroll sections animate in, and cards respond when someone points or clicks.
const homeCards = document.querySelectorAll(".home-card");

homeCards.forEach((card) => {
  const label = (card.querySelector(".kicker") || {}).textContent || "";
  const iconLabel = label.includes("Teen") ? "Teen" : label.includes("Adult") ? "Adult" : label;
  const icon = makeNavIcon(card.getAttribute("href"), iconLabel === "Teen" || iconLabel === "Adult" ? iconLabel : "");
  if (!icon) return;
  icon.classList.add("card-icon");
  card.insertBefore(icon, card.firstChild);
  card.addEventListener("pointerenter", () => nudgeIcon(icon));
});
const scrollCue = document.querySelector(".scroll-cue");

if (scrollCue) {
  scrollCue.addEventListener("click", (event) => {
    const target = document.querySelector("#explore");
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });

  if (window.anime && !reduceMotion) {
    anime.animate(scrollCue, {
      y: ["0rem", "0.4rem"],
      duration: 900,
      alternate: true,
      loop: true,
      ease: "inOutSine",
    });
  }
}

if (homeCards.length && window.anime && !reduceMotion) {
  const { animate, stagger } = anime;

  homeCards.forEach((card) => {
    card.style.opacity = "0";
    card.style.transform = "translateY(1.6rem)";
  });

  const revealCard = (card, delay) => {
    if (card.dataset.shown === "yes") return;
    card.dataset.shown = "yes";
    animate(card, {
      opacity: [0, 1],
      y: ["1.6rem", "0rem"],
      scale: [0.97, 1],
      duration: 700,
      delay,
      ease: "outQuad",
      onComplete: () => {
        card.style.opacity = "1";
        card.style.transform = "";
      },
    });
  };

  const revealCardsInReach = () => {
    let order = 0;
    homeCards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
        revealCard(card, order * 90);
        order += 1;
      } else if (rect.bottom <= 0) {
        revealCard(card, 0);
      }
    });
  };

  revealCardsInReach();
  window.addEventListener("scroll", revealCardsInReach, { passive: true });
  window.addEventListener("resize", revealCardsInReach);

  homeCards.forEach((card) => {
    card.addEventListener("pointerenter", () => {
      animate(card, {
        y: "-0.35rem",
        duration: 220,
        ease: "outQuad",
      });
    });

    card.addEventListener("pointerleave", () => {
      animate(card, {
        y: "0rem",
        duration: 220,
        ease: "outQuad",
      });
    });

    card.addEventListener("click", () => {
      pressButton(card);
    });
  });

  window.setTimeout(() => {
    homeCards.forEach((card) => {
      card.style.opacity = "1";
      if (card.dataset.shown !== "yes") card.style.transform = "";
    });
  }, 8000);
}

// Photos keep changing on their own. Home switches once when Explore comes up.
const slides = document.querySelectorAll(".bg img:not(.bg-explore-photo)");
const homeSection = document.querySelector(".home");
const exploreSection = document.querySelector("#explore");
const siteNav = document.querySelector(".site-nav");
const bg = document.querySelector(".bg");

function setNavHeight() {
  if (!siteNav) return;
  document.documentElement.style.setProperty("--nav-height", siteNav.offsetHeight + "px");
}

setNavHeight();
window.addEventListener("resize", setNavHeight);

let slideIndex = 0;
let exploreBackground = false;

if (slides.length > 1 && !reduceMotion) {
  setInterval(() => {
    if (exploreBackground) return;
    slides[slideIndex].classList.remove("is-visible");
    slideIndex = (slideIndex + 1) % slides.length;
    slides[slideIndex].classList.add("is-visible");
  }, 5000);
}

if (homeSection && exploreSection && bg) {
  const syncExploreBackground = () => {
    setNavHeight();
    const top = exploreSection.getBoundingClientRect().top;
    const start = window.innerHeight * 1.15;
    const end = window.innerHeight * 0.42;
    let blend = (start - top) / (start - end);
    blend = Math.min(Math.max(blend, 0), 1);

    if (reduceMotion) blend = top < window.innerHeight * 0.72 ? 1 : 0;
    else blend = blend * blend * (3 - 2 * blend);

    exploreBackground = blend > 0.02;
    bg.classList.toggle("is-explore", exploreBackground);
    bg.style.setProperty("--explore-blend", blend.toFixed(3));
  };

  syncExploreBackground();
  window.addEventListener("scroll", syncExploreBackground, { passive: true });
  window.addEventListener("resize", syncExploreBackground);
}
