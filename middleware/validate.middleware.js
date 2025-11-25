// 验证用户名、密码和手机号格式
const validateUserCredentials = (req, res, next) => {
    const { username, password, captcha, captchaId, phone } = req.body;
    
    // 对于登录，允许提供用户名或手机号作为账号
    if (req.path === '/login') {
      // 登录时至少需要username或phone其中一个
      if (!username && !phone) {
        return res.status(400).json({ message: '账号不能为空，请提供用户名或手机号' });
      }

      if (!password || !captcha || !captchaId) {
        return res.status(400).json({ message: '密码和验证码不能为空' });
      }
      
      // 如果提供了用户名，验证格式
      if (username) {
        const usernameRegex = /^[a-zA-Z][a-zA-Z0-9_]{5,7}$/;
        if (!usernameRegex.test(username)) {
          return res.status(400).json({ 
            message: '用户名必须以字母开头，只能包含字母、数字和下划线，长度6-8位' 
          });
        }
      }
      
      // 如果提供了手机号，验证格式
      if (phone) {
        const phoneRegex = /^1[3-9]\d{9}$/;
        if (!phoneRegex.test(phone)) {
          return res.status(400).json({ message: '请输入正确的手机号码' });
        }
      }
    } 
    // 对于注册，仍需要所有字段
    else {
      // 验证基本字段
      if (!username || !password || !captcha || !captchaId) {
        return res.status(400).json({ message: '用户名、密码、验证码不能为空' });
      }
      
      // 注册时验证手机号
      if (req.path === '/register' && !phone) {
        return res.status(400).json({ message: '手机号不能为空' });
      }
      
      // 验证用户名格式
      const usernameRegex = /^[a-zA-Z][a-zA-Z0-9_]{5,7}$/;
      if (!usernameRegex.test(username)) {
        return res.status(400).json({ 
          message: '用户名必须以字母开头，只能包含字母、数字和下划线，长度6-8位' 
        });
      }
      
      // 验证手机号格式
      if (phone) {
        const phoneRegex = /^1[3-9]\d{9}$/;
        if (!phoneRegex.test(phone)) {
          return res.status(400).json({ message: '请输入正确的手机号码' });
        }
      }
    }
    
    // 验证密码格式(所有请求通用)
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,20}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ 
        message: '密码必须包含字母和数字，长度6-20位，不能包含空格' 
      });
    }
    
    next();
};
  
// 验证用户修改信息请求
const validateUserUpdate = async (req, res, next) => {
  const { username, password, newPassword, phone } = req.body;
  
  // 至少要有一个要修改的字段
  if (!username && !newPassword && !phone) {
    return res.status(400).json({ message: '请提供至少一个要修改的字段' });
  }

  // 验证用户名格式(如果要修改)
  if (username) {
    const usernameRegex = /^[a-zA-Z][a-zA-Z0-9_]{5,7}$/;
    if (!usernameRegex.test(username)) {
      return res.status(400).json({ 
        message: '用户名必须以字母开头，只能包含字母、数字和下划线，长度6-8位' 
      });
    }
  }
  
  // 验证手机号格式(如果要修改)
  if (phone) {
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ message: '请输入正确的手机号码' });
    }
  }
  
  // 验证新密码格式(如果要修改)
  if (newPassword) {
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,20}$/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({ 
        message: '新密码必须包含字母和数字，长度6-20位，不能包含空格' 
      });
    }
    
    // 修改密码时必须提供当前密码
    if (!password) {
      return res.status(400).json({ message: '修改密码时必须提供当前密码' });
    }
  }
  
  next();
};

module.exports = {
  validateUserCredentials,
  validateUserUpdate
};