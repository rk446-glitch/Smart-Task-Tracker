let users = JSON.parse(localStorage.getItem("users")) || [
  { name: "Admin One", email: "admin@company.com", role: "Admin" },
  { name: "Ravi Kumar", email: "emp1@company.com", role: "Employee" },
  { name: "Sneha Patil", email: "emp2@company.com", role: "Employee" }
];
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let todos = JSON.parse(localStorage.getItem("todos")) || [];
let chats = JSON.parse(localStorage.getItem("chats")) || [];
let current = null;
let editId = null;

function save() {
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("tasks", JSON.stringify(tasks));
  localStorage.setItem("todos", JSON.stringify(todos));
  localStorage.setItem("chats", JSON.stringify(chats));
}

function register() {
  if (!authEmail.value || !authRole.value) return alert("Fill all fields");
  if (users.find(u => u.email === authEmail.value)) return alert("Email already registered");
  users.push({
    name: authEmail.value.split("@")[0],
    email: authEmail.value,
    role: authRole.value
  });
  save();
  alert("Registered Successfully!");
}

function login() {
  current = users.find(u => u.email === authEmail.value);
  if (!current) return alert("User not found");
  auth.classList.add("hidden");
  app.classList.remove("hidden");
  profileName.innerText = current.name;
  profileRole.innerText = current.role;
  avatar.innerText = current.name[0];
  if (current.role === "Admin") adminBtn.classList.remove("hidden");
  nav("dashboard");
  renderAll();
}

function logout() {
  location.reload();
}

function nav(id) {
  document.querySelectorAll(".page").forEach(p => p.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
  pageTitle.innerText = id.charAt(0).toUpperCase() + id.slice(1);
}

function openTask() {
  editId = null;
  taskTitle.value = "";
  taskAssign.innerHTML = "";
  users.forEach(u => {
    let o = document.createElement("option");
    o.value = u.email;
    o.innerText = u.name;
    taskAssign.appendChild(o);
  });
  taskModal.classList.remove("hidden");
}

function closeTask() {
  taskModal.classList.add("hidden");
}

function saveTask() {
  if (!taskTitle.value) return alert("Enter task title");
  if (editId !== null) {
    tasks[editId].title = taskTitle.value;
    tasks[editId].assignedTo = taskAssign.value;
    tasks[editId].status = taskAssign.value !== current.email ? "Pending" : "Approved";
  } else {
    tasks.push({
      title: taskTitle.value,
      assignedTo: taskAssign.value,
      createdBy: current.email,
      status: taskAssign.value !== current.email ? "Pending" : "Approved"
    });
  }
  save();
  closeTask();
  renderAll();
}

function renderAll() {
  taskList.innerHTML = "";
  approvalList.innerHTML = "";
  userList.innerHTML = "";
  participants.innerHTML = "";
  messages.innerHTML = "";
  todoList.innerHTML = "";

  tasks.forEach((t, i) => {
    let div = document.createElement("div");
    div.className = "task";
    div.innerHTML = `<b>${t.title}</b><br>${t.status}
      <button onclick="editTask(${i})">✏️</button>
      <button onclick="delTask(${i})">🗑️</button>`;
    taskList.appendChild(div);
    if (current.role === "Admin" && t.status === "Pending") {
      let a = document.createElement("div");
      a.className = "task";
      a.innerHTML = `${t.title}
        <button onclick="approve(${i})">Approve</button>
        <button onclick="reject(${i})">Reject</button>`;
      approvalList.appendChild(a);
    }
  });

  users.forEach(u => {
    let li = document.createElement("li");
    li.innerText = `${u.name} (${u.role})`;
    userList.appendChild(li);
    let p = document.createElement("div");
    p.innerText = u.name;
    participants.appendChild(p);
  });

  todos.filter(t => t.user === current.email).forEach(t => {
    let li = document.createElement("li");
    li.innerText = t.text;
    todoList.appendChild(li);
  });

  chats.forEach(c => {
    let m = document.createElement("div");
    m.innerText = `${c.user}: ${c.msg}`;
    messages.appendChild(m);
  });
  messages.scrollTop = messages.scrollHeight;

  myTaskCount.innerText = tasks.filter(t => t.assignedTo === current.email).length;
  pendingCount.innerText = tasks.filter(t => t.status === "Pending").length;
  allTaskCount.innerText = tasks.length;

  let pending = tasks.filter(t => t.status === "Pending" && t.assignedTo === current.email).length;
  notifyCount.innerText = pending;
}

function editTask(i) {
  editId = i;
  taskTitle.value = tasks[i].title;
  taskAssign.innerHTML = "";
  users.forEach(u => {
    let o = document.createElement("option");
    o.value = u.email;
    o.innerText = u.name;
    if (tasks[i].assignedTo === u.email) o.selected = true;
    taskAssign.appendChild(o);
  });
  taskModal.classList.remove("hidden");
}

function delTask(i) {
  if (!confirm("Delete this task?")) return;
  tasks.splice(i, 1);
  save();
  renderAll();
}

function approve(i) {
  tasks[i].status = "Approved";
  save();
  renderAll();
}

function reject(i) {
  tasks[i].status = "Rejected";
  save();
  renderAll();
}

function addTodo() {
  if (!todoInput.value) return;
  todos.push({ user: current.email, text: todoInput.value });
  todoInput.value = "";
  save();
  renderAll();
}

function send() {
  if (!chatInput.value) return;
  chats.push({ user: current.name, msg: chatInput.value });
  chatInput.value = "";
  save();
  renderAll();
}

setInterval(renderAll, 2000);



