document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const taskInput = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    const tasksList = document.getElementById('tasksList');
    const emptyState = document.getElementById('emptyState');
    const totalTasksEl = document.getElementById('totalTasks');
    const completedTasksEl = document.getElementById('completedTasks');
    const activeTasksEl = document.getElementById('activeTasks');
    const remainingCountEl = document.getElementById('remainingCount');
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    // Текущий активный фильтр
    let currentFilter = 'all';
    
    // Загружаем задачи из localStorage
    let tasks = JSON.parse(localStorage.getItem('minimalistTasks')) || [];
    
    // Инициализация при загрузке
    updateTasksList();
    updateStats();
    
    // Анимация при загрузке
    setTimeout(() => {
        document.querySelector('.container').style.opacity = '1';
        document.querySelector('.container').style.transform = 'translateY(0)';
    }, 100);
    
    // Функция для сохранения задач в localStorage
    function saveTasks() {
        localStorage.setItem('minimalistTasks', JSON.stringify(tasks));
        updateStats();
        updateTasksList();
    }
    
    // Функция для обновления статистики
    function updateStats() {
        const totalTasks = tasks.length;
        const completedTasks = tasks.filter(task => task.completed).length;
        const activeTasks = totalTasks - completedTasks;
        
        totalTasksEl.textContent = totalTasks;
        completedTasksEl.textContent = completedTasks;
        activeTasksEl.textContent = activeTasks;
        remainingCountEl.textContent = activeTasks;
        
        // Показываем или скрываем состояние "пусто"
        const filteredTasks = getFilteredTasks();
        emptyState.style.display = filteredTasks.length === 0 ? 'block' : 'none';
    }
    
    // Функция для получения отфильтрованных задач
    function getFilteredTasks() {
        switch(currentFilter) {
            case 'active':
                return tasks.filter(task => !task.completed);
            case 'completed':
                return tasks.filter(task => task.completed);
            default:
                return tasks;
        }
    }
    
    // Функция для обновления списка задач
    function updateTasksList() {
        tasksList.innerHTML = '';
        
        const filteredTasks = getFilteredTasks();
        
        filteredTasks.forEach((task, index) => {
            const taskItem = document.createElement('li');
            taskItem.className = `task-item ${task.completed ? 'completed' : 'active'}`;
            
            // Находим реальный индекс задачи в основном массиве
            const realIndex = tasks.findIndex(t => t.id === task.id);
            
            taskItem.innerHTML = `
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-index="${realIndex}">
                <span class="task-text">${task.text}</span>
                <button class="delete-btn" data-index="${realIndex}">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            
            tasksList.appendChild(taskItem);
        });
        
        // Добавляем обработчики событий для новых элементов
        addEventListeners();
        updateStats();
    }
    
    // Функция для добавления обработчиков событий
    function addEventListeners() {
        // Обработчики для чекбоксов
        document.querySelectorAll('.task-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                const index = parseInt(this.getAttribute('data-index'));
                tasks[index].completed = this.checked;
                saveTasks();
            });
        });
        
        // Обработчики для кнопок удаления
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                tasks.splice(index, 1);
                saveTasks();
            });
        });
    }
    
    // Функция для добавления новой задачи
    function addTask() {
        const taskText = taskInput.value.trim();
        
        if (taskText === '') {
            // Эффект вибрации для пустого поля
            taskInput.style.borderColor = '#ff3333';
            setTimeout(() => {
                taskInput.style.borderColor = '';
            }, 500);
            return;
        }
        
        // Добавляем задачу в массив
        tasks.push({
            id: Date.now(), // Уникальный ID на основе времени
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        });
        
        // Сохраняем и обновляем
        saveTasks();
        
        // Очищаем поле ввода
        taskInput.value = '';
        taskInput.focus();
    }
    
    // Обработчики событий для кнопки добавления
    addBtn.addEventListener('click', addTask);
    
    // Обработчик для Enter в поле ввода
    taskInput.addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            addTask();
        }
    });
    
    // Обработчики для кнопок фильтров
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Убираем активный класс у всех кнопок
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Добавляем активный класс текущей кнопке
            this.classList.add('active');
            
            // Устанавливаем текущий фильтр
            currentFilter = this.getAttribute('data-filter');
            
            // Обновляем список задач
            updateTasksList();
        });
    });
});