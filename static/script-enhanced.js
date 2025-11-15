// API Base URL
const API_BASE = 'http://localhost:5000/api';

// State Management
let timerInterval = null;
let timerSeconds = 25 * 60;
let timerDuration = 25 * 60;
let isTimerRunning = false;
let currentFilter = 'all';
let allTasks = [];
let bulkSelectMode = false;
let selectedTaskIds = new Set();
let currentSort = 'newest';
let searchQuery = '';

// Charts
let tasksChart, subjectChart, priorityChart, focusChart;

// DOM Elements - Timer
const timerDisplay = document.getElementById('timerDisplay');
const timerProgress = document.getElementById('timerProgress');
const startTimerBtn = document.getElementById('startTimer');
const pauseTimerBtn = document.getElementById('pauseTimer');
const resetTimerBtn = document.getElementById('resetTimer');
const timerDurationSelect = document.getElementById('timerDuration');
const timerSound = document.getElementById('timerSound');
const autoBreakCheckbox = document.getElementById('autoBreak');
const enableNotificationsCheckbox = document.getElementById('enableNotifications');
const soundEnabledCheckbox = document.getElementById('soundEnabled');

// DOM Elements - Tasks
const taskTitle = document.getElementById('taskTitle');
const taskSubject = document.getElementById('taskSubject');
const taskDescription = document.getElementById('taskDescription');
const taskPriority = document.getElementById('taskPriority');
const taskDifficulty = document.getElementById('taskDifficulty');
const taskDueDate = document.getElementById('taskDueDate');
const taskTags = document.getElementById('taskTags');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const filterBtns = document.querySelectorAll('.filter-btn');
const searchTasks = document.getElementById('searchTasks');
const sortTasks = document.getElementById('sortTasks');
const bulkSelectBtn = document.getElementById('bulkSelectBtn');
const bulkCompleteBtn = document.getElementById('bulkCompleteBtn');
const bulkDeleteBtn = document.getElementById('bulkDeleteBtn');
const exportBtn = document.getElementById('exportBtn');

// DOM Elements - Resources
const resourceSubject = document.getElementById('resourceSubject');
const getResourcesBtn = document.getElementById('getResourcesBtn');
const resourcesDisplay = document.getElementById('resourcesDisplay');

// DOM Elements - Stats
const totalPointsEl = document.getElementById('totalPoints');
const currentStreakEl = document.getElementById('currentStreak');
const completedTasksEl = document.getElementById('completedTasks');
const longestStreakEl = document.getElementById('longestStreak');
const totalPomodorosEl = document.getElementById('totalPomodoros');

// DOM Elements - Modals & Controls
const darkModeToggle = document.getElementById('darkModeToggle');
const achievementsBtn = document.getElementById('achievementsBtn');
const analyticsBtn = document.getElementById('analyticsBtn');
const achievementsModal = document.getElementById('achievementsModal');
const analyticsModal = document.getElementById('analyticsModal');
const editTaskModal = document.getElementById('editTaskModal');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    loadStats();
    updateTimerDisplay();
    initDarkMode();
    requestNotificationPermission();
    
    // Event Listeners - Timer
    startTimerBtn.addEventListener('click', startTimer);
    pauseTimerBtn.addEventListener('click', pauseTimer);
    resetTimerBtn.addEventListener('click', resetTimer);
    timerDurationSelect.addEventListener('change', onTimerDurationChange);
    
    // Event Listeners - Tasks
    addTaskBtn.addEventListener('click', addTask);
    taskTitle.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            renderTasks();
        });
    });
    
    searchTasks.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderTasks();
    });
    
    sortTasks.addEventListener('change', (e) => {
        currentSort = e.target.value;
        renderTasks();
    });
    
    bulkSelectBtn.addEventListener('click', toggleBulkSelectMode);
    bulkCompleteBtn.addEventListener('click', bulkCompleteTasks);
    bulkDeleteBtn.addEventListener('click', bulkDeleteTasks);
    exportBtn.addEventListener('click', exportData);
    
    // Event Listeners - Resources
    getResourcesBtn.addEventListener('click', loadResources);
    
    // Event Listeners - Modals
    darkModeToggle.addEventListener('click', toggleDarkMode);
    achievementsBtn.addEventListener('click', () => openModal('achievementsModal'));
    analyticsBtn.addEventListener('click', () => openModal('analyticsModal'));
    
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            closeModal(e.target.dataset.modal);
        });
    });
    
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
        // Event delegation for reset achievements button
        if (e.target.id === 'resetAchievementsBtn') {
            resetAchievements();
        }
    });
    
    document.getElementById('saveEditBtn').addEventListener('click', saveTaskEdit);
    document.getElementById('cancelEditBtn').addEventListener('click', () => closeModal('editTaskModal'));
});

// ========== DARK MODE ==========

function initDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    if (isDark) {
        document.body.classList.add('dark-mode');
        darkModeToggle.textContent = '☀️ Light Mode';
    }
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDark);
    darkModeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
}

// ========== TIMER FUNCTIONS ==========

function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    const circumference = 2 * Math.PI * 115;
    const progress = (timerSeconds / timerDuration) * circumference;
    timerProgress.style.strokeDashoffset = circumference - progress;
}

function startTimer() {
    if (isTimerRunning) return;
    
    isTimerRunning = true;
    startTimerBtn.disabled = true;
    pauseTimerBtn.disabled = false;
    
    timerInterval = setInterval(() => {
        timerSeconds--;
        updateTimerDisplay();
        
        if (timerSeconds <= 0) {
            completeTimer();
        }
    }, 1000);
}

function pauseTimer() {
    isTimerRunning = false;
    startTimerBtn.disabled = false;
    pauseTimerBtn.disabled = true;
    clearInterval(timerInterval);
}

function resetTimer() {
    pauseTimer();
    timerSeconds = timerDuration;
    updateTimerDisplay();
}

async function completeTimer() {
    pauseTimer();
    
    // Play sound if enabled
    if (soundEnabledCheckbox.checked) {
        timerSound.play().catch(e => console.log('Audio play failed:', e));
    }
    
    // Show notification if enabled
    if (enableNotificationsCheckbox.checked && Notification.permission === 'granted') {
        new Notification('🎉 Focus Session Complete!', {
            body: 'Great job! Take a short break.',
            icon: '⏰'
        });
    }
    
    // Save timer history
    await saveTimerHistory(timerDuration / 60);
    
    // Auto break
    if (autoBreakCheckbox.checked) {
        showNotification('Starting 5-minute break...');
        timerDuration = 5 * 60;
        timerSeconds = timerDuration;
        updateTimerDisplay();
        setTimeout(() => startTimer(), 2000);
    } else {
        alert('🎉 Focus session complete! Great job! Take a short break.');
        resetTimer();
    }
    
    await loadStats();
}

function onTimerDurationChange() {
    const minutes = parseInt(timerDurationSelect.value);
    timerDuration = minutes * 60;
    timerSeconds = timerDuration;
    updateTimerDisplay();
}

async function saveTimerHistory(duration) {
    try {
        await fetch(`${API_BASE}/timer-history`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ duration: duration * 60, completed: true })
        });
    } catch (error) {
        console.error('Error saving timer history:', error);
    }
}

function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// ========== TASK MANAGEMENT FUNCTIONS ==========

async function loadTasks() {
    try {
        const response = await fetch(`${API_BASE}/tasks`);
        allTasks = await response.json();
        renderTasks();
    } catch (error) {
        console.error('Error loading tasks:', error);
        showEmptyState('Failed to load tasks. Please refresh the page.');
    }
}

function renderTasks() {
    let filteredTasks = filterTasks(allTasks);
    filteredTasks = searchTasks_(filteredTasks);
    filteredTasks = sortTasksFunc(filteredTasks);
    
    if (filteredTasks.length === 0) {
        showEmptyState(getEmptyMessage());
        return;
    }
    
    taskList.innerHTML = filteredTasks.map(task => createTaskHTML(task)).join('');
    attachTaskEventListeners();
}

function filterTasks(tasks) {
    switch (currentFilter) {
        case 'active':
            return tasks.filter(task => !task.completed);
        case 'completed':
            return tasks.filter(task => task.completed);
        default:
            return tasks;
    }
}

function searchTasks_(tasks) {
    if (!searchQuery) return tasks;
    
    return tasks.filter(task => 
        task.title.toLowerCase().includes(searchQuery) ||
        (task.description && task.description.toLowerCase().includes(searchQuery)) ||
        (task.subject && task.subject.toLowerCase().includes(searchQuery)) ||
        (task.tags && task.tags.toLowerCase().includes(searchQuery))
    );
}

function sortTasksFunc(tasks) {
    const sorted = [...tasks];
    
    switch (currentSort) {
        case 'oldest':
            return sorted.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        case 'priority':
            const priorityOrder = { high: 0, medium: 1, low: 2 };
            return sorted.sort((a, b) => priorityOrder[a.priority || 'medium'] - priorityOrder[b.priority || 'medium']);
        case 'due_date':
            return sorted.sort((a, b) => {
                if (!a.due_date) return 1;
                if (!b.due_date) return -1;
                return new Date(a.due_date) - new Date(b.due_date);
            });
        case 'subject':
            return sorted.sort((a, b) => (a.subject || '').localeCompare(b.subject || ''));
        case 'newest':
        default:
            return sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
}

function createTaskHTML(task) {
    const createdDate = new Date(task.created_at).toLocaleDateString();
    const isOverdue = task.due_date && new Date(task.due_date) < new Date() && !task.completed;
    
    const subjectBadge = task.subject ? `<span class="task-subject">${task.subject}</span>` : '';
    const priorityBadge = task.priority ? `<span class="task-priority ${task.priority}">${task.priority.toUpperCase()}</span>` : '';
    const difficultyBadge = task.difficulty ? `<span class="task-difficulty">${task.difficulty}</span>` : '';
    
    const tags = task.tags ? task.tags.split(',').map(tag => 
        `<span class="task-tag">${tag.trim()}</span>`
    ).join('') : '';
    
    const dueDateText = task.due_date ? 
        `<div class="task-due-date ${isOverdue ? 'overdue' : ''}">
            📅 Due: ${new Date(task.due_date).toLocaleDateString()} 
            ${isOverdue ? ' (OVERDUE!)' : ''}
        </div>` : '';
    
    const description = task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : '';
    
    const bulkCheckbox = bulkSelectMode ? 
        `<input type="checkbox" class="bulk-select-checkbox" data-task-id="${task.id}" 
         ${selectedTaskIds.has(task.id) ? 'checked' : ''}>` : '';
    
    return `
        <div class="task-item ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''} ${bulkSelectMode ? 'bulk-select-mode' : ''}">
            ${bulkCheckbox}
            <input type="checkbox" 
                   class="task-checkbox" 
                   data-task-id="${task.id}" 
                   ${task.completed ? 'checked' : ''}>
            <div class="task-content">
                <div class="task-title">${escapeHtml(task.title)}</div>
                <div class="task-badges">
                    ${subjectBadge}
                    ${priorityBadge}
                    ${difficultyBadge}
                    ${tags}
                </div>
                ${description}
                ${dueDateText}
                <div class="task-meta">Created: ${createdDate}</div>
            </div>
            <div class="task-actions-btns">
                <button class="btn btn-secondary btn-sm edit-task-btn" data-task-id="${task.id}">✏️</button>
                <button class="btn btn-danger btn-sm delete-task-btn" data-task-id="${task.id}">🗑️</button>
            </div>
        </div>
    `;
}

function attachTaskEventListeners() {
    document.querySelectorAll('.task-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const taskId = parseInt(e.target.dataset.taskId);
            toggleTaskComplete(taskId, e.target.checked);
        });
    });
    
    document.querySelectorAll('.delete-task-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const taskId = parseInt(e.target.dataset.taskId);
            deleteTask(taskId);
        });
    });
    
    document.querySelectorAll('.edit-task-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const taskId = parseInt(e.target.dataset.taskId);
            openEditTaskModal(taskId);
        });
    });
    
    document.querySelectorAll('.bulk-select-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            const taskId = parseInt(e.target.dataset.taskId);
            if (e.target.checked) {
                selectedTaskIds.add(taskId);
            } else {
                selectedTaskIds.delete(taskId);
            }
            updateBulkButtons();
        });
    });
}

function showEmptyState(message) {
    taskList.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">📭</div>
            <p>${message}</p>
        </div>
    `;
}

function getEmptyMessage() {
    if (searchQuery) return 'No tasks match your search.';
    
    switch (currentFilter) {
        case 'active':
            return 'No active tasks. Great job! 🎉';
        case 'completed':
            return 'No completed tasks yet. Start working! 💪';
        default:
            return 'No tasks yet. Add your first task above! 👆';
    }
}

async function addTask() {
    const title = taskTitle.value.trim();
    
    if (!title) {
        alert('Please enter a task title');
        return;
    }
    
    const taskData = {
        title: title,
        subject: taskSubject.value,
        description: taskDescription.value.trim(),
        priority: taskPriority.value,
        difficulty: taskDifficulty.value,
        due_date: taskDueDate.value || null,
        tags: taskTags.value.trim()
    };
    
    try {
        const response = await fetch(`${API_BASE}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData)
        });
        
        if (response.ok) {
            taskTitle.value = '';
            taskSubject.value = '';
            taskDescription.value = '';
            taskPriority.value = 'medium';
            taskDifficulty.value = 'medium';
            taskDueDate.value = '';
            taskTags.value = '';
            await loadTasks();
            showNotification('✅ Task added successfully!');
        } else {
            alert('Failed to add task');
        }
    } catch (error) {
        console.error('Error adding task:', error);
        alert('Failed to add task. Please try again.');
    }
}

async function toggleTaskComplete(taskId, completed) {
    try {
        const response = await fetch(`${API_BASE}/tasks/${taskId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed })
        });
        
        if (response.ok) {
            await loadTasks();
            await loadStats();
            
            if (completed) {
                const task = allTasks.find(t => t.id === taskId);
                const points = { easy: 5, medium: 10, hard: 20 }[task?.difficulty || 'medium'];
                showNotification(`🎉 Task completed! +${points} points!`);
                checkNewAchievements();
            }
        } else {
            alert('Failed to update task');
        }
    } catch (error) {
        console.error('Error updating task:', error);
        alert('Failed to update task. Please try again.');
    }
}

async function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/tasks/${taskId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            await loadTasks();
            showNotification('🗑️ Task deleted');
        } else {
            alert('Failed to delete task');
        }
    } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task. Please try again.');
    }
}

function openEditTaskModal(taskId) {
    const task = allTasks.find(t => t.id === taskId);
    if (!task) return;
    
    document.getElementById('editTaskId').value = task.id;
    document.getElementById('editTaskTitle').value = task.title;
    document.getElementById('editTaskSubject').value = task.subject || '';
    document.getElementById('editTaskDescription').value = task.description || '';
    document.getElementById('editTaskPriority').value = task.priority || 'medium';
    document.getElementById('editTaskDifficulty').value = task.difficulty || 'medium';
    document.getElementById('editTaskDueDate').value = task.due_date || '';
    document.getElementById('editTaskTags').value = task.tags || '';
    
    openModal('editTaskModal');
}

async function saveTaskEdit() {
    const taskId = parseInt(document.getElementById('editTaskId').value);
    
    const taskData = {
        title: document.getElementById('editTaskTitle').value.trim(),
        subject: document.getElementById('editTaskSubject').value,
        description: document.getElementById('editTaskDescription').value.trim(),
        priority: document.getElementById('editTaskPriority').value,
        difficulty: document.getElementById('editTaskDifficulty').value,
        due_date: document.getElementById('editTaskDueDate').value || null,
        tags: document.getElementById('editTaskTags').value.trim()
    };
    
    if (!taskData.title) {
        alert('Please enter a task title');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/tasks/${taskId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData)
        });
        
        if (response.ok) {
            await loadTasks();
            closeModal('editTaskModal');
            showNotification('💾 Task updated successfully!');
        } else {
            alert('Failed to update task');
        }
    } catch (error) {
        console.error('Error updating task:', error);
        alert('Failed to update task. Please try again.');
    }
}

// ========== BULK OPERATIONS ==========

function toggleBulkSelectMode() {
    bulkSelectMode = !bulkSelectMode;
    selectedTaskIds.clear();
    
    if (bulkSelectMode) {
        bulkSelectBtn.textContent = 'Cancel Selection';
        bulkCompleteBtn.style.display = 'inline-block';
        bulkDeleteBtn.style.display = 'inline-block';
    } else {
        bulkSelectBtn.textContent = 'Select Multiple';
        bulkCompleteBtn.style.display = 'none';
        bulkDeleteBtn.style.display = 'none';
    }
    
    renderTasks();
}

function updateBulkButtons() {
    const count = selectedTaskIds.size;
    bulkCompleteBtn.textContent = `✓ Complete Selected (${count})`;
    bulkDeleteBtn.textContent = `🗑️ Delete Selected (${count})`;
}

async function bulkCompleteTasks() {
    if (selectedTaskIds.size === 0) {
        alert('No tasks selected');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/bulk-complete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ task_ids: Array.from(selectedTaskIds) })
        });
        
        if (response.ok) {
            showNotification(`🎉 ${selectedTaskIds.size} tasks completed!`);
            selectedTaskIds.clear();
            toggleBulkSelectMode();
            await loadTasks();
            await loadStats();
            checkNewAchievements();
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to complete tasks');
    }
}

async function bulkDeleteTasks() {
    if (selectedTaskIds.size === 0) {
        alert('No tasks selected');
        return;
    }
    
    if (!confirm(`Delete ${selectedTaskIds.size} tasks?`)) return;
    
    try {
        const response = await fetch(`${API_BASE}/bulk-delete`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ task_ids: Array.from(selectedTaskIds) })
        });
        
        if (response.ok) {
            showNotification(`🗑️ ${selectedTaskIds.size} tasks deleted`);
            selectedTaskIds.clear();
            toggleBulkSelectMode();
            await loadTasks();
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to delete tasks');
    }
}

// ========== STATS FUNCTIONS ==========

async function loadStats() {
    try {
        const response = await fetch(`${API_BASE}/stats`);
        const stats = await response.json();
        
        totalPointsEl.textContent = stats.total_points;
        currentStreakEl.textContent = stats.current_streak;
        completedTasksEl.textContent = stats.completed_tasks;
        longestStreakEl.textContent = stats.longest_streak;
        totalPomodorosEl.textContent = stats.total_pomodoros || 0;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// ========== ACHIEVEMENTS ==========

async function checkNewAchievements() {
    try {
        const response = await fetch(`${API_BASE}/achievements`);
        const achievements = await response.json();
        
        const newlyUnlocked = achievements.filter(a => {
            const unlockTime = new Date(a.unlocked_at);
            const now = new Date();
            return a.unlocked && (now - unlockTime) < 5000; // Last 5 seconds
        });
        
        newlyUnlocked.forEach(achievement => {
            showNotification(`🏆 Achievement Unlocked: ${achievement.name}!`);
        });
    } catch (error) {
        console.error('Error checking achievements:', error);
    }
}

async function loadAchievements() {
    try {
        const response = await fetch(`${API_BASE}/achievements`);
        const achievements = await response.json();
        
        const achievementsList = document.getElementById('achievementsList');
        achievementsList.innerHTML = achievements.map(achievement => `
            <div class="achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}">
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-name">${achievement.name}</div>
                <div class="achievement-description">${achievement.description}</div>
                ${achievement.unlocked ? 
                    `<div class="achievement-unlocked-date">Unlocked: ${new Date(achievement.unlocked_at).toLocaleDateString()}</div>` : 
                    ''}
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading achievements:', error);
    }
}

async function resetAchievements() {
    if (!confirm('Are you sure you want to reset all achievements? This action cannot be undone!')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/reset-achievements`, {
            method: 'POST'
        });
        
        if (response.ok) {
            showToast('All achievements have been reset!');
            await loadAchievements();
            await loadStats();
        } else {
            showToast('Failed to reset achievements', 'error');
        }
    } catch (error) {
        console.error('Error resetting achievements:', error);
        showToast('Error resetting achievements', 'error');
    }
}

// ========== ANALYTICS ==========

async function loadAnalytics() {
    try {
        const [analyticsRes, timerHistoryRes] = await Promise.all([
            fetch(`${API_BASE}/analytics`),
            fetch(`${API_BASE}/timer-history?days=7`)
        ]);
        
        const analytics = await analyticsRes.json();
        const timerHistory = await timerHistoryRes.json();
        
        renderTasksChart(analytics.tasks_per_day);
        renderSubjectChart(analytics.tasks_by_subject);
        renderPriorityChart(analytics.tasks_by_priority);
        renderFocusChart(timerHistory);
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

function renderTasksChart(data) {
    const ctx = document.getElementById('tasksChart');
    if (!ctx) return;
    
    if (tasksChart) tasksChart.destroy();
    
    const labels = data.map(d => new Date(d.date).toLocaleDateString());
    const values = data.map(d => d.count);
    
    tasksChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Tasks Completed',
                data: values,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { legend: { display: false } }
        }
    });
}

function renderSubjectChart(data) {
    const ctx = document.getElementById('subjectChart');
    if (!ctx || data.length === 0) return;
    
    if (subjectChart) subjectChart.destroy();
    
    subjectChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: data.map(d => d.subject || 'Other'),
            datasets: [{
                data: data.map(d => d.count),
                backgroundColor: ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#14b8a6']
            }]
        },
        options: { responsive: true, maintainAspectRatio: true }
    });
}

function renderPriorityChart(data) {
    const ctx = document.getElementById('priorityChart');
    if (!ctx || data.length === 0) return;
    
    if (priorityChart) priorityChart.destroy();
    
    priorityChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.priority.toUpperCase()),
            datasets: [{
                label: 'Tasks by Priority',
                data: data.map(d => d.count),
                backgroundColor: ['#10b981', '#f59e0b', '#ef4444']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { legend: { display: false } }
        }
    });
}

function renderFocusChart(data) {
    const ctx = document.getElementById('focusChart');
    if (!ctx) return;
    
    if (focusChart) focusChart.destroy();
    
    const labels = data.map(d => new Date(d.date).toLocaleDateString());
    const values = data.map(d => (d.total_time || 0) / 60); // Convert to minutes
    
    focusChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Focus Time (minutes)',
                data: values,
                backgroundColor: '#8b5cf6'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: { legend: { display: false } }
        }
    });
}

// ========== RESOURCES FUNCTIONS ==========

async function loadResources() {
    const subject = resourceSubject.value;
    
    if (!subject) {
        alert('Please select a subject');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/resources?subject=${encodeURIComponent(subject)}`);
        const resources = await response.json();
        
        if (resources.error) {
            resourcesDisplay.innerHTML = `<p style="color: var(--danger-color);">${resources.error}</p>`;
            return;
        }
        
        renderResources(resources);
    } catch (error) {
        console.error('Error loading resources:', error);
        resourcesDisplay.innerHTML = '<p style="color: var(--danger-color);">Failed to load resources. Please try again.</p>';
    }
}

function renderResources(resources) {
    const html = Object.entries(resources).map(([key, data]) => {
        const resourceItems = data.resources.map(resource => `
            <div class="resource-item">
                <div class="resource-name">
                    <a href="${resource.url}" target="_blank" rel="noopener noreferrer">
                        📚 ${resource.name}
                    </a>
                </div>
                <div class="resource-type">${resource.type}</div>
            </div>
        `).join('');
        
        return `
            <div class="resource-subject">
                <h3>${data.subject}</h3>
                <div class="resource-list">
                    ${resourceItems}
                </div>
            </div>
        `;
    }).join('');
    
    resourcesDisplay.innerHTML = html;
}

// ========== EXPORT DATA ==========

async function exportData() {
    try {
        const response = await fetch(`${API_BASE}/export`);
        const data = await response.json();
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `procrastino-export-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        showNotification('📥 Data exported successfully!');
    } catch (error) {
        console.error('Error exporting data:', error);
        alert('Failed to export data');
    }
}

// ========== MODAL FUNCTIONS ==========

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    
    modal.classList.add('active');
    
    // Load data based on modal type
    if (modalId === 'achievementsModal') {
        loadAchievements();
    } else if (modalId === 'analyticsModal') {
        loadAnalytics();
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

// ========== UTILITY FUNCTIONS ==========

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--success-color);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: var(--shadow-lg);
        z-index: 1000;
        animation: fadeIn 0.3s ease;
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Auto-refresh stats every 30 seconds
setInterval(loadStats, 30000);
