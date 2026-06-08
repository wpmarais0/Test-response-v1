document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const columns = ['todo', 'inprogress', 'done'];
    const trashZone = document.getElementById('trash-zone');

    // Load initial data from localStorage

    let boardData = JSON.parse(localStorage.getItem('kanbanBoard')) || {
        todo: [],
        inprogress: [],
        done: []
    };

    // Render the board initially
    renderBoard();

    // Function to save current state to localStorage
    function saveToLocalStorage() {
        localStorage.setItem('kanbanBoard', JSON.stringify(boardData));
    }

    // Function to render all columns
    function renderBoard() {
        columns.forEach(columnId => {
            const listElement = document.getElementById(`${columnId}-list`);
            listElement.innerHTML = ''; // Clear existing cards

            boardData[columnId].forEach((task, index) => {
                const card = createTaskCard(task.id, task.content, columnId);
                listElement.appendChild(card);
            });
        });
    }

    // Helper to create a task card element
    function createTaskCard(id, content, columnId) {
        const card = document.createElement('div');
        card.className = 'task-card';
        card.draggable = true;
        card.id = id;
        card.innerHTML = `
            <div>${content}</div>
            <button class="delete-btn">Delete</button>
        `;

        // Drag and Drop Events
        card.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', JSON.stringify({ id, columnId }));
            card.classList.add('dragging');
        });

        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
        });

        // Delete button functionality
        card.querySelector('.delete-btn').addEventListener('click', () => {
            boardData[columnId] = boardData[columnId].filter(t => t.id !== id);
            saveToLocalStorage();
            renderBoard();
        });

        return card;
    }

    // Drag and Drop logic for lists
    columns.forEach(columnId => {
        const listElement = document.getElementById(`${columnId}-list`);
        
        listElement.addEventListener('dragover', (e) => {
            e.preventDefault(); // Necessary to allow dropping
        });

        listElement.addEventListener('drop', (e) => {
            e.preventDefault();
            const data = JSON.parse(e.dataTransfer.getData('text/plain'));
            const sourceColumnId = data.columnId;
            const targetColumnId = columnId;
            const taskId = data.id;

            if (sourceColumnId !== targetColumnId) {
                // Move task in the data structure
                const sourceTasks = boardData[sourceColumnId];
                const targetTasks = boardData[targetColumnId];
                
                const taskIndex = sourceTasks.findIndex(t => t.id === taskId);
                if (taskIndex !== -1) {
                    const [task] = sourceTasks.splice(taskIndex, 1);
                    targetTasks.push(task);
                    saveToLocalStorage();
                    renderBoard();
                }
            }
        });
    });

    // Add Task functionality
    addTaskBtn.addEventListener('click', () => {
        const content = taskInput.value.trim();
        if (content) {
            const newTask = {
                id: Date.now().toString(),
                content: content
            };
            boardData.todo.push(newTask);
            taskInput.value = '';
            saveToLocalStorage();
            renderBoard();
        }
    });

    // Allow "Enter" key to add task
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTaskBtn.click();
        }
    });
});
