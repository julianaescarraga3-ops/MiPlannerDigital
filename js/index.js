// ==========================================
// INICIALIZAR TASKMANAGER
// ==========================================

const taskManager = new TaskManager();


// ==========================================
// CREAR CINCO TAREAS DE EJEMPLO
// ==========================================

if (!taskManager.load()) {
    for (let i = 1; i <= 5; i++) {
        taskManager.addTask(
            `Tarea ${i}`,
            `Descripción de la tarea ${i}`,
            '2026-11-30',
            'PORHACER'
        );
    }
    taskManager.save();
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
    taskManager.save();
    taskManager.render();

    // Limpiar el formulario
    taskForm.reset();

    // Verificar las tareas almacenadas
    console.log(taskManager.tasks);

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

    if (event.target.closest('.done-button')) {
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
    } else {
        return;
    }

    taskManager.save();
    taskManager.render();
});

// ==========================================
// VERIFICACIÓN INICIAL EN CONSOLA
// ==========================================

console.log('JavaScript está conectado correctamente');

console.log(taskManager.tasks);
