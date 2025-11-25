const crypto = require('crypto');
const captchaStore = new Map();

// 生成随机验证码文本 (4位数字+字母)
const generateRandomCode = (length = 4) => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    result += chars[randomIndex];
  }
  return result;
};

// 只返回验证码文本和ID，由前端负责渲染
const generateCaptcha = (req, res) => {
  // 生成4位验证码文本
  const captchaText = generateRandomCode(4);
  
  // 生成唯一ID
  const captchaId = Date.now() + crypto.randomBytes(6).toString('hex');
  
  // 存储验证码 (转为小写存储，这样校验时不区分大小写)
  captchaStore.set(captchaId, captchaText.toLowerCase());
  
  // 5分钟后删除验证码
  setTimeout(() => captchaStore.delete(captchaId), 5 * 60 * 1000);

  // 只返回验证码文本和ID
  res.json({
    captchaId,
    captchaText
  });
};

// 验证验证码
const verifyCaptcha = (captchaId, captcha) => {
  if (!captchaId || !captcha) return false;
  
  // 验证时不区分大小写
  return captchaStore.has(captchaId) && 
         captchaStore.get(captchaId) === captcha.toLowerCase();
};

// 用于清理验证码的辅助函数
const deleteCaptcha = (captchaId) => {
  if (captchaStore.has(captchaId)) {
    captchaStore.delete(captchaId);
    return true;
  }
  return false;
};

module.exports = {
  generateCaptcha,
  verifyCaptcha,
  deleteCaptcha
};