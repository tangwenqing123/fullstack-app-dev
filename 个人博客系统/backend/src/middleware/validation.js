// 请求参数验证中间件
const validate = (schema) => {
  return (req, res, next) => {
    const errors = [];

    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];

      if (rules.required && (value === undefined || value === null || value === '')) {
        errors.push(`${field}不能为空`);
        continue;
      }

      if (rules.minLength && value && value.length < rules.minLength) {
        errors.push(`${field}长度不能少于${rules.minLength}个字符`);
      }

      if (rules.maxLength && value && value.length > rules.maxLength) {
        errors.push(`${field}长度不能超过${rules.maxLength}个字符`);
      }

      if (rules.pattern && value && !rules.pattern.test(value)) {
        errors.push(rules.message || `${field}格式不正确`);
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors.join(', ')
      });
    }

    next();
  };
};

// 常用验证规则
const validators = {
  username: {
    required: true,
    minLength: 3,
    maxLength: 20,
    pattern: /^[a-zA-Z0-9_]+$/,
    message: '用户名只能包含字母、数字和下划线'
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: '邮箱格式不正确'
  },
  password: {
    required: true,
    minLength: 6,
    message: '密码长度至少6位'
  },
  title: {
    required: true,
    maxLength: 200,
    message: '标题长度不能超过200个字符'
  },
  content: {
    required: true,
    message: '内容不能为空'
  }
};

module.exports = { validate, validators };
