const input = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const list = document.getElementById('task-list');
const count = document.getElementById('count');
const filterButtons = document.querySelectorAll('.filter');
const historyToggle = document.getElementById('history-toggle');
const historyPanel = document.getElementById('history-panel');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');
let filter = 'all';
function load(key){
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}
let tasks = load('tasks');
let history = load('history');
function save(){
    localStorage.setItem('tasks', JSON.stringify(tasks));
    localStorage.setItem('history', JSON.stringify(history));
}
function log(action, text) {
    history.unshift({ action: action, text: text, time: Date.now() }); 
    if (history.length > 200) history.length = 200;
}
function formatTime(ms){
    return new Date(ms).toLocaleString("en-IN",{
        day:"numeric",
        month:"short",
        year:"numeric",
        hour:"numeric",
        minute:"2-digit",
    });
}
const labels={
    added: "Added",
    completed: "Completed",
    deleted: "Deleted",
    reopened: "Marked as Incomplete",
};
function renderHistory() {
    historyList.innerHTML = '';
    if (history.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'No history available.';
        historyList.appendChild(li);
        return;
    }
    history.forEach((entry) => {
        const li = document.createElement('li');
        li.textContent = labels[entry.action] + ': ' + entry.text;
        const time = document.createElement('span');
        time.className = 'time';
        time.textContent = formatTime(entry.time);
        li.appendChild(time);
        historyList.appendChild(li);
    });
}
function render() {
    list.innerHTML = '';
    const visible = tasks.filter((task) => {
        if (filter === 'done') return task.completed;
        if (filter === 'active') return !task.completed;
        return true;
    });
    visible.forEach((task) => {
        const li = document.createElement('li');
       if (task.completed) li.classList.add('done');
        const span = document.createElement('span');
        span.textContent = task.text;
        span.addEventListener('click', () => {
            task.completed = !task.completed;
            log(task.completed ? 'completed' : 'reopened', task.text);
            save();
            render();
        });
        const del = document.createElement('button');
        del.textContent = 'X';
        del.className = 'delete';
        del.addEventListener('click', () => {
            tasks = tasks.filter((t) => t.id !== task.id);
            log('deleted', task.text);
            save();
            render();
        });
        li.append(span, del);
        list.appendChild(li);
    });
    const left = tasks.filter((task) => !task.completed).length;
    count.textContent = left + (left === 1 ? ' task left' : ' tasks left');
    renderHistory();
}
function addTask() {
    const text = input.value.trim();
    if (!text) return;
    tasks.push({ id: Date.now(), text: text, completed: false });
    log('added', text);
    input.value = '';
    save();
    render();
}
addBtn.addEventListener('click', addTask);
input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTask();
});
filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        filter = btn.dataset.filter;
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        render();
    });
});
historyToggle.addEventListener('click', () => {
    historyPanel.hidden = !historyPanel.hidden;
    historyToggle.textContent = historyPanel.hidden ? 'Show History' : 'Hide History';
});
clearHistoryBtn.addEventListener('click', () => {
    history = [];
    save();
    renderHistory();
});
render();