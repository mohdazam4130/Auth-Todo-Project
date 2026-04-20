const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const todosPath = path.join(__dirname, '..', 'database', 'todos.json');

function readTodos() {
  const data = fs.readFileSync(todosPath, 'utf-8');
  return JSON.parse(data || '[]');
}

function writeTodos(todos) {
  fs.writeFileSync(todosPath, JSON.stringify(todos, null, 2));
}

exports.getTodos = (req, res) => {
  try {
    const todos = readTodos();
    const userTodos = todos.filter((todo) => todo.userId === req.user.id);
    res.json(userTodos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch todos' });
  }
};

exports.createTodo = (req, res) => {
  try {
    const { title, completed = false } = req.body;
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const todos = readTodos();
    const newTodo = {
      id: uuidv4(),
      userId: req.user.id,
      title,
      completed,
      createdAt: new Date().toISOString(),
    };

    todos.push(newTodo);
    writeTodos(todos);
    res.status(201).json(newTodo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to create todo' });
  }
};

exports.updateTodo = (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed } = req.body;

    const todos = readTodos();
    const todoIndex = todos.findIndex((todo) => todo.id === id && todo.userId === req.user.id);
    if (todoIndex === -1) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    if (title !== undefined) todos[todoIndex].title = title;
    if (completed !== undefined) todos[todoIndex].completed = completed;
    todos[todoIndex].updatedAt = new Date().toISOString();

    writeTodos(todos);
    res.json(todos[todoIndex]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to update todo' });
  }
};

exports.deleteTodo = (req, res) => {
  try {
    const { id } = req.params;
    const todos = readTodos();
    const todoIndex = todos.findIndex((todo) => todo.id === id && todo.userId === req.user.id);
    if (todoIndex === -1) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    const removed = todos.splice(todoIndex, 1)[0];
    writeTodos(todos);
    res.json(removed);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to delete todo' });
  }
};
