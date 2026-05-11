const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// страница с формой входа/регистрации
router.get('/login', authController.getLoginPage);

// страница профиля
router.get('/me', authController.getProfile);

// обработка входа
router.post('/login', authController.login);

// регистрация
router.post('/signup', authController.signup);

//  выход
router.get('/logout', authController.logout);

module.exports = router;