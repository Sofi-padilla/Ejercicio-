// ===== Estado de la Aplicación =====
const app = {
    tasks: [],
    filtro: 'all',
    editingId: null,
    STORAGE_KEY: 'todoapp_tasks',

    // ===== Inicialización =====
    init() {
        this.cargarTareas();
        this.attachEventListeners();
        this.renderTareas();
    },

    // ===== Event Listeners =====
    attachEventListeners() {
        // Botón añadir tarea
        document.getElementById('addBtn').addEventListener('click', () => this.addTarea());

        // Enter en input
        document.getElementById('taskInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTarea();
        });

        // Filtros
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.cambiarFiltro(e.target.dataset.filter));
        });
    },

    // ===== CRUD: Crear =====
    addTarea() {
        const input = document.getElementById('taskInput');
        const texto = input.value.trim();

        if (texto === '') {
            alert('Por favor, escribe una tarea antes de añadir.');
            return;
        }

        const nuevaTarea = {
            id: Date.now(),
            texto: texto,
            completada: false
        };

        this.tasks.push(nuevaTarea);
        this.guardarTareas();
        this.renderTareas();
        input.value = '';
        input.focus();
    },

    // ===== CRUD: Leer =====
    renderTareas() {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        
        // Filtrar tareas según el filtro activo
        const tareasFiltradas = this.filtrarTareas();

        // Limpiar lista
        taskList.innerHTML = '';

        // Mostrar mensaje vacío si no hay tareas
        if (tareasFiltradas.length === 0) {
            emptyState.classList.add('show');
            this.actualizarStats();
            return;
        }

        emptyState.classList.remove('show');

        // Renderizar cada tarea
        tareasFiltradas.forEach(tarea => {
            const li = document.createElement('li');
            li.className = `task-item ${tarea.completada ? 'completed' : ''}`;
            li.id = `task-${tarea.id}`;

            if (this.editingId === tarea.id) {
                // Modo edición
                li.innerHTML = `
                    <input 
                        type="text" 
                        class="task-edit-input" 
                        value="${this.escaparHTML(tarea.texto)}"
                        id="edit-input-${tarea.id}"
                    >
                    <div class="task-actions">
                        <button class="task-btn save-btn" onclick="app.guardarEdicion(${tarea.id})">Guardar</button>
                        <button class="task-btn cancel-btn" onclick="app.cancelarEdicion()">Cancelar</button>
                    </div>
                `;
                setTimeout(() => {
                    const input = document.getElementById(`edit-input-${tarea.id}`);
                    input.focus();
                    input.select();
                }, 0);
            } else {
                // Modo visualización
                li.innerHTML = `
                    <input 
                        type="checkbox" 
                        class="checkbox" 
                        ${tarea.completada ? 'checked' : ''}
                        onchange="app.toggleCompletar(${tarea.id})"
                    >
                    <span class="task-text">${this.escaparHTML(tarea.texto)}</span>
                    <div class="task-actions">
                        <button class="task-btn edit-btn" onclick="app.editarTarea(${tarea.id})">Editar</button>
                        <button class="task-btn delete-btn" onclick="app.eliminarTarea(${tarea.id})">Eliminar</button>
                    </div>
                `;
            }

            taskList.appendChild(li);
        });

        this.actualizarStats();
    },

    // ===== CRUD: Actualizar =====
    editarTarea(id) {
        this.editingId = id;
        this.renderTareas();
    },

    guardarEdicion(id) {
        const input = document.getElementById(`edit-input-${id}`);
        const nuevoTexto = input.value.trim();

        if (nuevoTexto === '') {
            alert('El texto de la tarea no puede estar vacío.');
            return;
        }

        const tarea = this.tasks.find(t => t.id === id);
        if (tarea) {
            tarea.texto = nuevoTexto;
            this.guardarTareas();
        }

        this.editingId = null;
        this.renderTareas();
    },

    cancelarEdicion() {
        this.editingId = null;
        this.renderTareas();
    },

    toggleCompletar(id) {
        const tarea = this.tasks.find(t => t.id === id);
        if (tarea) {
            tarea.completada = !tarea.completada;
            this.guardarTareas();
            this.renderTareas();
        }
    },

    // ===== CRUD: Eliminar =====
    eliminarTarea(id) {
        if (confirm('¿Estás seguro de que deseas eliminar esta tarea?')) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.guardarTareas();
            this.renderTareas();
        }
    },

    // ===== Filtros =====
    cambiarFiltro(nuevoFiltro) {
        this.filtro = nuevoFiltro;

        // Actualizar botones activos
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === nuevoFiltro) {
                btn.classList.add('active');
            }
        });

        this.renderTareas();
    },

    filtrarTareas() {
        switch (this.filtro) {
            case 'active':
                return this.tasks.filter(t => !t.completada);
            case 'completed':
                return this.tasks.filter(t => t.completada);
            case 'all':
            default:
                return this.tasks;
        }
    },

    // ===== Estadísticas =====
    actualizarStats() {
        const totalCount = this.tasks.length;
        const completedCount = this.tasks.filter(t => t.completada).length;

        document.getElementById('totalCount').textContent = totalCount;
        document.getElementById('completedCount').textContent = completedCount;
    },

    // ===== Utilidades =====
    escaparHTML(texto) {
        const div = document.createElement('div');
        div.textContent = texto;
        return div.innerHTML;
    },

    // ===== localStorage =====
    guardarTareas() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.tasks));
        } catch (error) {
            console.error('Error al guardar tareas en localStorage:', error);
        }
    },

    cargarTareas() {
        try {
            const tareasGuardadas = localStorage.getItem(this.STORAGE_KEY);
            if (tareasGuardadas) {
                this.tasks = JSON.parse(tareasGuardadas);
            } else {
                this.tasks = [];
            }
        } catch (error) {
            console.error('Error al cargar tareas de localStorage:', error);
            this.tasks = [];
        }
    }
};
