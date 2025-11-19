let users = [];
let reminders = [];
let currentUser = null;
let streak = 0;
let lastActiveDate = '';

// usuarios salvos
function loadUsers() {
    const savedUsers = localStorage.getItem('users');
    users = savedUsers ? JSON.parse(savedUsers) : [];
}


// para salvar os usuarios
function saveUsers() {
    localStorage.setItem('users', JSON.stringify(users));
}


function showRegisterForm() {
    document.querySelector('.login-box').style.display = 'none';
    document.getElementById('registerBox').style.display = 'block';
}


function showLoginForm() {
    document.querySelector('.login-box').style.display = 'block';
    document.getElementById('registerBox').style.display = 'none';
}


function handleRegister(e) {
    e.preventDefault();
   
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const phone = document.getElementById('regPhone').value.trim();
    const birthdate = document.getElementById('regBirthdate').value;
   
    // obriga a senha ter 6 caracteres
    if (password.length < 6) {
        showRegisterAlert('A senha deve ter no mínimo 6 caracteres!');
        return;
    }
   
    // verifica se usuario ja existe
    if (users.find(u => u.username === username)) {
        showRegisterAlert('Usuário já cadastrado!');
        return;
    }
   
    // verifica se email ja existe
    if (users.find(u => u.email === email)) {
        showRegisterAlert('Email já cadastrado!');
        return;
    }
   
    // cria novo usuario
    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        username: username,
        password: password,
        phone: phone,
        birthdate: birthdate,
        createdAt: new Date().toISOString()
    };
   
    users.push(newUser);
    saveUsers();
   
    showRegisterAlert('Cadastro realizado com sucesso! Faça login.', 'success');
   
    setTimeout(() => {
        showLoginForm();
        document.getElementById('registerForm').reset();
    }, 2000);
}


function showRegisterAlert(message, type = 'error') {
    const alertDiv = document.getElementById('registerAlert');
    const alertClass = type === 'success' ? 'alert-success' : 'alert-error';
    alertDiv.innerHTML = `<div class="alert-login ${alertClass}">${message}</div>`;
    setTimeout(() => {
        alertDiv.innerHTML = '';
    }, 3000);
}


function handleLogin(e) {
    e.preventDefault();
   
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
   

    const user = users.find(u => u.username === username && u.password === password);
   
    if (user) {
        currentUser = user;
       
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('dashboard').classList.add('active');
        document.getElementById('currentUserName').textContent = user.name;
        document.getElementById('userEmail').textContent = user.email;
       
        loadData();
        updateStreak();
        renderReminders();
    } else {
        showLoginAlert('Usuário ou senha incorretos!');
    }
}


function logout() {
    if (confirm('Deseja realmente sair?')) {
        currentUser = null;
        reminders = [];
        streak = 0;
        lastActiveDate = '';
       
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('dashboard').classList.remove('active');
        document.getElementById('loginForm').reset();
    }
}


function showLoginAlert(message) {
    const alertDiv = document.getElementById('loginAlert');
    alertDiv.innerHTML = `<div class="alert-login alert-error">${message}</div>`;
    setTimeout(() => {
        alertDiv.innerHTML = '';
    }, 3000);
}


// carrega os dados salvos do usuario
function loadData() {
    try {
        const userReminders = localStorage.getItem(`reminders_${currentUser.id}`);
        const userStreak = localStorage.getItem(`streak_${currentUser.id}`);
        const userDate = localStorage.getItem(`lastActiveDate_${currentUser.id}`);
       
        reminders = userReminders ? JSON.parse(userReminders) : [];
        streak = userStreak ? parseInt(userStreak) : 0;
        lastActiveDate = userDate || '';
    } catch (error) {
        reminders = [];
        streak = 0;
        lastActiveDate = '';
    }
}


// salva no localstorage
function saveData() {
    if (!currentUser) return;
    try {
        localStorage.setItem(`reminders_${currentUser.id}`, JSON.stringify(reminders));
        localStorage.setItem(`streak_${currentUser.id}`, streak.toString());
        localStorage.setItem(`lastActiveDate_${currentUser.id}`, lastActiveDate);
    } catch (error) {
        showAlert('Erro ao salvar dados. Tente novamente.', 'error');
    }
}


// mostra alertas
function showAlert(message, type = 'success') {
    const alertContainer = document.getElementById('alertContainer');
    const alertClass = type === 'success' ? 'alert-success' : 'alert-info';

    alertContainer.innerHTML = `<div class="alert ${alertClass}">${message}</div>`;
   
    setTimeout(() => {
        alertContainer.innerHTML = '';
    }, 3000);
}


function updateStreak() {
    const today = new Date().toDateString();
   
    if (lastActiveDate !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
       
        if (lastActiveDate === yesterday.toDateString()) {
            streak++;
        } else if (lastActiveDate !== today && lastActiveDate !== '') {
            streak = 1;
        } else if (lastActiveDate === '') {
            streak = 1;
        }
       
        lastActiveDate = today;
        saveData();
    }

    document.getElementById('streakCount').textContent = `${streak} ${streak === 1 ? 'dia' : 'dias'}`;
}

// pra esconder a senha
function togglePasswordVisibility(passwordInputId, toggleIconId) {
    const passwordInput = document.getElementById(passwordInputId);
    const toggleIcon = document.getElementById(toggleIconId);


    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.textContent = '🙈';
    } else {
        passwordInput.type = 'password';
        toggleIcon.textContent = '👁️';
    }
}

//RADIX//
function convertTimeToMinutes(timeString) {
    const parts = timeString.split(':');
    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);
    return (hours * 60) + minutes;
}

function countingSort(arr, exp) {
    const n = arr.length;
    let output = new Array(n);
    let count = new Array(10).fill(0);

    for (let i = 0; i < n; i++) {
        let digit = Math.floor(arr[i].sortableTime / exp) % 10;
        count[digit]++;
    }

    for (let i = 1; i < 10; i++) {
        count[i] += count[i - 1];
    }

    for (let i = n - 1; i >= 0; i--) {
        let digit = Math.floor(arr[i].sortableTime / exp) % 10;
        output[count[digit] - 1] = arr[i];
        count[digit]--;
    }

    for (let i = 0; i < n; i++) {
        arr[i] = output[i];
    }
}

function radixSort(arr) {
    if (arr.length === 0) return arr;

    let maxMinutes = 0;
    for (let item of arr) {
        item.sortableTime = convertTimeToMinutes(item.time);
        if (item.sortableTime > maxMinutes) {
            maxMinutes = item.sortableTime;
        }
    }

    for (let exp = 1; Math.floor(maxMinutes / exp) > 0; exp *= 10) {
        countingSort(arr, exp);
    }

    for (let item of arr) {
        delete item.sortableTime;
    }
    
    return arr;
}

function sortRemindersByTime() {
    if (reminders.length > 1) {
        reminders = radixSort(reminders);
        renderReminders();
        showAlert('✅ Lembretes ordenados por horário!');
    } else if (reminders.length > 0) {
        showAlert('Você só tem um lembrete!', 'error');
    } else {
        showAlert('Nenhum lembrete para ordenar!', 'error');
    }
}
// FINAL RADIX//

function getCategoryIcon(category) {
    const icons = {
        'exercicio': '🏃‍♂️',
        'hidratacao': '💧',
        'exame': '🩺',
        'alimentacao': '🥗',
        'medicacao': '💊',
        'suplementos': '💪🏼',
        'outro': '📌'
    };
    return icons[category] || '📌';
}


// mostra todos os lembretes na tela
function renderReminders() {
    const list = document.getElementById('reminderList');
   
    if (reminders.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <p>🔭</p>
                <p>Nenhum lembrete cadastrado ainda</p>
            </div>
        `;
        return;
    }
   
    list.innerHTML = reminders.map(reminder => `
        <li class="reminder-item ${reminder.completed ? 'completed' : ''}" data-id="${reminder.id}">
            <div class="reminder-info">
                <h4>${getCategoryIcon(reminder.category)} ${reminder.title}</h4>
                <p>⏰ ${reminder.time} ${reminder.description ? '| ' + reminder.description : ''}</p>
            </div>
            <div class="reminder-actions">
                ${!reminder.completed ? `
                    <button class="btn-small btn-complete" onclick="completeReminder(${reminder.id})">
                        ✓ Concluir
                    </button>
                ` : ''}
                <button class="btn-small btn-delete" onclick="deleteReminder(${reminder.id})">
                    🗑️ Excluir
                </button>
            </div>
        </li>
    `).join('');
}

// adiciona lembrete novo
function addReminder(e) {
    e.preventDefault();
   
    const title = document.getElementById('title').value.trim();
    const category = document.getElementById('category').value;
    const time = document.getElementById('time').value;
    const description = document.getElementById('description').value.trim();
   
    if (!title || !category || !time) {
        showAlert('Por favor, preencha todos os campos obrigatórios!', 'error');
        return;
    }
   
    const reminder = {
        id: Date.now(),
        userId: currentUser.id,
        title: title,
        category: category,
        time: time,
        description: description,
        completed: false,
        createdAt: new Date().toISOString()
    };
   
    reminders.push(reminder);
    saveData();
   
    document.getElementById('reminderForm').reset();
    renderReminders();
    updateStreak();
   
    showAlert('✅ Lembrete adicionado com sucesso!');
}

function completeReminder(id) {
    reminders = reminders.map(r =>
        r.id === id ? {...r, completed: true} : r
    );
    saveData();
    renderReminders();
    updateStreak();
    showAlert('✅ Lembrete concluído!');
}

// deleta o lembrete
function deleteReminder(id) {
    if (confirm('Tem certeza que deseja excluir este lembrete?')) {
        reminders = reminders.filter(r => r.id !== id);
        saveData();
        renderReminders();
        showAlert('🗑️ Lembrete excluído!');
    }
}

document.addEventListener('DOMContentLoaded', function() {
    loadUsers();

    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('reminderForm').addEventListener('submit', addReminder);

    document.getElementById('toggleLoginPass').addEventListener('click', function() {
        togglePasswordVisibility('loginPassword', 'toggleLoginPass');
    });
   
    document.getElementById('toggleRegPass').addEventListener('click', function() {
        togglePasswordVisibility('regPassword', 'toggleRegPass');
    });
});