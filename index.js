const express = require('express');
const bookRouter = require('./routes/books');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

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
app.use(express.static('public')); // для статических файлов (CSS, JS)
app.use('/uploads', express.static('uploads')); // для доступа к загруженным файлам

// Глобальное хранилище книг
global.books = [];

// Подключение роутера для API
app.use('/api', bookRouter);


// Главная страница - список всех книг
app.get('/', (req, res) => {
  const books = global.books || [];
  res.render('index', { 
    title: 'Библиотека - список книг',
    books: books 
  });
});

// Страница просмотра книги
app.get('/books/:id', (req, res) => {
  const { id } = req.params;
  const book = global.books?.find(book => book.id === id);
  
  if (!book) {
    return res.status(404).render('error', { 
      title: 'Ошибка 404',
      message: 'Книга не найдена' 
    });
  }
  
  res.render('view', { 
    title: book.title,
    book: book 
  });
});

// Страница создания книги
app.get('/create', (req, res) => {
  res.render('create', { 
    title: 'Создание новой книги' 
  });
});

// Страница редактирования книги
app.get('/update/:id', (req, res) => {
  const { id } = req.params;
  const book = global.books?.find(book => book.id === id);
  
  if (!book) {
    return res.status(404).render('error', { 
      title: 'Ошибка 404',
      message: 'Книга не найдена' 
    });
  }
  
  res.render('update', { 
    title: `Редактирование: ${book.title}`,
    book: book 
  });
});

// Обработка ошибок
app.use((req, res) => {
  res.status(404).render('error', { 
    title: 'Ошибка 404',
    message: 'Страница не найдена' 
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`http://localhost:${PORT}`);
});