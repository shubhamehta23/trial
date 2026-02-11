const fs = require('fs');
const path = require('path');

const TASKS_FILE = path.join(__dirname, 'tasks.json');

// Load tasks from JSON file
function loadTasks() {
  try {
    if (fs.existsSync(TASKS_FILE)) {
      const data = fs.readFileSync(TASKS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading tasks:', error.message);
  }
  return [];
}

// Save tasks to JSON file
function saveTasks(tasks) {
  try {
    fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2));
  } catch (error) {
    console.error('Error saving tasks:', error.message);
  }
}

// Generate unique task ID
function generateId() {
  const tasks = loadTasks();
  if (!tasks || tasks.length === 0) return 1;
  const maxId = tasks.reduce((max, t) => {
    const idNum = Number(t.id) || 0;
    return idNum > max ? idNum : max;
  }, 0);
  return maxId + 1;
}

// Add a new task
function addTask(description) {
  if (!description) {
    console.error('Error: Task description is required.');
    return;
  }
  const tasks = loadTasks();
  const now = new Date().toISOString();
  const newTask = {
    id: generateId(),
    description: description,
    status: 'todo',
    createdAt: now,
    updatedAt: now
  };
  tasks.push(newTask);
  saveTasks(tasks);
  console.log(`Task added successfully (ID: ${newTask.id})`);
}

// Update a task description
function updateTask(taskId, newDescription) {
  if (!taskId || !newDescription) {
    console.error('Error: Task ID and new description are required.');
    return;
  }
  const tasks = loadTasks();
  const idNum = Number(taskId);
  const task = tasks.find(t => Number(t.id) === idNum);
  if (!task) {
    console.error(`Error: Task with ID ${taskId} not found.`);
    return;
  }
  task.description = newDescription;
  task.updatedAt = new Date().toISOString();
  saveTasks(tasks);
  console.log(`Task ${taskId} updated successfully.`);
}

// Delete a task
function deleteTask(taskId) {
  if (!taskId) {
    console.error('Error: Task ID is required.');
    return;
  }
  const tasks = loadTasks();
  const idNum = Number(taskId);
  const index = tasks.findIndex(t => Number(t.id) === idNum);
  if (index === -1) {
    console.error(`Error: Task with ID ${taskId} not found.`);
    return;
  }
  const deletedTask = tasks.splice(index, 1)[0];
  saveTasks(tasks);
  console.log(`Task deleted successfully (ID: ${taskId})`);
}

// Mark task as in progress
function markInProgress(taskId) {
  if (!taskId) {
    console.error('Error: Task ID is required.');
    return;
  }
  const tasks = loadTasks();
  const idNum = Number(taskId);
  const task = tasks.find(t => Number(t.id) === idNum);
  if (!task) {
    console.error(`Error: Task with ID ${taskId} not found.`);
    return;
  }
  task.status = 'in-progress';
  task.updatedAt = new Date().toISOString();
  saveTasks(tasks);
  console.log(`Task ${taskId} marked as in progress.`);
}

// Mark task as done
function markDone(taskId) {
  if (!taskId) {
    console.error('Error: Task ID is required.');
    return;
  }
  const tasks = loadTasks();
  const idNum = Number(taskId);
  const task = tasks.find(t => Number(t.id) === idNum);
  if (!task) {
    console.error(`Error: Task with ID ${taskId} not found.`);
    return;
  }
  task.status = 'done';
  task.updatedAt = new Date().toISOString();
  saveTasks(tasks);
  console.log(`Task ${taskId} marked as done.`);
}

// List all tasks
function listAllTasks() {
  const tasks = loadTasks();
  if (tasks.length === 0) {
    console.log('No tasks found.');
    return;
  }
  console.log('\n========== All Tasks ==========');
  tasks.forEach(task => {
    console.log(`[${task.id}] ${task.description} - Status: ${task.status}`);
  });
  console.log('===============================\n');
}

// List tasks by status
function listTasksByStatus(status) {
  const tasks = loadTasks();
  let filteredTasks;
  
  // Normalize status input
  if (status === 'todo') {
    filteredTasks = tasks.filter(t => t.status === 'todo');
  } else if (status === 'done') {
    filteredTasks = tasks.filter(t => t.status === 'done');
  } else if (status === 'in-progress') {
    filteredTasks = tasks.filter(t => t.status === 'in-progress');
  } else {
    console.log(`Invalid status. Use: todo, in-progress, or done`);
    return;
  }

  if (filteredTasks.length === 0) {
    console.log(`No tasks found with status: ${status}`);
    return;
  }
  
  const statusLabel = status.charAt(0).toUpperCase() + status.slice(1);
  console.log(`\n========== ${statusLabel} Tasks ==========`);
  filteredTasks.forEach(task => {
    console.log(`[${task.id}] ${task.description} - Status: ${task.status}`);
  });
  console.log('===============================\n');
}

// Parse command line arguments
function parseArguments() {
  const args = process.argv.slice(2);
  const command = args[0];

  switch (command) {
    case 'add':
      addTask(args.slice(1).join(' '));
      break;
    case 'update':
      updateTask(args[1], args.slice(2).join(' '));
      break;
    case 'delete':
      deleteTask(args[1]);
      break;
    case 'mark-in-progress':
      markInProgress(args[1]);
      break;
    case 'mark-done':
      markDone(args[1]);
      break;
    case 'list':
      if (args[1] === 'all' || !args[1]) {
        listAllTasks();
      } else if (args[1] === 'done') {
        listTasksByStatus('done');
      } else if (args[1] === 'todo') {
        listTasksByStatus('todo');
      } else if (args[1] === 'in-progress') {
        listTasksByStatus('in-progress');
      } else {
        listAllTasks();
      }
      break;
    default:
      console.log(`
Task Tracker CLI - Usage Guide:

Commands:
  add <description>                Add a new task
  update <id> <new-description>    Update a task description
  delete <id>                      Delete a task
  mark-in-progress <id>            Mark task as in progress
  mark-done <id>                   Mark task as done
  list [all|todo|done|in-progress] List tasks by status

Examples:
  node task-tracker.js add "Buy groceries"
  node task-tracker.js update abc123 "Buy milk and eggs"
  node task-tracker.js delete abc123
  node task-tracker.js mark-in-progress abc123
  node task-tracker.js mark-done abc123
  node task-tracker.js list all
  node task-tracker.js list done
  node task-tracker.js list todo
  node task-tracker.js list in-progress
      `);
      break;
  }
}

// Run the CLI
parseArguments();
