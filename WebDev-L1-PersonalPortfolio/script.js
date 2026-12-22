const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");

// Open and close the mobile navigation
menuToggle.addEventListener("click", () => {
  navMenu.classList.toggle("active");

  const isOpen = navMenu.classList.contains("active");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

// Close the menu after clicking a navigation link
navMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// ==============================
// DAILY FOCUS PLANNER
// ==============================

const focusTasks = document.querySelectorAll(
  ".focus-task input[type='checkbox']",
);

// Restore previously saved checklist progress
const savedFocus = JSON.parse(localStorage.getItem("opportunityFocus") || "[]");

focusTasks.forEach((checkbox, index) => {
  checkbox.checked = savedFocus[index] === true;

  checkbox.addEventListener("change", () => {
    const currentFocus = Array.from(focusTasks).map((task) => task.checked);

    localStorage.setItem("opportunityFocus", JSON.stringify(currentFocus));
  });
});
