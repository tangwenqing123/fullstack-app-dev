const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(400).json({ 
      success: false, 
      message: '用户名或邮箱已存在' 
    });
  }
  
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ 
      success: false, 
      message: '关联数据不存在' 
    });
  }

  res.status(500).json({ 
    success: false, 
    message: '服务器内部错误' 
  });
};

module.exports = errorHandler;