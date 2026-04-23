function celebrate() {
  confetti({
    particleCount: 150,
    spread: 80,
    origin: { y: 0.6 }
  });
}
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let filter = "all";

// Dark mode load
if (localStorage.getItem("dark") === "true") {
  document.body.classList.add("dark");
}

// Notification permission
if ("Notification" in window) {
  Notification.requestPermission();
}

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}
// 👉 PLACE HERE
function saveOrder() {
  let newTasks = [];
  let listItems = document.querySelectorAll("#taskList li");

  listItems.forEach(item => {
    let text = item.querySelector("b").innerText;

    let found = tasks.find(t => t.text === text);
    if (found) newTasks.push(found);
  });

  tasks = newTasks;
  save();
}

// Add task
function addTask() {
  let text = document.getElementById("taskInput").value;
  let date = document.getElementById("dueDate").value;
  let priority = document.getElementById("priority").value;

  if (text === "") return;

  tasks.push({ text, date, priority, completed: false });
  document.getElementById("taskInput").value = "";
  let sound = document.getElementById("addSound");
  if (sound) {
    sound.play().catch(() => {});
  save();
  renderTasks();
}
}
renderTasks();

// Delete
function deleteTask(i) {
  const items = document.querySelectorAll("li");
  items[i].classList.add("fade-out");

  setTimeout(() => {
    tasks.splice(i, 1);
    save();
    renderTasks();
  }, 400);
}

// Toggle
function toggleDark() {
  document.body.classList.toggle("dark");
  localStorage.setItem("dark", document.body.classList.contains("dark"));
}

// Edit
function editTask(i) {
  let newText = prompt("Edit task:", tasks[i].text);
  if (newText) {
    tasks[i].text = newText;
    save();
    renderTasks();
  }
}

// Filter
function setFilter(f) {
  filter = f;
  renderTasks();
}

function renderTasks() {
  let list = document.getElementById("taskList");
  if (!list) return;

  list.innerHTML = "";

  let searchInput = document.getElementById("search");
  let search = searchInput ? searchInput.value.toLowerCase() : "";

  let today = new Date().toISOString().split("T")[0];

  let filtered = tasks.filter(t => {
    return (
      (filter === "all" ||
      (filter === "completed" && t.completed) ||
      (filter === "pending" && !t.completed)) &&
      t.text.toLowerCase().includes(search)
    );
  });
  if (filtered.length === 0) {
  list.innerHTML = "<p style='text-align:center;'>No tasks yet 🙃</p>";
}

  filtered.forEach((t, i) => {
    let li = document.createElement("li");

    // drag
    li.draggable = true;

    li.addEventListener("dragstart", () => {
      li.classList.add("dragging");
    });

    li.addEventListener("dragend", () => {
      li.classList.remove("dragging");
    });

    let overdue = t.date && t.date < today && !t.completed;

    li.className = `
      ${t.priority ? t.priority.toLowerCase() : ""}
      ${t.completed ? "completed" : ""}
      ${overdue ? "overdue" : ""}
    `;

    li.innerHTML = `
      <b onclick="toggleTask(${i})">${t.text}</b><br>
      <small>📅 ${t.date || "No date"} | ⚡ ${t.priority || "Low"}</small>
      <button onclick="editTask(${i})">✏️</button>
      <button onclick="deleteTask(${i})">X</button>
    `;

    list.appendChild(li);

    if (t.date === today && !t.completed) {
      notify(t.text);
    }
  });

  updateProgress();
}
function updateTaskCount() {
  let total = tasks.length;
  let done = tasks.filter(t => t.completed).length;

  document.getElementById("taskCount").innerText =
    `Total: ${total} | Completed: ${done}`;
}
updateTaskCount();

    // Notification
    if (t.date === today && !t.completed) {
      notify(t.text);
    }
    function clearAll() {
  tasks = [];
  save();
  renderTasks();
}


// Notification
function notify(task) {
  if (Notification.permission === "granted") {
    new Notification("⏰ Task Reminder", { body: task });
  }
}

// Progress
function updateProgress() {
  let done = tasks.filter(t => t.completed).length;
  let total = tasks.length;
  let percent = total ? (done / total) * 100 : 0;
  document.getElementById("progress").style.width = percent + "%";
}

// Dark mode
function toggleDark() {
  document.body.classList.toggle("dark");
  localStorage.setItem("dark", document.body.classList.contains("dark"));
}

// Auto refresh
setInterval(renderTasks, 60000);

renderTasks();