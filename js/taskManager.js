// ==========================================
// CONFIGURACIÓN DE LOS ESTADOS
// ==========================================

const TASK_STATES = {
  PORHACER: {
    label: "Pendiente",
    css: "estado-pendiente",
    action: "Iniciar tarea",
    next: "ENPROCESO",
  },

  ENPROCESO: {
    label: "En proceso",
    css: "estado-proceso",
    action: "Finalizar tarea",
    next: "DONE",
  },

  DONE: {
    label: "Finalizada",
    css: "estado-finalizada",
    action: "Reabrir tarea",
    next: "PORHACER",
  },
};

// ==========================================
// PLANTILLA DINÁMICA DE LAS TARJETAS
// ==========================================

function createTaskHtml(task) {
  const state = TASK_STATES[task.status];

  const card = document.createElement("div");

  card.className = "card task-card";
  card.dataset.taskId = task.id;

  card.innerHTML = `
        <div class="card-body">

            <div class="d-flex justify-content-between align-items-center gap-2 mb-2">
                <h5 class="card-title"></h5>
                <span class="badge"></span>
            </div>

            <p class="card-text task-description"></p>

            <p class="card-text">
                <strong>Fecha de entrega:</strong>
                <span class="task-date"></span>
            </p>

            <!-- BOTONES DE ACCIÓN -->
            <div class="d-flex flex-wrap gap-2">

                <button type="button"
                    class="btn btn-outline-success btn-sm toggle-task">
                </button>

                <button type="button"
                    class="btn btn-success btn-sm done-button">
                    Hecho
                </button>

                <button type="button" class="btn btn-sm edit-button">Editar</button>

                <button type="button"
                    class="btn btn-outline-danger btn-sm delete-button">
                    Eliminar
                </button>

            </div>

        </div>
    `;

  // Nombre de la tarea
  const title = card.querySelector(".card-title");

  title.textContent = task.name;

  // Tachar el título cuando la tarea esté finalizada
  title.classList.toggle(
    "text-decoration-line-through",
    task.status === "DONE",
  );

  // Estado de la tarea
  const badge = card.querySelector(".badge");

  badge.textContent = state.label;
  badge.classList.add(state.css);

  // Descripción
  card.querySelector(".task-description").textContent = task.description;

  // Formato de fecha DD/MM/AAAA
  card.querySelector(".task-date").textContent = task.dueDate
    .split("-")
    .reverse()
    .join("/");

  // Texto del botón según el estado
  card.querySelector(".toggle-task").textContent = state.action;
  card.querySelector(".toggle-task").hidden = task.status === "ENPROCESO";
  card.querySelector(".done-button").disabled = task.status === "DONE";

  return card;
}

// ==========================================
// CLASE ADMINISTRADORA DE TAREAS
// ==========================================

class TaskManager {
  // CONSTRUCTOR
  constructor(currentId = 0) {
    this.tasks = [];
    this.currentId = currentId;
  }

  // ======================================
  // AGREGAR UNA NUEVA TAREA
  // ======================================

  addTask(name, description, dueDate, status = "PORHACER") {
    this.currentId++;

    this.tasks.push({
      id: this.currentId,
      name: name,
      description: description,
      dueDate: dueDate,
      status: "PORHACER",
    });
  }

  // ======================================
  // CAMBIAR EL ESTADO DE UNA TAREA
  // ======================================

  getTaskById(taskId) {
    let foundTask;
    for (const task of this.tasks) {
      if (task.id === taskId) {
        foundTask = task;
        break;
      }
    }
    return foundTask;
  }

  changeTaskStatus(taskId) {
    const task = this.getTaskById(taskId);

    if (task) {
      task.status = TASK_STATES[task.status].next;
    }
  }
  // ==========================================
  // ELIMINAR UNA TAREA
  // ==========================================

  deleteTask(taskId) {
    const newTasks = [];

    for (const task of this.tasks) {
      if (task.id !== taskId) {
        newTasks.push(task);
      }
    }

    this.tasks = newTasks;
  }
  // ==========================================
  // GUARDAR TAREAS EN LOCALSTORAGE
  // ==========================================

  save() {
    const tasksJson = JSON.stringify(this.tasks);

    localStorage.setItem("tasks", tasksJson);

    localStorage.setItem("currentId", String(this.currentId));
  }

  load() {
    const tasksJson = localStorage.getItem("tasks");
    if (tasksJson === null) {
      return false;
    }

    this.tasks = JSON.parse(tasksJson);
    for (const task of this.tasks) {
      if (task.status === "FINALIZADA") {
        task.status = "DONE";
      }
    }
    const currentId = Number(localStorage.getItem("currentId"));
    this.currentId = this.tasks.reduce(
      (highestId, task) => Math.max(highestId, task.id),
      Number.isSafeInteger(currentId) ? currentId : 0,
    );
    return true;
  }
  // ======================================
  // RENDERIZAR LAS TAREAS
  // ======================================

  render() {
    // Seleccionar el contenedor de tareas
    const taskList = document.querySelector("#lista-tareas");

    // Generar las tarjetas dinámicamente
    const cards = this.tasks.map(createTaskHtml);

    // Actualizar el contenido de la lista
    taskList.replaceChildren(...cards);
    renderCalendar(this.tasks);

    // ==================================
    // ACTUALIZAR LA BARRA DE PROGRESO
    // ==================================

    const completed = this.tasks.filter(
      (task) => task.status === "DONE",
    ).length;

    const percentage =
      this.tasks.length === 0
        ? 0
        : Math.round((completed / this.tasks.length) * 100);

    const progress = document.querySelector(".progress");

    const progressBar = progress.querySelector(".progress-bar");

    progress.setAttribute("aria-valuenow", percentage);

    progressBar.style.width = `${percentage}%`;

    progressBar.textContent = `${percentage}%`;

    // ACTUALIZAR MENSAJE MOTIVACIONAL

    const progressMessage = document.querySelector("#progressMessage");

    if (percentage === 100 && completed === this.tasks.length) {
      progressMessage.textContent =
        "¡Felicitaciones! Toma un merecido descanso.";
    } else {
      progressMessage.textContent = "¡Sigue avanzando!";
    }
  }
}
