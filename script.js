document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const resetPlanBtn = document.getElementById('resetPlanBtn');
    const columns = ['todo', 'inprogress', 'done'];

    // Load initial data from localStorage
    let boardData = JSON.parse(localStorage.getItem('kanbanBoard')) || {
        todo: [],
        inprogress: [],
        done: []
    };

    // Seed data if empty
    if (boardData.todo.length === 0 && boardData.inprogress.length === 0 && boardData.done.length === 0) {
        seedInitialPlan();
    }

    function seedInitialPlan() {
        const plan = [
            { content: "Day 1 - Push: Bench press or push-ups (3x8-12)", category: "Day 1" },
            { content: "Day 1 - Push: Incline dumbbell press (3x8-12)", category: "Day 1" },
            { content: "Day 1 - Push: Shoulder press (3x8-12)", category: "Day 1" },
            { content: "Day 1 - Push: Lateral raises (2-3x12-15)", category: "Day 1" },
            { content: "Day 1 - Push: Cable Flys or Machine Flys (2-3x12-15)", category: "Day 1" },
            { content: "Day 1 - Push: Triceps pushdowns (2-3x10-15)", category: "Day 1" },
            { content: "Day 1 - Abs: Sit Ups (3x12-15)", category: "Day 1" },
            { content: "Day 1 - Abs: Scissors (3x12-15)", category: "Day 1" },

            { content: "Day 2 - Pull: Lat pulldown or pull-ups (3x8-12)", category: "Day 2" },
            { content: "Day 2 - Pull: Barbell Rows (3x8-12)", category: "Day 2" },
            { content: "Day 2 - Pull: Seated row (3x8-12)", category: "Day 2" },
            { content: "Day 2 - Pull: Face pulls (2-3x12-15)", category: "Day 2" },
            { content: "Day 2 - Pull: Dumbbell curls (2-3x10-12)", category: "Day 2" },
            { content: "Day 2 - Pull: Hammer curls (2x10-12)", category: "Day 2" },
            { content: "Day 2 - Abs: Hanging Leg Raises (3x10-15)", category: "Day 2" },
            { content: "Day 2 - Abs: Cable Crunch (3x12-15)", category: "Day 2" },

            { content: "Day 3 - Legs: Squats or leg press (3x8-12)", category: "Day 3" },
            { content: "Day 3 - Legs: Romanian deadlifts (3x8-12)", category: "Day 3" },
            { content: "Day 3 - Legs: Lunges (2-3x10 each leg)", category: "Day 3" },
            { content: "Day 3 - Legs: Leg curls (2-3x10-15)", category: "Day 3" },
            { content: "Day 3 - Legs: Hamstring curls (2-3x10-15)", category: "Day 3" },
            { content: "Day 3 - Legs: Calf raises (3x12-15)", category: "Day 3" },
            { content: "Day 3 - Abs: Russian twist (3x12-15)", category: "Day 3" },
            { content: "Day 3 - Abs: Mountain climbers (3x12-15)", category: "Day 3" },

            { content: "Day 4 - Upper (Light): Incline bench (light) (3x10)", category: "Day 4" },
            { content: "Day 4 - Upper (Light): Machine Chest Press (3x10)", category: "Day 4" },
            { content: "Day 4 - Upper (Light): Machine Shoulder Press (3x10)", category: "Day 4" },
            { content: "Day 4 - Upper (Light): Rows (light) (3x10)", category: "Day 4" },
            { content: "Day 4 - Upper (Light): Lateral raises (2x15)", category: "Day 4" },
            { content: "Day 4 - Upper (Light): Biceps + triceps (light) (2x12 each)", category: "Day 4" },
            { content: "Day 4 - Abs: Plank (3x45-60 sec)", category: "Day 4" },
            { content: "Day 4 - Abs: Russian Twists (3x20)", category: "Day 4" },

            { content: "Day 5 - Lower (Light): Leg press (3x10-12)", category: "Day 5" },
            { content: "Day 5 - Lower (Light): Hip thrusts (3x10)", category: "Day 5" },
            { content: "Day 5 - Lower (Light): Leg extensions (2-3x12-15)", category: "Day 5" },
            { content: "Day 5 - Lower (Light): Hamstring curls (2-3x12-15)", category: "Day 5" },
            { content: "Day 5 - Lower (Light): Calves + core", category: "Day 5" }
        ];

        plan.forEach((item, index) => {
            boardData.todo.push({
                id: `seed-${index}`,
                content: item.content,
                category: item.category
            });
        });

        saveToLocalStorage();
        renderBoard();
    }

    // Function to save current state to localStorage
    function saveToLocalStorage() {
        localStorage.setItem('kanbanBoard', JSON.stringify(boardData));
    }

    // Function to render all columns
    function renderBoard() {
        columns.forEach(columnId => {
            const listElement = document.getElementById(`${columnId}-list`);
            if (!listElement) return;
            listElement.innerHTML = ''; // Clear existing cards

            boardData[columnId].forEach((task, index) => {
                const card = createTaskCard(task.id, task.content, columnId);
                listElement.appendChild(card);
            });
        });

        // Track live progress changes across the columns
        updateDoneTasksProgress();
    }

    // Helper to create a task card element
    function createTaskCard(id, content, columnId) {
        const card = document.createElement('div');
        card.className = 'task-card';
        card.draggable = true;
        card.id = id;
        
        card.innerHTML = `
            <div class="card-header">${content}</div>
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
        if (!listElement) return;
        
        listElement.addEventListener('dragover', (e) => {
            e.preventDefault(); 
        });

        listElement.addEventListener('drop', (e) => {
            e.preventDefault();
            const data = JSON.parse(e.dataTransfer.getData('text/plain'));
            const sourceColumnId = data.columnId;
            const targetColumnId = columnId;
            const taskId = data.id;

            if (sourceColumnId !== targetColumnId) {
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

    clearAllBtn.addEventListener('click', () => {
        boardData = { todo: [], inprogress: [], done: [] };
        saveToLocalStorage();
        renderBoard();
    });

    resetPlanBtn.addEventListener('click', () => {
        boardData = { todo: [], inprogress: [], done: [] };
        seedInitialPlan();
    });

    // --- PROGRESS BAR LOGIC ---
    function updateDoneTasksProgress() {
        const todoCount = boardData.todo.length;
        const inProgressCount = boardData.inprogress.length;
        const doneCount = boardData.done.length;
        const total = todoCount + inProgressCount + doneCount;
        
        const percentage = total === 0 ? 0 : Math.round((doneCount / total) * 100);
        
        const progressBar = document.getElementById('progress-bar');
        const progressText = document.getElementById('progress-text');
        
        if (progressBar && progressText) {
            progressBar.style.width = `${percentage}%`;
            progressText.innerText = `${percentage}% Completed`;
        }
    }

    // --- FOCUS TIMER LOGIC ---
    let timerInterval;
    let timeLeft = 25 * 60; // 25 minutes
    let isTimerRunning = false;

    function updateTimerDisplay() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        const displayString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        const displayElement = document.getElementById('timer-display');
        if (displayElement) {
            displayElement.innerText = displayString;
        }
    }

    function startTimer() {
        if (isTimerRunning) return;
        isTimerRunning = true;
        timerInterval = setInterval(() => {
            if (timeLeft > 0) {
                timeLeft--;
                updateTimerDisplay();
            } else {
                clearInterval(timerInterval);
                isTimerRunning = false;
                alert("Time's up! Set complete or time to move columns!");
            }
        }, 1000);
    }

    function pauseTimer() {
        clearInterval(timerInterval);
        isTimerRunning = false;
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isTimerRunning = false;
        timeLeft = 25 * 60;
        updateTimerDisplay();
    }

    // Attach Timer Button Event Listeners
    document.getElementById('start-timer-btn')?.addEventListener('click', startTimer);
    document.getElementById('pause-timer-btn')?.addEventListener('click', pauseTimer);
    document.getElementById('reset-timer-btn')?.addEventListener('click', resetTimer);

    // Initial renders on load
    renderBoard();
    updateTimerDisplay();
});

// Out-of-scope utility function
function calculateDailyProteinTarget(bodyWeight) {
    return bodyWeight * 2.2;
}