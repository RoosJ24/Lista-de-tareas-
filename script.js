// Selección de elementos
const taskInput = document.getElementById("taskInput");
const categorySelect = document.getElementById("categorySelect");
const dueDateInput = document.getElementById("dueDateInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const feedback = document.getElementById("feedback");
const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");
const filterCategory = document.getElementById("filterCategory");
const sortBtn = document.getElementById("sortBtn");
const themeToggle = document.getElementById("themeToggle");

// Configuración del tema
const theme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', theme);
themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';

// Evento para cambiar el tema
themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
});

// Cargar tareas guardadas en localStorage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let sortDirection = 'asc';

// Configurar fecha mínima en el input de fecha
dueDateInput.min = new Date().toISOString().split('T')[0];

// Eventos de filtrado y búsqueda
searchInput.addEventListener('input', renderTasks);
filterStatus.addEventListener('change', renderTasks);
filterCategory.addEventListener('change', renderTasks);
sortBtn.addEventListener('click', () => {
    sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    renderTasks();
});

// Mostrar feedback visual
function showFeedback(message, type = "info") {
  feedback.textContent = message;
  feedback.className = `feedback ${type}`;
  if (message) {
    setTimeout(() => {
      feedback.textContent = "";
      feedback.className = "feedback";
    }, 2000);
  }
}

// Agregar nueva tarea
addBtn.addEventListener("click", () => {
  const taskText = taskInput.value.trim();
  const category = categorySelect.value;
  const dueDate = dueDateInput.value;

  if (taskText === "") {
    showFeedback("Por favor, escribe una tarea.", "error");
    return;
  }
  if (!category) {
    showFeedback("Por favor, selecciona una categoría.", "error");
    return;
  }
  if (!dueDate) {
    showFeedback("Por favor, selecciona una fecha límite.", "error");
    return;
  }

  // Validar duplicados (ignorando mayúsculas/minúsculas)
  const exists = tasks.some(task => task.text.toLowerCase() === taskText.toLowerCase());
  if (exists) {
    showFeedback("La tarea ya existe.", "error");
    return;
  }

  const task = {
    text: taskText,
    completed: false,
    category: category,
    dueDate: dueDate,
    createdAt: new Date().toISOString()
  };

  tasks.push(task);
  saveTasks();
  renderTasks();
  showFeedback("Tarea agregada.", "success");
  
  // Limpiar campos
  taskInput.value = "";
  categorySelect.value = "";
  dueDateInput.value = "";
});

// Función para renderizar las tareas
function renderTasks() {
  taskList.innerHTML = "";
  
  // Filtrar tareas
  let filteredTasks = tasks.filter(task => {
    const matchesSearch = task.text.toLowerCase().includes(searchInput.value.toLowerCase());
    const matchesStatus = filterStatus.value === 'all' || 
      (filterStatus.value === 'active' && !task.completed) ||
      (filterStatus.value === 'completed' && task.completed);
    const matchesCategory = !filterCategory.value || task.category === filterCategory.value;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Ordenar tareas
  filteredTasks.sort((a, b) => {
    const dateA = new Date(sortDirection === 'asc' ? a.dueDate : b.dueDate);
    const dateB = new Date(sortDirection === 'asc' ? b.dueDate : a.dueDate);
    return dateA - dateB;
  });

  if (filteredTasks.length === 0) {
    const emptyMsg = document.createElement("li");
    emptyMsg.textContent = "No hay tareas que coincidan con los filtros.";
    emptyMsg.className = "empty-msg";
    taskList.appendChild(emptyMsg);
    return;
  }

  filteredTasks.forEach((task, index) => {
    const li = document.createElement("li");
    
    // Contenedor de información de la tarea
    const taskInfo = document.createElement("div");
    taskInfo.className = "task-info";
    
    // Texto de la tarea
    const taskText = document.createElement("span");
    taskText.textContent = task.text;
    taskInfo.appendChild(taskText);
    
    // Metadatos de la tarea
    const taskMeta = document.createElement("div");
    taskMeta.className = "task-meta";
    
    const categoryBadge = document.createElement("span");
    categoryBadge.className = `category-badge ${task.category}`;
    categoryBadge.textContent = task.category;
    taskMeta.appendChild(categoryBadge);
    
    const dueDate = document.createElement("span");
    dueDate.className = "due-date";
    const date = new Date(task.dueDate);
    dueDate.textContent = date.toLocaleDateString();
    taskMeta.appendChild(dueDate);
    
    taskInfo.appendChild(taskMeta);
    li.appendChild(taskInfo);
    
    if (task.completed) li.classList.add("completed");

    // Toggle completado al hacer clic en la tarea
    li.addEventListener("click", () => {
      tasks[index].completed = !tasks[index].completed;
      saveTasks();
      renderTasks();
      showFeedback(tasks[index].completed ? "Tarea completada." : "Tarea marcada como pendiente.", "info");
    });

    // Botón eliminar
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Eliminar";
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation(); // Evita marcar como completado al eliminar
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
      showFeedback("Tarea eliminada.", "success");
    });

    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });
}

// Guardar tareas en localStorage
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}
