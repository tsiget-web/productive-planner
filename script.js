//tsion
let tasks = [];
let currentFilter = "all";

const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const newTaskInput = document.getElementById("newTaskInput");
const deadlineInput = document.getElementById("deadlineInput");
const addBtn = document.getElementById("addBtn");
const selectAll = document.getElementById("selectAll");
const remainingCount = document.getElementById("remainingCount");
const filterButtons = document.querySelectorAll(".filters button");


function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
    const saved = localStorage.getItem("tasks");
    if (saved) {
        tasks = JSON.parse(saved).map(t => ({
            ...t,
            deadline: t.deadline ? new Date(t.deadline) : null
        }));
        renderTasks();
        return true;
    }
    return false;
}

async function fetchInitialAPI() {
    const res = await fetch("https://jsonplaceholder.typicode.com/todos");
    const data = await res.json();
    const limited = data.slice(0, 10);

    tasks = limited.map(item => ({
        id: item.id,
        description: item.title,
        completed: item.completed,
        source: "api",
        deadline: null,
        notified: false
    }));
    //betelhem

    saveTasks();
    renderTasks();
}


function renderTasks() {
    taskList.innerHTML = "";

    const searchTerm = searchInput.value.toLowerCase();

    let filtered = tasks.filter(task => {
        const matchesSearch = task.description.toLowerCase().includes(searchTerm);

        if (currentFilter === "active") return !task.completed && matchesSearch;
        if (currentFilter === "completed") return task.completed && matchesSearch;
        if (currentFilter === "overdue")
            return !task.completed && task.deadline && task.deadline < new Date() && matchesSearch;

        return matchesSearch;
    });


    filtered.forEach(task => {
        const li = document.createElement("li");
        li.className = "task";
        if (task.completed) li.classList.add("completed");
        if (!task.completed && task.deadline && task.deadline < new Date())
            li.classList.add("overdue-task");

        li.innerHTML = `
            <input type="checkbox" class="toggle" ${task.completed ? "checked" : ""}>
            <span class="desc">${task.description}</span>
            ${task.deadline ? `<span class="deadline">Due: ${task.deadline.toLocaleString()}</span>` : ""}
            <button class="edit">Edit</button>
            <button class="delete">X</button>
        `;
//kalkidan
        
        li.querySelector(".toggle").onclick = () => {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        };

       
        li.querySelector(".delete").onclick = () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        };

       
        li.querySelector(".edit").onclick = () => {
            const input = document.createElement("input");
            input.value = task.description;
            input.className = "edit-input";

            li.querySelector(".desc").replaceWith(input);
            input.focus();

            input.onblur = () => {
                task.description = input.value.trim() || task.description;
                saveTasks();
                renderTasks();
            };
        };

        taskList.appendChild(li);
    });

    updateRemaining();
}
//neima


function updateRemaining() {
    const remaining = tasks.filter(t => !t.completed).length;
    remainingCount.textContent = `${remaining} task(s) remaining`;
}

addBtn.onclick = () => {
    const desc = newTaskInput.value.trim();
    if (!desc) return;

    tasks.push({
        id: Date.now(),
        description: desc,
        completed: false,
        source: "user",
        deadline: deadlineInput.value ? new Date(deadlineInput.value) : null,
        notified: false
    });
    //hermela

    newTaskInput.value = "";
    deadlineInput.value = "";

    saveTasks();
    renderTasks();
};

newTaskInput.addEventListener("keypress", e => {
    if (e.key === "Enter") addBtn.onclick();
});


filterButtons.forEach(btn => {
    btn.onclick = () => {
        filterButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        currentFilter = btn.dataset.filter;
        renderTasks();
    };
});



searchInput.onkeyup = () => renderTasks();


selectAll.onchange = () => {
    const searchTerm = searchInput.value.toLowerCase();

    tasks.forEach(task => {
        const matchesSearch = task.description.toLowerCase().includes(searchTerm);

        if (currentFilter === "all" && matchesSearch) task.completed = selectAll.checked;
        if (currentFilter === "active" && !task.completed && matchesSearch) task.completed = selectAll.checked;
        if (currentFilter === "completed" && task.completed && matchesSearch) task.completed = selectAll.checked;
    });

    saveTasks();
    renderTasks();
};
//lensa


Notification.requestPermission();

function checkDeadlines() {
    const now = new Date();

    tasks.forEach(task => {
        if (!task.completed && task.deadline) {
            const diff = task.deadline - now;

            if (diff > 0 && diff < 15 * 60 * 1000 && !task.notified) {
                new Notification("Task Reminder!", {
                    body: `Your task "${task.description}" is due soon!`
                });
                task.notified = true;
                saveTasks();
            }
        }
    });
}

setInterval(checkDeadlines, 60000);



window.onload = () => {
    if (!loadTasks()) {
        fetchInitialAPI();
    }
};
document.querySelector("footer").style.position = "fixed";
document.querySelector("footer").style.bottom = "0";
footer.classList.add("sticky-footer");

