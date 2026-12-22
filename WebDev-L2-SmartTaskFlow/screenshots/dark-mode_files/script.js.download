const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categorySelect = document.getElementById("categorySelect");
const prioritySelect = document.getElementById("prioritySelect");
const dueDateInput = document.getElementById("dueDateInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");
const submitButton = document.getElementById("submitButton");

let tasks = [];

try {
  tasks = JSON.parse(localStorage.getItem("smartTaskFlowTasks")) || [];
  if (!Array.isArray(tasks)) tasks = [];
} catch {
  tasks = [];
}

let editingId = null;
let toastTimer;

// DATE

document.getElementById("currentDate").textContent =
  new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

// THEME

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

function applyTheme(theme) {
  const isDark = theme === "dark";

  document.body.classList.toggle("dark-theme", isDark);
  themeIcon.textContent = isDark ? "☀" : "☾";
  themeLabel.textContent = isDark ? "Light mode" : "Dark mode";

  localStorage.setItem("smartTaskFlowTheme", theme);
}

const savedTheme = localStorage.getItem("smartTaskFlowTheme") || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("dark-theme")
    ? "light"
    : "dark";

  applyTheme(nextTheme);
});

// NOTIFICATION

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// SAVE TASKS

function saveTasks() {
  localStorage.setItem("smartTaskFlowTasks", JSON.stringify(tasks));
}

// STATISTICS

function updateStatistics() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("pendingCount").textContent = pending;
  document.getElementById("progressPercent").textContent = progress + "%";
  document.getElementById("progressText").textContent =
    progress + "% completed";
  document.getElementById("progressFill").style.width = progress + "%";
}

// CREATE A TASK CARD SAFELY

function createTaskCard(task) {
  const card = document.createElement("article");
  card.className = "task-item";
  if (task.completed) card.classList.add("completed");

  const check = document.createElement("button");
  check.type = "button";
  check.className = "task-check";
  check.textContent = task.completed ? "✓" : "";
  if (task.completed) check.classList.add("done");
  check.setAttribute("aria-label", "Toggle task completion");
  check.addEventListener("click", () => toggleTask(task.id));

  const details = document.createElement("div");
  details.className = "task-details";

  const title = document.createElement("h3");
  title.textContent = task.title;

  const description = document.createElement("p");
  description.textContent = task.dueDate
    ? `${task.category} • Due: ${task.dueDate}`
    : task.category;

  details.append(title, description);

  const category = document.createElement("span");
  category.className = "category-badge";
  category.textContent = task.category;

  const priority = document.createElement("span");
  priority.className = "task-badge priority-" + task.priority.toLowerCase();
  priority.textContent = task.priority;

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const edit = document.createElement("button");
  edit.type = "button";
  edit.textContent = "✎";
  edit.title = "Edit task";
  edit.setAttribute("aria-label", "Edit task");
  edit.addEventListener("click", () => editTask(task.id));

  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "×";
  remove.title = "Delete task";
  remove.setAttribute("aria-label", "Delete task");
  remove.addEventListener("click", () => deleteTask(task.id));

  actions.append(edit, remove);
  card.append(check, details, category, priority, actions);

  return card;
}

// DISPLAY TASKS

function renderTasks() {
  taskList.innerHTML = "";

  const searchTerm = searchInput.value.toLowerCase().trim();
  const selectedStatus = statusFilter.value;
  const selectedPriority = priorityFilter.value;

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm) ||
      task.category.toLowerCase().includes(searchTerm);

    const matchesStatus =
      selectedStatus === "All" ||
      (selectedStatus === "Completed" && task.completed) ||
      (selectedStatus === "Pending" && !task.completed);

    const matchesPriority =
      selectedPriority === "All" || task.priority === selectedPriority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  filteredTasks.forEach((task) => {
    taskList.appendChild(createTaskCard(task));
  });

  emptyState.classList.toggle("hidden", filteredTasks.length > 0);

  if (tasks.length === 0) {
    emptyState.querySelector("h3").textContent =
      "Your next achievement starts here.";
    emptyState.querySelector("p").textContent =
      "Add a task above and take the first step.";
  } else if (filteredTasks.length === 0) {
    emptyState.querySelector("h3").textContent = "No matching tasks";
    emptyState.querySelector("p").textContent =
      "Try changing your search or filters.";
  }

  updateStatistics();
}

// ADD OR UPDATE TASK

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = taskInput.value.trim();

  if (!title) {
    showToast("Please enter a task name.");
    return;
  }

  if (editingId !== null) {
    const task = tasks.find((item) => item.id === editingId);

    if (task) {
      task.title = title;
      task.category = categorySelect.value;
      task.priority = prioritySelect.value;
      task.dueDate = dueDateInput.value;
    }

    editingId = null;
    submitButton.textContent = "+ Add Task";
    showToast("Your task has been updated!");
  } else {
    tasks.unshift({
      id: Date.now().toString(),
      title,
      category: categorySelect.value,
      priority: prioritySelect.value,
      dueDate: dueDateInput.value,
      completed: false,
    });

    showToast("A new task has been added!");
  }

  saveTasks();
  taskForm.reset();
  renderTasks();
});

// COMPLETE OR REOPEN TASK

function toggleTask(id) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;

  task.completed = !task.completed;

  saveTasks();
  renderTasks();

  showToast(
    task.completed
      ? "Wonderful! Task completed."
      : "Task moved back to pending.",
  );
}

// EDIT TASK

function editTask(id) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;

  taskInput.value = task.title;
  categorySelect.value = task.category;
  prioritySelect.value = task.priority;
  dueDateInput.value = task.dueDate || "";

  editingId = id;
  submitButton.textContent = "Save Changes";

  taskInput.focus();
  document.getElementById("tasks").scrollIntoView({
    behavior: "smooth",
  });
}

// DELETE TASK

function deleteTask(id) {
  if (!confirm("Are you sure you want to delete this task?")) return;

  tasks = tasks.filter((task) => task.id !== id);

  if (editingId === id) {
    editingId = null;
    taskForm.reset();
    submitButton.textContent = "+ Add Task";
  }

  saveTasks();
  renderTasks();
  showToast("Task deleted.");
}

// SEARCH AND FILTER

searchInput.addEventListener("input", renderTasks);
statusFilter.addEventListener("change", renderTasks);
priorityFilter.addEventListener("change", renderTasks);

// START APPLICATION

renderTasks();
