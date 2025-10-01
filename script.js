/* script.js */

// Load tasks from local storage when page loads
window.onload = function() {
    loadTasks();
};

// Drag & Drop Feature
let draggedItem = null;

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("taskList").addEventListener("dragstart", (event) => {
        draggedItem = event.target;
        event.target.style.opacity = "0.5";
    });

    document.getElementById("taskList").addEventListener("dragend", (event) => {
        event.target.style.opacity = "1";
    });

    document.getElementById("taskList").addEventListener("dragover", (event) => {
        event.preventDefault();
    });

    document.getElementById("taskList").addEventListener("drop", (event) => {
        event.preventDefault();
        if (event.target.tagName === "LI") {
            let list = document.getElementById("taskList");
            list.insertBefore(draggedItem, event.target.nextSibling);
            saveAllTasks();
        }
    });
});

function addTask() {
    let taskInput = document.getElementById('taskInput');
    let dueDate = document.getElementById('dueDate').value;
    let priority = document.getElementById('priority').value;
    let taskText = taskInput.value.trim();

    if (taskText === '') {
        alert("Task cannot be empty!");
        return;
    }

    let taskList = document.getElementById('taskList');

    let li = document.createElement('li');
    li.draggable = true;

    let priorityClass = priority === "High" ? "priority-high" : priority === "Medium" ? "priority-medium" : "priority-low";

    li.innerHTML = `<span class="${priorityClass}">${taskText} (Due: ${dueDate || "No date"}) - ${priority}</span>
                    <button onclick="editTask(this)">Edit</button>
                    <button onclick="removeTask(this)">Delete</button>`;

    taskList.appendChild(li);

    saveTask(taskText, dueDate, priority);
    taskInput.value = '';
    document.getElementById('dueDate').value = '';
}

function removeTask(button) {
    let li = button.parentElement;
    let taskText = li.querySelector('span').textContent;
    li.remove();
    deleteTask(taskText);
}

function editTask(button) {
    let li = button.parentElement;
    let span = li.querySelector('span');
    let oldTaskDetails = span.textContent;

    let newTaskText = prompt("Edit Task:", oldTaskDetails.split(" (Due: ")[0]);
    let newDueDate = prompt("Edit Due Date (YYYY-MM-DD):", oldTaskDetails.split("Due: ")[1].split(") - ")[0]);
    let newPriority = prompt("Edit Priority (Low, Medium, High):", oldTaskDetails.split("- ")[1]);

    if (newTaskText && newDueDate && newPriority) {
        let priorityClass = newPriority === "High" ? "priority-high" : newPriority === "Medium" ? "priority-medium" : "priority-low";
        span.className = priorityClass;
        span.textContent = `${newTaskText} (Due: ${newDueDate}) - ${newPriority}`;
        updateTask(oldTaskDetails, newTaskText, newDueDate, newPriority);
    }
}

function filterTasks() {
    let filterText = document.getElementById('filterInput').value.toLowerCase();
    let tasks = document.querySelectorAll('#taskList li');

    tasks.forEach(task => {
        let text = task.querySelector('span').textContent.toLowerCase();
        task.style.display = text.includes(filterText) ? 'flex' : 'none';
    });
}

// Local Storage functions
function saveTask(task, dueDate, priority) {
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.push({ task, dueDate, priority });
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function deleteTask(taskText) {
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks = tasks.filter(t => t.task !== taskText.split(" (Due: ")[0]);
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function updateTask(oldTask, newTask, newDueDate, newPriority) {
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let index = tasks.findIndex(t => t.task === oldTask.split(" (Due: ")[0]);
    if (index !== -1) {
        tasks[index] = { task: newTask, dueDate: newDueDate, priority: newPriority };
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
}

function saveAllTasks() {
    let taskList = document.querySelectorAll('#taskList li span');
    let tasks = [];
    taskList.forEach(span => {
        let [task, dueDate, priority] = span.textContent.match(/^(.*?) \(Due: (.*?)\) - (.*)$/).slice(1);
        tasks.push({ task, dueDate, priority });
    });
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let taskList = document.getElementById('taskList');

    tasks.forEach(({ task, dueDate, priority }) => {
        addTask(task, dueDate, priority);
    });
}
