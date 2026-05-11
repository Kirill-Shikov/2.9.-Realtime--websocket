const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('passport');
const crypto = require('crypto');
const bookRouter = require('./routes/books');
const authRouter = require('./routes/auth');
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

// ============ НАСТРОЙКА СЕССИЙ И PASSPORT ============
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-this',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// Настройка Passport
const LocalStrategy = require('passport-local').Strategy;
const User = require('./models/User');

passport.use(new LocalStrategy(
  { usernameField: 'email' },
  async (email, password, done) => {
    try {
      const user = await User.findOne({ email });
      if (!user) {
        return done(null, false, { message: 'Неверный email или пароль' });
      }
      
      const isValid = await user.comparePassword(password);
      if (!isValid) {
        return done(null, false, { message: 'Неверный email или пароль' });
      }
      
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error);
  }
});

// Middleware для проверки аутентификации
function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.redirect('/api/user/login');
}

// ============ РОУТЫ ============
// Роуты аутентификации
app.use('/api/user', authRouter);

// API роуты (защищенные)
app.use('/api', bookRouter);

// Веб-роуты (защищенные)
app.get('/', isAuthenticated, async (req, res) => {
  try {
    const Book = require('./models/Book');
    const books = await Book.find().lean();
    console.log(`📚 Found ${books.length} books`);
    
    res.render('index', { 
      title: 'Библиотека - список книг',
      books: books || [],
      user: req.user
    });
  } catch (error) {
    console.error('Error loading books:', error.message);
    res.status(500).render('error', { 
      title: 'Ошибка',
      message: 'Ошибка загрузки книг: ' + error.message
    });
  }
});

app.get('/books/:id', isAuthenticated, async (req, res) => {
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
      book: book.toJSON ? book.toJSON() : book,
      user: req.user
    });
  } catch (error) {
    console.error('Error loading book:', error.message);
    res.status(500).render('error', { 
      title: 'Ошибка',
      message: 'Ошибка загрузки книги: ' + error.message
    });
  }
});

app.get('/create', isAuthenticated, (req, res) => {
  res.render('create', { 
    title: 'Создание новой книги',
    user: req.user
  });
});

app.get('/update/:id', isAuthenticated, async (req, res) => {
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
      book: book.toJSON ? book.toJSON() : book,
      user: req.user
    });
  } catch (error) {
    console.error('Error loading book for edit:', error.message);
    res.status(500).render('error', { 
      title: 'Ошибка',
      message: 'Ошибка загрузки книги: ' + error.message
    });
  }
});

// ============ НОВЫЙ РОУТ ДЛЯ ПРОФИЛЯ ============
app.get('/profile', isAuthenticated, (req, res) => {
  res.render('profile', { 
    title: 'Мой профиль',
    user: req.user 
  });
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
  console.log(`🔐 Login: http://localhost:${PORT}/api/user/login`);
});