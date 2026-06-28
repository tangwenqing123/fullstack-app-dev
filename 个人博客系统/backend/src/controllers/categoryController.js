const Category = require('../models/Category');

// 获取所有分类
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.findAll();
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories };
