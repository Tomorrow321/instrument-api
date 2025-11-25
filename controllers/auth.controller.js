const User = require('../models/user.model');
const { generateToken } = require('../utils/jwt.util');
const { verifyCaptcha, deleteCaptcha } = require('./captcha.controller');

const register = async (req, res) => {
  try {
    const { username, password, captcha, captchaId, phone } = req.body;

    // 验证验证码
    if (!verifyCaptcha(captchaId, captcha)) {
      return res.status(400).json({ message: '验证码错误' });
    }

    // 创建用户
    try {
      const newUser = await User.create(username, password, phone);
      
      // 清除已使用的验证码
      deleteCaptcha(captchaId);
      
      res.status(201).json({ 
        message: '注册成功',
        user: {
          id: newUser.id,
          username: newUser.username,
          phone: newUser.phone,
          avatar: newUser.avatar
        }
      });
    } catch (error) {
      if (error.message === '用户名已存在') {
        return res.status(400).json({ message: '用户名已存在' });
      }
      if (error.message === '手机号已被注册') {
        return res.status(400).json({ message: '手机号已被注册' });
      }
      throw error;
    }
  } catch (error) {
    console.error('注册失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

const login = async (req, res) => {
  try {
    const { username, password, captcha, captchaId, phone } = req.body;

    // 验证验证码
    if (!verifyCaptcha(captchaId, captcha)) {
      return res.status(400).json({ message: '验证码错误' });
    }

    // 使用账号（用户名或手机号）进行登录验证
    const loginId = username || phone;
    const user = await User.validateUser(loginId, password);
    
    if (!user) {
      return res.status(401).json({ message: '账号或密码错误' });
    }

    // 清除已使用的验证码
    deleteCaptcha(captchaId);

    // 生成 JWT Token
    const token = generateToken(user.id);
    
    res.json({
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        phone: user.phone,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('登录失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

module.exports = {
  register,
  login
};