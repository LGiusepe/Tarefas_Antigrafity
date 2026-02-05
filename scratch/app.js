document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoInput = document.getElementById('todo-input');
    const categoryInput = document.getElementById('category-input');
    const dateInput = document.getElementById('date-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');

    // State
    let todos = JSON.parse(localStorage.getItem('premium-todos')) || [];

    // Functions
    function saveTodos() {
        localStorage.setItem('premium-todos', JSON.stringify(todos));
        renderTodos();
    }

    function renderTodos() {
        todoList.innerHTML = '';

        if (todos.length === 0) {
            todoList.innerHTML = `
                <li class="empty-state">
                    <i class="fa-regular fa-clipboard"></i>
                    <p>Nenhuma tarefa pendente</p>
                </li>
            `;
            itemsLeft.textContent = '0 itens restantes';
            return;
        }

        todos.forEach((todo, index) => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;

            // Format Date if exists
            let dateHtml = '';
            if (todo.dueDate) {
                const dateObj = new Date(todo.dueDate);
                const isOverdue = !todo.completed && dateObj < new Date().setHours(0, 0, 0, 0);
                const dateStr = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

                dateHtml = `
                    <span class="due-date ${isOverdue ? 'overdue' : ''}" title="${isOverdue ? 'Atrasado!' : 'Vencimento'}">
                        <i class="fa-regular fa-calendar ${isOverdue ? 'fa-beat' : ''}"></i> ${dateStr}
                    </span>
                `;
            }

            // Category Label Map
            const catLabels = {
                personal: 'Pessoal',
                work: 'Trabalho',
                study: 'Estudo',
                shopping: 'Compras'
            };

            li.innerHTML = `
                <div class="todo-check">
                    ${todo.completed ? '<i class="fa-solid fa-check"></i>' : ''}
                </div>
                
                <div class="todo-content-wrapper">
                    <span class="todo-text">${escapeHtml(todo.text)}</span>
                    <div class="todo-meta">
                        <span class="category-tag cat-${todo.category || 'personal'}">
                            ${catLabels[todo.category] || 'Geral'}
                        </span>
                        ${dateHtml}
                    </div>
                </div>

                <button class="delete-btn" data-index="${index}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            `;

            // Toggle Click (target the whole item except delete btn)
            li.addEventListener('click', (e) => {
                if (e.target.closest('.delete-btn')) return;
                toggleTodo(index);
            });

            // Delete Click
            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent toggle
                deleteTodo(index);
            });

            todoList.appendChild(li);
        });

        updateStats();
    }

    function updateStats() {
        const activeCount = todos.filter(t => !t.completed).length;
        itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} restante${activeCount !== 1 ? 's' : ''}`;
    }

    function addTodo() {
        const text = todoInput.value.trim();
        if (text === '') return;

        const newTodo = {
            text: text,
            category: categoryInput.value,
            dueDate: dateInput.value, // YYYY-MM-DD
            completed: false,
            createdAt: new Date().toISOString()
        };

        todos.unshift(newTodo); // Add to top
        saveTodos();

        // Reset inputs
        todoInput.value = '';
        dateInput.value = '';
        // Keep category selection for convenience
        todoInput.focus();
    }

    function toggleTodo(index) {
        todos[index].completed = !todos[index].completed;
        saveTodos();
    }

    function deleteTodo(index) {
        const item = todoList.children[index];
        item.style.animation = 'slideIn 0.3s reverse forwards'; // Exit animation

        setTimeout(() => {
            todos.splice(index, 1);
            saveTodos();
        }, 300);
    }

    function clearCompleted() {
        todos = todos.filter(t => !t.completed);
        saveTodos();
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Event Listeners
    addBtn.addEventListener('click', addTodo);

    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Init
    renderTodos();
});
