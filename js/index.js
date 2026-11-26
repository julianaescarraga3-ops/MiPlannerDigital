// ==========================================
// INICIALIZAR TASKMANAGER
// ==========================================

const taskManager = new TaskManager();


// ==========================================
// CREAR CINCO TAREAS DE EJEMPLO
// ==========================================

for (let i = 1; i <= 5; i++) {

    taskManager.addTask(
        `Tarea ${i}`,
        `Descripción de la tarea ${i}`,
        '2026-11-30',
        'PORHACER'
    );

}


// ==========================================
// RENDERIZADO INICIAL
// ==========================================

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


// ==========================================
// VALIDAR FORMULARIO
// ==========================================

function validFormFieldInput(data) {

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

    // Agregar la tarea a TaskManager
    taskManager.addTask(
        data.name,
        data.description,
        data.dueDate,
        data.status
    );

    // Actualizar las tarjetas y la barra de progreso
    taskManager.render();

    // Limpiar el formulario
    taskForm.reset();

    // Verificar las tareas almacenadas
    console.log(taskManager.tasks);

});


// ==========================================
// EVENTO: CAMBIAR ESTADO DE UNA TAREA
// ==========================================

taskList.addEventListener('click', function (event) {

    // Identificar el botón seleccionado
    const button = event.target.closest('.toggle-task');

    if (!button) {
        return;
    }

    // Identificar la tarjeta correspondiente
    const parentTask = button.closest('[data-task-id]');

    if (!parentTask) {
        return;
    }

    // Obtener el identificador de la tarea
    const taskId = Number(parentTask.dataset.taskId);

    // Cambiar el estado de la tarea
    taskManager.changeTaskStatus(taskId);

    // Actualizar la interfaz
    taskManager.render();

    // Verificar los cambios en consola
    console.log(taskManager.tasks);

});


// ==========================================
// VERIFICACIÓN INICIAL EN CONSOLA
// ==========================================

console.log('JavaScript está conectado correctamente');

console.log(taskManager.tasks);