const User = require('../models/user.model');

// 获取当前用户信息
const getCurrentUser = async (req, res) => {
  try {
    // req.user 由身份验证中间件设置
    const { id, username, phone, avatar } = req.user;
    
    res.json({
      id,
      username,
      phone,
      avatar
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

// 更新用户信息
const updateUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const { username, password, newPassword, phone } = req.body;
    
    // 如果要更改密码，先验证当前密码
    if (newPassword) {
      const isPasswordValid = await User.checkPassword(userId, password);
      if (!isPasswordValid) {
        return res.status(401).json({ message: '当前密码不正确' });
      }
      
      await User.updatePassword(userId, newPassword);
    }
    
    // 更新用户名
    if (username && username !== req.user.username) {
      try {
        await User.updateUsername(userId, username);
      } catch (error) {
        if (error.message === '用户名已存在') {
          return res.status(400).json({ message: '用户名已存在' });
        }
        throw error;
      }
    }
    
    // 更新手机号
    if (phone && phone !== req.user.phone) {
      try {
        await User.updatePhone(userId, phone);
      } catch (error) {
        if (error.message === '手机号已被注册') {
          return res.status(400).json({ message: '手机号已被注册' });
        }
        throw error;
      }
    }
    
    // 获取更新后的用户信息
    const updatedUser = await User.findById(userId);
    
    res.json({
      message: '用户信息更新成功',
      user: {
        id: updatedUser.id,
        username: updatedUser.username,
        phone: updatedUser.phone,
        avatar: updatedUser.avatar
      }
    });
  } catch (error) {
    console.error('更新用户信息失败:', error);
    res.status(500).json({ message: '服务器错误' });
  }
};

module.exports = {
  getCurrentUser,
  updateUser
};