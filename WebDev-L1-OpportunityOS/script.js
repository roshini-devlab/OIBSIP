// ========================================
// OPPORTUNITY OS - CAREER COMMAND CENTER
// ========================================

const $ = (id) => document.getElementById(id);

function loadData(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

let applications = loadData("opApplications", []);
let skills = loadData("opSkills", []);
let reminders = loadData("opReminders", []);
let focusSessions = loadData("opSessions", 0);

let editingId = null;
let timerSeconds = 25 * 60;
let timerInterval = null;

function saveData() {
  localStorage.setItem("opApplications", JSON.stringify(applications));
  localStorage.setItem("opSkills", JSON.stringify(skills));
  localStorage.setItem("opReminders", JSON.stringify(reminders));
  localStorage.setItem("opSessions", JSON.stringify(focusSessions));
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// ========================================
// DASHBOARD STATISTICS
// ========================================

function updateStats() {
  $("totalApplications").textContent = applications.length;

  $("totalInterviews").textContent = applications.filter(
    (app) => app.status === "Interview",
  ).length;

  $("totalSkills").textContent = skills.length;

  $("totalSessions").textContent = focusSessions;
}

// ========================================
// APPLICATION TRACKER
// ========================================

function renderApplications() {
  const list = $("applicationList");
  const search = $("searchApplications").value.toLowerCase();
  const filter = $("filterStatus").value;

  const filtered = applications.filter((app) => {
    const matchesSearch =
      app.company.toLowerCase().includes(search) ||
      app.role.toLowerCase().includes(search);

    const matchesStatus = filter === "all" || app.status === filter;

    return matchesSearch && matchesStatus;
  });

  list.innerHTML = "";

  if (filtered.length === 0) {
    list.innerHTML = `
            <tr class="empty-row">
                <td colspan="5">No matching applications found.</td>
            </tr>
        `;
    return;
  }

  filtered.forEach((app) => {
    const row = document.createElement("tr");

    const company = document.createElement("td");
    company.textContent = app.company;

    const role = document.createElement("td");
    role.textContent = app.role;

    const date = document.createElement("td");
    date.textContent = app.date;

    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = "status status-" + app.status.toLowerCase();
    status.textContent = app.status;
    statusCell.appendChild(status);

    const actions = document.createElement("td");

    const editButton = document.createElement("button");
    editButton.className = "action-btn";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => editApplication(app.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "action-btn";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteApplication(app.id));

    actions.append(editButton, deleteButton);
    row.append(company, role, date, statusCell, actions);
    list.appendChild(row);
  });
}

function openApplicationModal(app = null) {
  $("applicationModal").classList.add("show");

  if (app) {
    editingId = app.id;
    $("companyInput").value = app.company;
    $("roleInput").value = app.role;
    $("dateInput").value = app.date;
    $("statusInput").value = app.status;
  } else {
    editingId = null;
    $("applicationForm").reset();
    $("dateInput").value = new Date().toISOString().slice(0, 10);
  }
}

function closeApplicationModal() {
  $("applicationModal").classList.remove("show");
  editingId = null;
}

function editApplication(id) {
  const app = applications.find((item) => item.id === id);
  if (app) openApplicationModal(app);
}

function deleteApplication(id) {
  if (!confirm("Delete this application?")) return;

  applications = applications.filter((app) => app.id !== id);
  saveData();
  renderApplications();
  updateStats();
  showToast("Application deleted.");
}

$("addApplicationBtn").addEventListener("click", () => openApplicationModal());
$("closeModalBtn").addEventListener("click", closeApplicationModal);

$("applicationModal").addEventListener("click", (event) => {
  if (event.target === $("applicationModal")) {
    closeApplicationModal();
  }
});

$("applicationForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const application = {
    id: editingId || Date.now(),
    company: $("companyInput").value.trim(),
    role: $("roleInput").value.trim(),
    date: $("dateInput").value,
    status: $("statusInput").value,
  };

  if (!application.company || !application.role || !application.date) {
    showToast("Please complete all fields.");
    return;
  }

  if (editingId) {
    applications = applications.map((app) =>
      app.id === editingId ? application : app,
    );
    showToast("Application updated!");
  } else {
    applications.push(application);
    showToast("New application added!");
  }

  saveData();
  renderApplications();
  updateStats();
  closeApplicationModal();
});

$("searchApplications").addEventListener("input", renderApplications);
$("filterStatus").addEventListener("change", renderApplications);

// ========================================
// EXPORT APPLICATIONS AS CSV
// ========================================

$("exportCsvBtn").addEventListener("click", () => {
  if (applications.length === 0) {
    showToast("No applications to export.");
    return;
  }

  const rows = [
    ["Company", "Role", "Date", "Status"],
    ...applications.map((app) => [app.company, app.role, app.date, app.status]),
  ];

  const csv = rows
    .map((row) =>
      row
        .map((value) => '"' + String(value).replace(/"/g, '""') + '"')
        .join(","),
    )
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "opportunity-os-applications.csv";
  link.click();

  URL.revokeObjectURL(url);
  showToast("CSV export downloaded!");
});

// ========================================
// SKILL MATRIX
// ========================================

function renderSkills() {
  const list = $("skillList");
  list.innerHTML = "";

  if (skills.length === 0) {
    list.innerHTML =
      '<p class="muted-text">Add your skills to begin tracking your growth.</p>';
    return;
  }

  skills.forEach((skill, index) => {
    const item = document.createElement("div");
    item.className = "skill-item";

    const name = document.createElement("strong");
    name.textContent = skill;

    const remove = document.createElement("button");
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      skills.splice(index, 1);
      saveData();
      renderSkills();
      updateStats();
      showToast("Skill removed.");
    });

    item.append(name, remove);
    list.appendChild(item);
  });
}

$("skillForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const input = $("skillName");
  const skill = input.value.trim();

  if (!skill) return;

  if (skills.some((item) => item.toLowerCase() === skill.toLowerCase())) {
    showToast("This skill is already added.");
    return;
  }

  skills.push(skill);
  input.value = "";

  saveData();
  renderSkills();
  updateStats();
  showToast("New skill added!");
});

// ========================================
// FOCUS TIMER
// ========================================

function displayTimer() {
  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;

  $("timerDisplay").textContent =
    String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

$("startTimerBtn").addEventListener("click", () => {
  if (timerInterval) return;

  if (timerSeconds <= 0) timerSeconds = 25 * 60;

  timerInterval = setInterval(() => {
    timerSeconds--;
    displayTimer();

    if (timerSeconds <= 0) {
      pauseTimer();
      focusSessions++;
      saveData();
      updateStats();
      showToast("Focus session completed! Great work.");
      timerSeconds = 25 * 60;
      displayTimer();
    }
  }, 1000);

  showToast("Focus session started!");
});

$("pauseTimerBtn").addEventListener("click", () => {
  pauseTimer();
  showToast("Timer paused.");
});

$("resetTimerBtn").addEventListener("click", () => {
  pauseTimer();
  timerSeconds = 25 * 60;
  displayTimer();
  showToast("Timer reset.");
});

// ========================================
// REMINDERS
// ========================================

function renderReminders() {
  const list = $("reminderList");
  list.innerHTML = "";

  if (reminders.length === 0) {
    list.innerHTML =
      '<p class="muted-text">Your upcoming reminders will appear here.</p>';
    return;
  }

  reminders.sort((a, b) => a.date.localeCompare(b.date));

  reminders.forEach((reminder) => {
    const item = document.createElement("div");
    item.className = "reminder-item";

    const details = document.createElement("div");

    const title = document.createElement("strong");
    title.textContent = reminder.title;

    const date = document.createElement("small");
    date.textContent = " — " + reminder.date;

    details.append(title, date);

    const remove = document.createElement("button");
    remove.textContent = "✕";
    remove.setAttribute("aria-label", "Delete reminder");

    remove.addEventListener("click", () => {
      reminders = reminders.filter((r) => r.id !== reminder.id);
      saveData();
      renderReminders();
      showToast("Reminder deleted.");
    });

    item.append(details, remove);
    list.appendChild(item);
  });
}

$("reminderForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const title = $("reminderTitle").value.trim();
  const date = $("reminderDate").value;

  if (!title || !date) return;

  reminders.push({
    id: Date.now(),
    title,
    date,
  });

  $("reminderForm").reset();

  saveData();
  renderReminders();
  showToast("Reminder added!");
});

// ========================================
// CAREER NOTEBOOK - AUTO SAVE
// ========================================

$("careerNotes").value = localStorage.getItem("opCareerNotes") || "";

$("careerNotes").addEventListener("input", () => {
  localStorage.setItem("opCareerNotes", $("careerNotes").value);
  $("saveIndicator").textContent = "● Saved just now";
});

// ========================================
// DARK / LIGHT THEME
// ========================================

const savedTheme = localStorage.getItem("opTheme");

if (savedTheme === "light") {
  document.body.classList.add("light-theme");
}

function updateThemeButton() {
  $("themeToggle").textContent = document.body.classList.contains("light-theme")
    ? "☾ Switch to Dark"
    : "☼ Switch to Light";
}

$("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("light-theme");

  const theme = document.body.classList.contains("light-theme")
    ? "light"
    : "dark";

  localStorage.setItem("opTheme", theme);
  updateThemeButton();
  showToast(theme === "light" ? "Light theme enabled." : "Dark theme enabled.");
});

// ========================================
// NAVIGATION HIGHLIGHT
// ========================================

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => {
      item.classList.remove("active");
    });

    link.classList.add("active");
  });
});

// ========================================
// NOTIFICATION BUTTON
// ========================================

$("notificationBtn").addEventListener("click", () => {
  const count = reminders.length;

  showToast(
    count > 0
      ? "You have " + count + " saved reminder(s)."
      : "No reminders yet. Add one to stay on track!",
  );
});

// ========================================
// INITIALIZE DASHBOARD
// ========================================

function initializeDashboard() {
  renderApplications();
  renderSkills();
  renderReminders();
  updateStats();
  displayTimer();
  updateThemeButton();
}

initializeDashboard();
