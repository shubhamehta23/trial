const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const TASKS_FILE = path.join(__dirname, 'tasks.json');

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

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

// ==================== API Routes ====================

// 1. GET /api/tasks - Get all tasks or filter by status
app.get('/api/tasks', (req, res) => {
  const tasks = loadTasks();
  const status = req.query.status;

  if (status) {
    const validStatuses = ['todo', 'in-progress', 'done'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: todo, in-progress, done'
      });
    }
    const filteredTasks = tasks.filter(t => t.status === status);
    return res.json({
      success: true,
      count: filteredTasks.length,
      data: filteredTasks
    });
  }

  res.json({
    success: true,
    count: tasks.length,
    data: tasks
  });
});

// 2. GET /api/tasks/:id - Get a specific task
app.get('/api/tasks/:id', (req, res) => {
  const tasks = loadTasks();
  const idNum = Number(req.params.id);
  const task = tasks.find(t => Number(t.id) === idNum);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${req.params.id} not found.`
    });
  }

  res.json({
    success: true,
    data: task
  });
});

// 3. POST /api/tasks - Add a new task
app.post('/api/tasks', (req, res) => {
  const { description } = req.body;

  if (!description || description.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Task description is required.'
    });
  }

  const tasks = loadTasks();
  const now = new Date().toISOString();
  const newTask = {
    id: generateId(),
    description: description.trim(),
    status: 'todo',
    createdAt: now,
    updatedAt: now
  };

  tasks.push(newTask);
  saveTasks(tasks);

  res.status(201).json({
    success: true,
    message: 'Task added successfully.',
    data: newTask
  });
});

// 4. PUT /api/tasks/:id - Update a task description
app.put('/api/tasks/:id', (req, res) => {
  const { description } = req.body;

  if (!description || description.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Task description is required.'
    });
  }

  const tasks = loadTasks();
  const idNum = Number(req.params.id);
  const task = tasks.find(t => Number(t.id) === idNum);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${req.params.id} not found.`
    });
  }

  task.description = description.trim();
  task.updatedAt = new Date().toISOString();
  saveTasks(tasks);

  res.json({
    success: true,
    message: 'Task updated successfully.',
    data: task
  });
});

// 5. PATCH /api/tasks/:id/status - Update task status
app.patch('/api/tasks/:id/status', (req, res) => {
  const { status } = req.body;
  const validStatuses = ['todo', 'in-progress', 'done'];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
    });
  }

  const tasks = loadTasks();
  const idNum = Number(req.params.id);
  const task = tasks.find(t => Number(t.id) === idNum);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${req.params.id} not found.`
    });
  }

  task.status = status;
  task.updatedAt = new Date().toISOString();
  saveTasks(tasks);

  res.json({
    success: true,
    message: 'Task status updated successfully.',
    data: task
  });
});

// 6. DELETE /api/tasks/:id - Delete a task
app.delete('/api/tasks/:id', (req, res) => {
  const tasks = loadTasks();
  const idNum = Number(req.params.id);
  const index = tasks.findIndex(t => Number(t.id) === idNum);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: `Task with ID ${req.params.id} not found.`
    });
  }

  const deletedTask = tasks.splice(index, 1)[0];
  saveTasks(tasks);

  res.json({
    success: true,
    message: 'Task deleted successfully.',
    data: deletedTask
  });
});

// 7. GET /api/tasks/status/done - Get all done tasks
app.get('/api/tasks/status/done', (req, res) => {
  const tasks = loadTasks();
  const doneTasks = tasks.filter(t => t.status === 'done');

  res.json({
    success: true,
    count: doneTasks.length,
    data: doneTasks
  });
});

// 8. GET /api/tasks/status/todo - Get all todo tasks
app.get('/api/tasks/status/todo', (req, res) => {
  const tasks = loadTasks();
  const todoTasks = tasks.filter(t => t.status === 'todo');

  res.json({
    success: true,
    count: todoTasks.length,
    data: todoTasks
  });
});

// 9. GET /api/tasks/status/in-progress - Get all in progress tasks
app.get('/api/tasks/status/in-progress', (req, res) => {
  const tasks = loadTasks();
  const inProgressTasks = tasks.filter(t => t.status === 'in-progress');

  res.json({
    success: true,
    count: inProgressTasks.length,
    data: inProgressTasks
  });
});

// 10. GET /api/stats - Get task statistics
app.get('/api/stats', (req, res) => {
  const tasks = loadTasks();
  const stats = {
    total: tasks.length,
    done: tasks.filter(t => t.status === 'done').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    todo: tasks.filter(t => t.status === 'todo').length
  };

  res.json({
    success: true,
    data: stats
  });
});

// 11. GET /api/health - Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Task Tracker API is running',
    timestamp: new Date().toISOString()
  });
});

// 12. DELETE /api/tasks - Delete all tasks
app.delete('/api/tasks', (req, res) => {
  saveTasks([]);
  res.json({
    success: true,
    message: 'All tasks deleted successfully.'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: err.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Task Tracker API Server running at http://localhost:${PORT}`);
  console.log(`\n📚 API Endpoints:`);
  console.log(`   GET    http://localhost:${PORT}/api/tasks`);
  console.log(`   GET    http://localhost:${PORT}/api/tasks/:id`);
  console.log(`   POST   http://localhost:${PORT}/api/tasks`);
  console.log(`   PUT    http://localhost:${PORT}/api/tasks/:id`);
  console.log(`   PATCH  http://localhost:${PORT}/api/tasks/:id/status`);
  console.log(`   DELETE http://localhost:${PORT}/api/tasks/:id`);
  console.log(`   GET    http://localhost:${PORT}/api/stats`);
  console.log(`   GET    http://localhost:${PORT}/api/health\n`);
});
