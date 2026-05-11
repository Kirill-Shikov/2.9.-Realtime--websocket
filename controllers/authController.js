const User = require('../models/User');
const passport = require('passport');

class AuthController {
  // страница входа
 getLoginPage(req, res) {
  const error = req.query.error || null;
  const message = req.query.message || null;
  
  res.render('login', { 
    title: 'Вход в систему',
    error: error,
    message: message
  });
}

  //  страница профиля
  getProfile(req, res) {
    if (!req.isAuthenticated()) {
      return res.redirect('/api/user/login');
    }
    res.render('profile', { 
      title: 'Мой профиль',
      user: req.user
    });
  }

  //  обработка входа
  login(req, res, next) {
    passport.authenticate('local', (err, user, info) => {
      if (err) {
        return next(err);
      }
      if (!user) {
        return res.redirect('/api/user/login?error=' + encodeURIComponent(info?.message || 'Ошибка входа'));
      }
      req.logIn(user, (err) => {
        if (err) {
          return next(err);
        }
        return res.redirect('/api/user/me');
      });
    })(req, res, next);
  }

  //  регистрация 
  async signup(req, res) {
    try {
      const { email, password, name } = req.body;
      
      // Проверка существующего пользователя
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.redirect('/api/user/login?error=' + encodeURIComponent('Пользователь с таким email уже существует'));
      }
      
      // Создание нового пользователя
      const user = new User({ email, password, name });
      await user.save();
      
      // ПЕРЕНАПРАВЛЯЕМ НА СТРАНИЦУ ВХОДА 
      res.redirect('/api/user/login?message=' + encodeURIComponent('Регистрация успешна! Пожалуйста, войдите.'));
      
    } catch (error) {
      console.error('Signup error:', error);
      res.redirect('/api/user/login?error=' + encodeURIComponent(error.message));
    }
  }

  // Выход из системы
  logout(req, res) {
    req.logout(() => {
      res.redirect('/api/user/login');
    });
  }
}

module.exports = new AuthController();