// 1. Get DOM elements
const taskInput = document.getElementById('task-input');
const dueDateInput = document.getElementById('due-date-input');
const addTaskButton = document.getElementById('add-task-button');
const taskList = document.getElementById('task-list');

// --- 2. Notification Functions ---

// 2a. Request permission to send notifications
function requestNotificationPermission() {
    // Check if the browser supports the Notification API
    if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                console.log('Notification permission granted.');
            } else {
                console.warn('Notification permission denied.');
            }
        });
    }
}

// 2b. Send a push notification
function sendNotification(title, body) {
    if (Notification.permission === 'granted') {
        // Send a native push notification
        new Notification(title, {
            body: body,
            // A simple icon helps the notification stand out
            icon: 'https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/23f0.png', // Clock emoji icon
            vibrate: [200, 100, 200]
        });
    }
}

// --- 3. Local Storage Functions ---

// Loads tasks from the browser's storage when the page opens
function loadTasks() {
    // Get tasks from local storage or an empty array if none exist
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.forEach(task => {
        // Only render tasks if the due date is in the future (or very recent)
        // This prevents old, expired tasks from cluttering the list forever
        const dueTime = new Date(task.due).getTime();
        if (dueTime > new Date().getTime() - (24 * 60 * 60 * 1000)) { // Display tasks from the last 24 hours
             renderTask(task);
        }
    });
}

// Saves the current state of the tasks to the browser's storage
function saveTasks() {
    // Collects all current tasks from the list
    const tasks = [];
    taskList.querySelectorAll('.task').forEach(li => {
        // Collects only the data needed to recreate the task
        tasks.push({
            title: li.querySelector('.task-title').textContent,
            due: li.dataset.due, 
        });
    });
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// --- 4. Reminder and Task Logic ---

// Sets a timer for a task
function setReminder(taskElement, dueTime) {
    const now = new Date().getTime();
    const timeUntilDue = dueTime - now;
    const taskTitle = taskElement.querySelector('.task-title').textContent;

    if (timeUntilDue > 0) {
        // Schedule a visual warning 5 minutes before the task is due
        const warningTime = timeUntilDue - (5 * 60 * 1000); 

        if (warningTime > 0) {
            setTimeout(() => {
                taskElement.classList.add('urgent');
            }, warningTime);
        }

        // Schedule the final notification when the task is due
        setTimeout(() => {
            // 1. Send the native push notification
            sendNotification('🚨 TASK DUE NOW!', taskTitle);

            // 2. Also update the style on the web page 
            taskElement.classList.remove('urgent'); 
            taskElement.style.borderLeftColor = 'red'; 
        }, timeUntilDue);
    }
}

// Creates the HTML element for a single task and adds it to the list
function renderTask(task) {
    const li = document.createElement('li');
    li.classList.add('task');
    li.dataset.due = task.due; // Store the raw due date on the element

    const dueTime = new Date(task.due);
    // Format the date for a clean display
    const formattedDate = dueTime.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }) + ' ' + dueTime.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit'
    });

    li.innerHTML = `
        <span class="task-title">${task.title}</span>
        <span class="task-due">Due: ${formattedDate}</span>
        <button class="delete-btn">Delete</button>
    `;

    // Attach Delete Listener: Removes the task from the DOM and updates local storage
    li.querySelector('.delete-btn').addEventListener('click', function() {
        li.remove();
        saveTasks(); 
    });

    taskList.appendChild(li);

    // Set the reminder timer
    setReminder(li, dueTime.getTime());
}

// Handles the click of the "Add Task" button
function addTask() {
    const title = taskInput.value.trim();
    const dueDate = dueDateInput.value;

    if (title === "" || dueDate === "") {
        alert("Please enter both a task title and a due date.");
        return;
    }

    const newTask = {
        title: title,
        due: dueDate 
    };

    renderTask(newTask);

    // Clear inputs and save
    taskInput.value = '';
    dueDateInput.value = '';
    saveTasks();
}

// --- 5. Event Listeners and Initialization ---

// Add task when the button is clicked
addTaskButton.addEventListener('click', addTask);

// Initialization: Load tasks and ask for notification permission when the page opens
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    requestNotificationPermission(); 
});
