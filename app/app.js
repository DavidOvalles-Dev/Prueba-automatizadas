document.addEventListener('DOMContentLoaded', () => {
    const loginSection = document.getElementById('login-section');
    const crudSection = document.getElementById('crud-section');
    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('username-input');
    const passwordInput = document.getElementById('password-input');
    const errorMessage = document.getElementById('error-message');

    const form = document.getElementById('task-form');
    const input = document.getElementById('task-input');
    const list = document.getElementById('task-list');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    const renderTasks = () => {
        list.innerHTML = '';
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.textContent = task;

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Eliminar';
            deleteBtn.addEventListener('click', () => {
                tasks.splice(index, 1);
                saveTasks();
                renderTasks();
            });
            
            const editBtn = document.createElement('button');
            editBtn.textContent = 'Editar';
            editBtn.addEventListener('click', () => {
                const newTask = prompt('Edita la tarea:', task);
                if (newTask !== null && newTask.trim() !== '') {
                    tasks[index] = newTask;
                    saveTasks();
                    renderTasks();
                }
            });

            li.appendChild(deleteBtn);
            li.appendChild(editBtn);
            list.appendChild(li);
        });
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const newTask = input.value;
        if (newTask.trim() !== '') {
            tasks.push(newTask);
            input.value = '';
            saveTasks();
            renderTasks();
        }
    });

    // Lógica de Login
    const checkLogin = () => {
        if (localStorage.getItem('isLoggedIn') === 'true') {
            loginSection.classList.add('hidden');
            crudSection.classList.remove('hidden');
            renderTasks();
        } else {
            loginSection.classList.remove('hidden');
            crudSection.classList.add('hidden');
        }
    };

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = usernameInput.value;
        const password = passwordInput.value;
        if (username === 'admin' && password === '12345') {
            localStorage.setItem('isLoggedIn', 'true');
            checkLogin();
        } else {
            errorMessage.classList.remove('hidden');
        }
    });

    checkLogin();
});