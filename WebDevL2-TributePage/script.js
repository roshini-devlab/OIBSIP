/* =====================================
   LEGACY / 1931
   Interactive Experience
   OIBSIP - Level 2 Task 2
===================================== */

// 1. LIGHT / DARK THEME

const themeToggle = document.getElementById("themeToggle");

const savedTheme = localStorage.getItem("legacy-theme");

if (savedTheme === "dark") {
  document.body.classList.add("dark-theme");
  themeToggle.textContent = "☾";
} else {
  themeToggle.textContent = "☼";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-theme");

  const isDark = document.body.classList.contains("dark-theme");

  themeToggle.textContent = isDark ? "☾" : "☼";

  localStorage.setItem("legacy-theme", isDark ? "dark" : "light");
});

// 2. SCROLL REVEAL ANIMATIONS

const revealElements = document.querySelectorAll(
  ".story-grid, .timeline-item, .achievement-card, .wisdom-section blockquote",
);

revealElements.forEach((element) => {
  element.style.opacity = "0";
  element.style.transform = "translateY(30px)";
  element.style.transition = "opacity 0.8s ease, transform 0.8s ease";
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";

        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.15,
  },
);

revealElements.forEach((element) => {
  revealObserver.observe(element);
});

// 3. SCROLL PROGRESS INDICATOR

const progressBar = document.createElement("div");

progressBar.id = "scrollProgress";

progressBar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 3px;
    width: 0%;
    background: #C46B45;
    z-index: 9999;
    transition: width 0.1s linear;
`;

document.body.appendChild(progressBar);

window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY;

  const scrollHeight =
    document.documentElement.scrollHeight - window.innerHeight;

  const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

  progressBar.style.width = `${progress}%`;
});

// 4. ACTIVE NAVIGATION

const navLinks = document.querySelectorAll(".nav-links a");

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => {
      item.style.color = "";
    });

    link.style.color = "#C46B45";
  });
});

// 5. CURRENT YEAR

const copyright = document.querySelector(".copyright");

if (copyright) {
  copyright.textContent = `© ${new Date().getFullYear()} LEGACY / 1931 · CREATED AS AN OIBSIP INTERNSHIP PROJECT`;
}

// 6. CONSOLE BRANDING

console.log(
  "%c LEGACY / 1931 ",
  "background:#172B25;color:#EDE6D5;padding:12px;font-size:18px;font-weight:bold;",
);

console.log("A life that continues to inspire. — The Kalam Story");

/* 7. INSPIRATIONAL QUOTE GENERATOR */

const quotes = [
  {
    text: "Dream, dream, dream. Dreams transform into thoughts and thoughts result in action.",
    author: "DR. A.P.J. ABDUL KALAM",
  },
  {
    text: "Excellence is a continuous process and not an accident.",
    author: "DR. A.P.J. ABDUL KALAM",
  },
  {
    text: "Thinking should become your capital asset, no matter whatever ups and downs you come across in your life.",
    author: "DR. A.P.J. ABDUL KALAM",
  },
  {
    text: "To succeed in your mission, you must have single-minded devotion to your goal.",
    author: "DR. A.P.J. ABDUL KALAM",
  },
];

const newQuoteButton = document.getElementById("newQuote");
const quoteText = document.getElementById("quoteText");
const quoteAuthor = document.getElementById("quoteAuthor");

let previousQuote = 0;

if (newQuoteButton) {
  newQuoteButton.addEventListener("click", () => {
    let randomIndex;

    do {
      randomIndex = Math.floor(Math.random() * quotes.length);
    } while (randomIndex === previousQuote);

    previousQuote = randomIndex;

    quoteText.textContent = quotes[randomIndex].text;
    quoteAuthor.textContent = "— " + quotes[randomIndex].author;
  });
}

/* BACK TO TOP FUNCTION */
const backToTop = document.getElementById("backToTop");

if (backToTop) {
  window.addEventListener("scroll", () => {
    if (window.scrollY > 400) {
      backToTop.classList.add("show");
    } else {
      backToTop.classList.remove("show");
    }
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}
