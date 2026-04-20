const express = require('express');
const router = express.Router();
const todoController = require('../controller/todo.controller');
const authController = require('../controller/auth.controller');

router.use(authController.verifyToken);

router.get('/', todoController.getTodos);
router.post('/', todoController.createTodo);
router.put('/:id', todoController.updateTodo);
router.delete('/:id', todoController.deleteTodo);

module.exports = router;
