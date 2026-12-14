// ==========================================
// INICIALIZAR TASKMANAGER
// ==========================================

const taskManager = new TaskManager();

function localToday() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
}

// ==========================================
// CREAR CINCO TAREAS DE EJEMPLO
// ==========================================

if (!taskManager.load()) {
    for (let i = 1; i <= 5; i++) {
        taskManager.addTask(
            `Tarea ${i}`,
            `Descripción de la tarea ${i}`,
            localToday(),
            'PORHACER'
        );
    }
    taskManager.save();
}


// ==========================================
// RENDERIZADO INICIAL
// ==========================================

const visibleMonth = new Date();
visibleMonth.setDate(1);

function renderCalendar(tasks) {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    const deliveryDates = new Set(tasks.map(task => task.dueDate));
    const firstWeekday = (visibleMonth.getDay() + 6) % 7; // Lunes = 0
    const totalDays = new Date(year, month + 1, 0).getDate();
    const weeks = document.querySelector('#dias-calendario');
    weeks.replaceChildren();
    document.querySelector('#mes-visible').textContent =
        visibleMonth.toLocaleDateString('es', { month: 'long', year: 'numeric' });

    for (let start = 1 - firstWeekday; start <= totalDays; start += 7) {
        const row = weeks.insertRow();
        for (let offset = 0; offset < 7; offset++) {
            const day = start + offset;
            const cell = row.insertCell();
            if (day < 1 || day > totalDays) continue;

            const label = document.createElement('span');
            label.textContent = day;
            if (deliveryDates.has(prefix + String(day).padStart(2, '0'))) {
                label.className = 'dia-con-entregas';
                const note = document.createElement('span');
                note.className = 'visually-hidden';
                note.textContent = ' con entregas';
                label.append(note);
            }
            cell.append(label);
        }
    }
}

function changeMonth(step) {
    visibleMonth.setMonth(visibleMonth.getMonth() + step);
    renderCalendar(taskManager.tasks);
}

document.querySelector('#mes-anterior').addEventListener('click', () => changeMonth(-1));
document.querySelector('#mes-siguiente').addEventListener('click', () => changeMonth(1));
taskManager.render();


// ==========================================
// SELECCIONAR ELEMENTOS DEL DOM
// ==========================================

const taskForm = document.querySelector('#taskForm');
const taskList = document.querySelector('#lista-tareas');
const errorMessage = document.querySelector('#errorMessage');

const nameInput = document.querySelector('#nombre');
const descriptionInput = document.querySelector('#descripcion');
const dateInput = document.querySelector('#fecha');
const statusInput = document.querySelector('#estado');
const formTitle = document.querySelector('#form-title');
const submitButton = taskForm.querySelector('[type="submit"]');
const cancelEdit = document.querySelector('#cancel-edit');
let editingTask = null;

function showTaskForm(task = null) {
    editingTask = task;
    taskForm.reset();
    errorMessage.classList.add('d-none');
    formTitle.textContent = task ? 'Editar tarea' : 'Crear nueva tarea';
    submitButton.textContent = task ? 'Guardar cambios' : '+ Agregar tarea';
    cancelEdit.hidden = !task;
    if (task) {
        nameInput.value = task.name;
        descriptionInput.value = task.description;
        dateInput.value = task.dueDate;
        statusInput.value = task.status;
        nameInput.focus();
    }
    updateMinimumDate();
}

cancelEdit.addEventListener('click', () => showTaskForm());

function updateMinimumDate() {
    const today = localToday();
    // Una tarea vencida puede conservar su fecha, pero no recibir otra fecha pasada.
    const keepingDate = editingTask && dateInput.value === editingTask.dueDate;
    dateInput.min = keepingDate && dateInput.value < today ? dateInput.value : today;
}

updateMinimumDate();
dateInput.addEventListener('focus', updateMinimumDate);
dateInput.addEventListener('input', updateMinimumDate);

// ==========================================
// VALIDAR FORMULARIO
// ==========================================

function validFormFieldInput(data) {

    updateMinimumDate();
    if (dateInput.validity.rangeUnderflow) {
        dateInput.reportValidity();
        return false;
    }

    if (
        data.name.trim() === '' ||
        data.description.trim() === '' ||
        data.dueDate === ''
    ) {

        errorMessage.classList.remove('d-none');

        return false;

    }

    errorMessage.classList.add('d-none');

    return true;

}


// ==========================================
// EVENTO: AGREGAR NUEVA TAREA
// ==========================================

taskForm.addEventListener('submit', function (event) {

    // Evitar que la página se recargue
    event.preventDefault();

    // Capturar los datos del formulario
    const data = {

        name: nameInput.value.trim(),
        description: descriptionInput.value.trim(),
        dueDate: dateInput.value,
        status: statusInput.value

    };

    // Validar los datos
    if (!validFormFieldInput(data)) {
        return;
    }

    if (editingTask) {
        editingTask.name = data.name;
        editingTask.description = data.description;
        editingTask.dueDate = data.dueDate;
    } else {
        taskManager.addTask(data.name, data.description, data.dueDate, data.status);
    }

    // Actualizar las tarjetas y la barra de progreso
    taskManager.save();
    taskManager.render();

    showTaskForm();

});


// ==========================================
// EVENTOS: CAMBIAR ESTADO Y ELIMINAR TAREAS
// ==========================================

taskList.addEventListener('click', function (event) {

    // Identificar la tarjeta seleccionada
    const parentTask = event.target.closest('[data-task-id]');

    if (!parentTask) {
        return;
    }

    // Obtener el identificador de la tarea
    const taskId = Number(parentTask.dataset.taskId);


    // CAMBIAR ESTADO DE LA TAREA

    if (event.target.closest('.edit-button')) {
        showTaskForm(taskManager.getTaskById(taskId));
        return;
    } else if (event.target.closest('.done-button')) {
        const task = taskManager.getTaskById(taskId);
        if (!task) return;

        task.status = 'DONE';
    } else if (event.target.closest('.toggle-task')) {
        taskManager.changeTaskStatus(taskId);
    } else if (event.target.closest('.delete-button')) {

        const confirmDelete = confirm(
            '¿Estás segura de que deseas eliminar esta tarea?'
        );

        if (!confirmDelete) return;
        taskManager.deleteTask(taskId);
        if (editingTask?.id === taskId) showTaskForm();
    } else {
        return;
    }

    if (editingTask) statusInput.value = editingTask.status;
    taskManager.save();
    taskManager.render();
});
