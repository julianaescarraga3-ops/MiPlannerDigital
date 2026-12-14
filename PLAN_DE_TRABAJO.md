# Mi Planner Digital · Plan de trabajo

## Punto de partida

Las guías evaluadas son las de las tareas 6, 7 y 8. La clase `TaskManager` y las cinco tareas programadas de las actividades 4 y 5 ya existen. El último commit al revisar fue `24ec435`; los dos archivos JavaScript tienen avances locales posteriores.

| Actividad | Resultado de la revisión |
| --- | --- |
| 6 · Eliminar | En local cada tarjeta tiene un botón Bootstrap `delete-button`. El evento identifica la tarjeta y convierte su ID a número. `deleteTask()` conserva las demás tareas en `newTasks` y la lista se actualiza. Falta guardar y recuperar el resultado. La demo publicada aún no ofrece el botón. |
| 7 · Actualizar | `#lista-tareas` ya tiene un solo listener y cada tarjeta recibe su `data-task-id` desde el objeto entregado a `createTaskHtml`. Hoy `.toggle-task` recorre tres estados; no hay `.done-button`, `getTaskById()` ni estado interno `DONE`. |
| 8 · Persistir | `save()` ya escribe `tasks` como JSON y `currentId` como texto. Falta llamarlo al modificar tareas e implementar `load()` antes de `render()`. Hoy cada inicio reconstruye cinco ejemplos y reinicia el contador. |

Prueba en el navegador local y en GitHub Pages: el formulario rechazó un envío vacío y creó tres tareas (IDs 6, 7 y 8). Al finalizar la 7 en dos clics, solo ella cambió y la barra indicó 13 %. En local, al eliminarla, permanecieron la 6 y la 8. En la demo no apareció «Eliminar». Al recargar ambas versiones, solo quedaron los cinco ejemplos.

## Orden de implementación

- [x] **Implementar la tarea 6 en local.** El formulario y las acciones de tarjeta guardan los cambios. `load()` recupera tareas y contador antes de renderizar; solo se crean los ejemplos si falta la clave `tasks`. Una prueba automatizada con almacenamiento y DOM simulados verificó cancelación, borrado selectivo, reinicio con lista vacía y continuidad de los IDs. Queda la comprobación en navegador y en la demo del punto siguiente.
- [ ] **Probar y publicar el Sprint 2.** Crear A, B y C; cancelar el borrado de B; confirmarlo y comprobar que A y C siguen al recargar. Eliminar C, recargar y comprobar que queda A (además de los ejemplos no eliminados). Borrar también todo en un perfil de prueba: la lista debe seguir vacía tras recargar. Registrar el avance en el mismo repositorio y repetir las pruebas desde el enlace del README.
- [x] **Completar la tarea 7 en local.** El listener usa `getTaskById(taskId)` para marcar `DONE` en un clic. Se conserva el progreso y se reconocen los estados anteriores. En el navegador solo la tarea seleccionada quedó finalizada, siguió así al recargar y pudo reabrirse.

  **Verificación local de la tarea 6:** cancelar mantuvo la tarjeta; confirmar eliminó solo su ID incluso después de recargar. Al vaciar por completo la lista y recargar, no reaparecieron los ejemplos. Falta la verificación publicada.
- [x] **Verificar la tarea 8 en local.** En el navegador se crearon las tareas 6, 7 y 8; se marcó la 7 y se eliminó la 8. Tras cerrar la pestaña y abrir la misma dirección, la 6 conservó sus datos, la 7 siguió en `DONE` y la 8 no reapareció. El contador almacenado pasó de `"8"` a `"9"` al crear la siguiente tarea.
- [ ] **Entrega.** Actualizar el README con las funciones finales y cómo abrir `index.html`. Conservar los enlaces de Trello, Figma y demo. Publicar y probar desde ese mismo enlace la creación, el marcado en un clic, el borrado y la persistencia. Entregar el enlace del repositorio de GitHub con el historial de los avances reales.
