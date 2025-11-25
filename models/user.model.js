const mysql = require('mysql2/promise');
const dbConfig = require('../config/db.config');
const { hashPassword, comparePassword } = require('../utils/bcrypt.util');

const pool = mysql.createPool(dbConfig);

class User {
  static async findByUsername(username) {
    try {
      const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
      return rows[0];
    } catch (error) {
      console.error('查询用户失败:', error);
      throw error;
    }
  }

  static async findByPhone(phone) {
    try {
      const [rows] = await pool.query('SELECT * FROM users WHERE phone = ?', [phone]);
      return rows[0];
    } catch (error) {
      console.error('查询用户失败:', error);
      throw error;
    }
  }

  static async findByUsernameOrPhone(loginId) {
    try {
      const [rows] = await pool.query('SELECT * FROM users WHERE username = ? OR phone = ?', [loginId, loginId]);
      return rows[0];
    } catch (error) {
      console.error('查询用户失败:', error);
      throw error;
    }
  }

  static async create(username, password, phone) {
    try {
      // 检查用户名是否已存在
      const existingUser = await this.findByUsername(username);
      if (existingUser) {
        throw new Error('用户名已存在');
      }
      
      // 检查手机号是否已存在
      const existingPhone = await this.findByPhone(phone);
      if (existingPhone) {
        throw new Error('手机号已被注册');
      }
      
      // 加密密码
      const hashedPassword = await hashPassword(password);
      
      // 默认头像
      const defaultAvatar = '/avatars/default.png';
      
      // 插入用户记录
      const [result] = await pool.query(
        'INSERT INTO users (username, password, phone, avatar) VALUES (?, ?, ?, ?)',
        [username, hashedPassword, phone, defaultAvatar]
      );
      
      return {
        id: result.insertId,
        username,
        phone,
        avatar: defaultAvatar
      };
    } catch (error) {
      console.error('创建用户失败:', error);
      throw error;
    }
  }

  static async validateUser(loginId, password) {
    try {
      // 可以用用户名或手机号登录
      const user = await this.findByUsernameOrPhone(loginId);
      if (!user) return null;
      
      const isValid = await comparePassword(password, user.password);
      return isValid ? user : null;
    } catch (error) {
      console.error('验证用户失败:', error);
      throw error;
    }
  }

  static async findById(id) {
    try {
      const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
      return rows[0];
    } catch (error) {
      console.error('通过ID查询用户失败:', error);
      throw error;
    }
  }

  static async updateUsername(userId, newUsername) {
    try {
      // 检查新用户名是否已存在
      const existingUser = await this.findByUsername(newUsername);
      if (existingUser && existingUser.id !== userId) {
        throw new Error('用户名已存在');
      }
      
      const [result] = await pool.query(
        'UPDATE users SET username = ? WHERE id = ?',
        [newUsername, userId]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('更新用户名失败:', error);
      throw error;
    }
  }

  static async updatePhone(userId, newPhone) {
    try {
      // 检查新手机号是否已存在
      const existingPhone = await this.findByPhone(newPhone);
      if (existingPhone && existingPhone.id !== userId) {
        throw new Error('手机号已被注册');
      }
      
      const [result] = await pool.query(
        'UPDATE users SET phone = ? WHERE id = ?',
        [newPhone, userId]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('更新手机号失败:', error);
      throw error;
    }
  }

  static async updatePassword(userId, newPassword) {
    try {
      const hashedPassword = await hashPassword(newPassword);
      
      const [result] = await pool.query(
        'UPDATE users SET password = ? WHERE id = ?',
        [hashedPassword, userId]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('更新密码失败:', error);
      throw error;
    }
  }

  static async checkPassword(userId, password) {
    try {
      const [rows] = await pool.query('SELECT password FROM users WHERE id = ?', [userId]);
      if (rows.length === 0) return false;
      
      return await comparePassword(password, rows[0].password);
    } catch (error) {
      console.error('检查密码失败:', error);
      throw error;
    }
  }
}

module.exports = User;