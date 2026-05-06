const express = require('express');
const mongoose = require('mongoose');
const crypto = require('crypto');
const bookRouter = require('./routes/books');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Подключение к MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://mongodb:27017/library';

mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => console.error('❌ MongoDB connection error:', err.message));

// Создаем папку для загрузок, если её нет
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Настройка шаблонизатора EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Подключение роутера для API
app.use('/api', bookRouter);

// Главная страница - список всех книг
app.get('/', async (req, res) => {
  try {
    const Book = require('./models/Book');
    const books = await Book.find().lean();
    console.log(`📚 Found ${books.length} books`);
    
    res.render('index', { 
      title: 'Библиотека - список книг',
      books: books || []
    });
  } catch (error) {
    console.error('Error loading books:', error.message);
    res.status(500).render('error', { 
      title: 'Ошибка',
      message: 'Ошибка загрузки книг: ' + error.message
    });
  }
});

// Страница просмотра книги
app.get('/books/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const Book = require('./models/Book');
    const book = await Book.findById(id);
    
    if (!book) {
      return res.status(404).render('error', { 
        title: 'Ошибка 404',
        message: 'Книга не найдена' 
      });
    }
    
    res.render('view', { 
      title: book.title,
      book: book.toJSON ? book.toJSON() : book
    });
  } catch (error) {
    console.error('Error loading book:', error.message);
    res.status(500).render('error', { 
      title: 'Ошибка',
      message: 'Ошибка загрузки книги: ' + error.message
    });
  }
});

// Страница создания книги
app.get('/create', (req, res) => {
  res.render('create', { 
    title: 'Создание новой книги' 
  });
});

// Страница редактирования книги
app.get('/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const Book = require('./models/Book');
    const book = await Book.findById(id);
    
    if (!book) {
      return res.status(404).render('error', { 
        title: 'Ошибка 404',
        message: 'Книга не найдена' 
      });
    }
    
    res.render('update', { 
      title: `Редактирование: ${book.title}`,
      book: book.toJSON ? book.toJSON() : book
    });
  } catch (error) {
    console.error('Error loading book for edit:', error.message);
    res.status(500).render('error', { 
      title: 'Ошибка',
      message: 'Ошибка загрузки книги: ' + error.message
    });
  }
});

// Обработка ошибок 404
app.use((req, res) => {
  res.status(404).render('error', { 
    title: 'Ошибка 404',
    message: 'Страница не найдена' 
  });
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).render('error', { 
    title: 'Ошибка сервера',
    message: 'Внутренняя ошибка сервера: ' + err.message
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`📚 http://localhost:${PORT}`);
  console.log(`🔗 API: http://localhost:${PORT}/api/books`);
});