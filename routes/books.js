const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const upload = require('../middleware/upload');

// Middleware для проверки аутентификации
function isAuthenticated(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: 'Не авторизован' });
}

// Все маршруты с книгами
router.get('/books', isAuthenticated, (req, res) => bookController.getAllBooks(req, res));
router.get('/books/:id', isAuthenticated, (req, res) => bookController.getBookById(req, res));
router.get('/books/:id/download', isAuthenticated, (req, res) => bookController.downloadBook(req, res));

// POST запрос с загрузкой файла
router.post('/books', isAuthenticated, upload, (req, res) => bookController.createBook(req, res));

// PUT запрос с возможностью обновления файла
router.put('/books/:id', isAuthenticated, upload, (req, res) => bookController.updateBook(req, res));

// DELETE запрос
router.delete('/books/:id', isAuthenticated, (req, res) => bookController.deleteBook(req, res));

module.exports = router;