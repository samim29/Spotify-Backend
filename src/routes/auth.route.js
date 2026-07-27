const express =require('express');
const authController = require('../controller/auth.controller.js');
const router = express.Router();


router.post('/register', authController.userRegisterHandler);
router.post('/login',authController.userLoginHandler);














module.exports = router;