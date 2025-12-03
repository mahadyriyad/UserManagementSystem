const userService = require('../services/userService');
const emailService = require('../services/emailService');
const { generateToken } = require('../utils/helpers');

exports.createUser = async (req, res, next) => {
  try {
    await userService.createUser(req.body);
    res.status(201).json({
      success: true,
      message: 'User created successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.readUser = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: 'User read successfully',
      data: req.user
    });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    await userService.updateUser(req.user._id, req.body);
    res.status(200).json({
      success: true,
      message: 'User updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUser(req.user._id);
    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    res.status(200).json({
      success: true,
      message: 'All users fetched successfully',
      data: users
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    res.status(200).json({
      success: true,
      message: 'User fetched by ID',
      data: user
    });
  } catch (error) {
    next(error);
  }
};

exports.loginUser = async (req, res, next) => {
  try {
    const { user, token } = await userService.loginUser(req.body);
    res.status(200).json({
      success: true,
      message: 'User login successful',
      token,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

exports.logoutUser = async (req, res, next) => {
  try {
    // In a real app, you might want to blacklist the token
    res.status(200).json({
      success: true,
      message: 'User logout successful'
    });
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    await userService.changePassword(req.user._id, req.body);
    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    await userService.updateProfile(req.user._id, req.body);
    res.status(200).json({
      success: true,
      message: 'User profile updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.makeAdmin = async (req, res, next) => {
  try {
    await userService.makeAdmin(req.params.id);
    res.status(200).json({
      success: true,
      message: 'User made admin successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.removeAdmin = async (req, res, next) => {
  try {
    await userService.removeAdmin(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Admin role removed successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.searchUsers = async (req, res, next) => {
  try {
    const users = await userService.searchUsers(req.query);
    res.status(200).json({
      success: true,
      message: 'User search completed successfully',
      data: users
    });
  } catch (error) {
    next(error);
  }
};

exports.filterUsers = async (req, res, next) => {
  try {
    const users = await userService.filterUsers(req.query);
    res.status(200).json({
      success: true,
      message: 'User filter completed successfully',
      data: users
    });
  } catch (error) {
    next(error);
  }
};

exports.blockUser = async (req, res, next) => {
  try {
    await userService.blockUser(req.params.id);
    res.status(200).json({
      success: true,
      message: 'User blocked successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.unblockUser = async (req, res, next) => {
  try {
    await userService.unblockUser(req.params.id);
    res.status(200).json({
      success: true,
      message: 'User unblocked successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.verifyEmail = async (req, res, next) => {
  try {
    await userService.verifyEmail(req.body.token);
    res.status(200).json({
      success: true,
      message: 'Email verified successfully'
    });
  } catch (error) {
    next(error);
  }
};

exports.resendVerification = async (req, res, next) => {
  try {
    await userService.resendVerification(req.body.email);
    res.status(200).json({
      success: true,
      message: 'Verification email resent'
    });
  } catch (error) {
    next(error);
  }
};

exports.uploadProfilePicture = async (req, res, next) => {
  try {
    const profilePicture = await userService.uploadProfilePicture(req.user._id, req.file);
    res.status(200).json({
      success: true,
      message: 'Profile picture uploaded successfully',
      data: { profilePicture }
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteAccount = async (req, res, next) => {
  try {
    await userService.deleteAccount(req.user._id);
    res.status(200).json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};