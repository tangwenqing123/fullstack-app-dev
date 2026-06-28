const User = require('../models/User');
const { generateToken } = require('../utils/generateToken');

// 获取个人资料
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// 更新个人资料
const updateProfile = async (req, res, next) => {
  try {
    const { avatar, bio } = req.body;

    await User.update(req.user.id, { avatar, bio });

    const user = await User.findById(req.user.id);

    res.json({
      success: true,
      data: user,
      message: '个人资料更新成功'
    });
  } catch (error) {
    next(error);
  }
};

// 修改密码
const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    // 获取当前用户
    const user = await User.findById(req.user.id);

    // 验证旧密码
    const isMatch = await User.verifyPassword(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: '原密码错误'
      });
    }

    // 更新密码
    await User.updatePassword(req.user.id, newPassword);

    res.json({
      success: true,
      message: '密码修改成功'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, changePassword };
