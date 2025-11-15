// API Base URL
const API_BASE = 'http://localhost:5000/api';

// State Management
let timerInterval = null;
let timerSeconds = 25 * 60; // 25 minutes default
let timerDuration = 25 * 60;
let isTimerRunning = false;
let currentFilter = 'all';
let allTasks = [];

// DOM Elements
const timerDisplay = document.getElementById('timerDisplay');
const timerProgress = document.getElementById('timerProgress');
const startTimerBtn = document.getElementById('startTimer');
const pauseTimerBtn = document.getElementById('pauseTimer');
const resetTimerBtn = document.getElementById('resetTimer');
const timerDurationSelect = document.getElementById('timerDuration');
const timerSound = document.getElementById('timerSound');

const taskTitle = document.getElementById('taskTitle');
const taskSubject = document.getElementById('taskSubject');
const taskDescription = document.getElementById('taskDescription');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const filterBtns = document.querySelectorAll('.filter-btn');

const resourceSubject = document.getElementById('resourceSubject');
const getResourcesBtn = document.getElementById('getResourcesBtn');
const resourcesDisplay = document.getElementById('resourcesDisplay');

const totalPointsEl = document.getElementById('totalPoints');
const currentStreakEl = document.getElementById('currentStreak');
const completedTasksEl = document.getElementById('completedTasks');
const longestStreakEl = document.getElementById('longestStreak');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    loadStats();
    updateTimerDisplay();
    
    // Event Listeners
    startTimerBtn.addEventListener('click', startTimer);
    pauseTimerBtn.addEventListener('click', pauseTimer);
    resetTimerBtn.addEventListener('click', resetTimer);
    timerDurationSelect.addEventListener('change', onTimerDurationChange);
    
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
    
    getResourcesBtn.addEventListener('click', loadResources);
});

// ========== TIMER FUNCTIONS ==========

function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Update progress circle
    const circumference = 2 * Math.PI * 115; // radius = 115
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

function completeTimer() {
    pauseTimer();
    timerSound.play().catch(e => console.log('Audio play failed:', e));
    alert('🎉 Focus session complete! Great job! Take a short break.');
    resetTimer();
}

function onTimerDurationChange() {
    const minutes = parseInt(timerDurationSelect.value);
    timerDuration = minutes * 60;
    timerSeconds = timerDuration;
    updateTimerDisplay();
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
    const filteredTasks = filterTasks(allTasks);
    
    if (filteredTasks.length === 0) {
        showEmptyState(getEmptyMessage());
        return;
    }
    
    taskList.innerHTML = filteredTasks.map(task => createTaskHTML(task)).join('');
    
    // Add event listeners to checkboxes and delete buttons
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

function createTaskHTML(task) {
    const createdDate = new Date(task.created_at).toLocaleDateString();
    const subjectBadge = task.subject ? `<span class="task-subject">${task.subject}</span>` : '';
    const description = task.description ? `<div class="task-description">${task.description}</div>` : '';
    
    return `
        <div class="task-item ${task.completed ? 'completed' : ''}">
            <input type="checkbox" 
                   class="task-checkbox" 
                   data-task-id="${task.id}" 
                   ${task.completed ? 'checked' : ''}>
            <div class="task-content">
                <div class="task-title">${escapeHtml(task.title)}</div>
                ${subjectBadge}
                ${description}
                <div class="task-meta">Created: ${createdDate}</div>
            </div>
            <div class="task-actions">
                <button class="btn btn-danger btn-sm delete-task-btn" data-task-id="${task.id}">🗑️</button>
            </div>
        </div>
    `;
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
        description: taskDescription.value.trim()
    };
    
    try {
        const response = await fetch(`${API_BASE}/tasks`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(taskData)
        });
        
        if (response.ok) {
            taskTitle.value = '';
            taskSubject.value = '';
            taskDescription.value = '';
            await loadTasks();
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
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ completed })
        });
        
        if (response.ok) {
            await loadTasks();
            await loadStats();
            
            if (completed) {
                showNotification('🎉 Task completed! +10 points!');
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
        } else {
            alert('Failed to delete task');
        }
    } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task. Please try again.');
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
    } catch (error) {
        console.error('Error loading stats:', error);
    }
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

// ========== UTILITY FUNCTIONS ==========

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showNotification(message) {
    // Create a simple notification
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
