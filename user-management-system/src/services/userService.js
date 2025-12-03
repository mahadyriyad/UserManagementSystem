const User = require('../models/userModel');
const { generateToken, generateVerificationToken } = require('../utils/helpers');
const emailService = require('./emailService');
const fileUploadService = require('./fileUploadService');

class UserService {
  async createUser(userData) {
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new Error('User already exists');
    }

    const verificationToken = generateVerificationToken();
    const user = new User({
      ...userData,
      verificationToken,
      verificationTokenExpires: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
    });

    await user.save();
    
    // Send verification email
    await emailService.sendVerificationEmail(user.email, verificationToken);
    
    return user;
  }

  async updateUser(userId, updateData) {
    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
      throw new Error('User not found');
    }
    
    return user;
  }

  async deleteUser(userId) {
    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async getAllUsers() {
    return await User.find().select('-password');
  }

  async getUserById(userId) {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async loginUser({ email, password }) {
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      throw new Error('Invalid credentials');
    }
    
    if (user.isBlocked) {
      throw new Error('Account is blocked');
    }
    
    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      throw new Error('Invalid credentials');
    }
    
    // Update last login
    user.lastLogin = Date.now();
    await user.save();
    
    const token = generateToken(user._id);
    
    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    };
  }

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await User.findById(userId).select('+password');
    
    if (!user) {
      throw new Error('User not found');
    }
    
    const isPasswordMatch = await user.comparePassword(currentPassword);
    if (!isPasswordMatch) {
      throw new Error('Current password is incorrect');
    }
    
    user.password = newPassword;
    await user.save();
    
    return user;
  }

  async updateProfile(userId, profileData) {
    return await this.updateUser(userId, profileData);
  }

  async makeAdmin(userId) {
    const user = await User.findByIdAndUpdate(
      userId,
      { role: 'admin' },
      { new: true }
    );
    
    if (!user) {
      throw new Error('User not found');
    }
    
    return user;
  }

  async removeAdmin(userId) {
    const user = await User.findByIdAndUpdate(
      userId,
      { role: 'user' },
      { new: true }
    );
    
    if (!user) {
      throw new Error('User not found');
    }
    
    return user;
  }

  async searchUsers({ query, page = 1, limit = 10 }) {
    const searchRegex = new RegExp(query, 'i');
    
    const users = await User.find({
      $or: [
        { name: searchRegex },
        { email: searchRegex }
      ]
    })
    .select('-password')
    .skip((page - 1) * limit)
    .limit(limit);
    
    const total = await User.countDocuments({
      $or: [
        { name: searchRegex },
        { email: searchRegex }
      ]
    });
    
    return {
      users,
      total,
      page,
      pages: Math.ceil(total / limit)
    };
  }

  async filterUsers({ role, isBlocked, isEmailVerified, page = 1, limit = 10 }) {
    const filter = {};
    
    if (role) filter.role = role;
    if (isBlocked !== undefined) filter.isBlocked = isBlocked === 'true';
    if (isEmailVerified !== undefined) filter.isEmailVerified = isEmailVerified === 'true';
    
    const users = await User.find(filter)
      .select('-password')
      .skip((page - 1) * limit)
      .limit(limit);
    
    const total = await User.countDocuments(filter);
    
    return {
      users,
      total,
      page,
      pages: Math.ceil(total / limit)
    };
  }

  async blockUser(userId) {
    const user = await User.findByIdAndUpdate(
      userId,
      { isBlocked: true },
      { new: true }
    );
    
    if (!user) {
      throw new Error('User not found');
    }
    
    return user;
  }

  async unblockUser(userId) {
    const user = await User.findByIdAndUpdate(
      userId,
      { isBlocked: false },
      { new: true }
    );
    
    if (!user) {
      throw new Error('User not found');
    }
    
    return user;
  }

  async verifyEmail(token) {
    const user = await User.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: Date.now() }
    });
    
    if (!user) {
      throw new Error('Invalid or expired verification token');
    }
    
    user.isEmailVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    await user.save();
    
    return user;
  }

  async resendVerification(email) {
    const user = await User.findOne({ email });
    
    if (!user) {
      throw new Error('User not found');
    }
    
    if (user.isEmailVerified) {
      throw new Error('Email already verified');
    }
    
    const verificationToken = generateVerificationToken();
    user.verificationToken = verificationToken;
    user.verificationTokenExpires = Date.now() + 24 * 60 * 60 * 1000;
    await user.save();
    
    await emailService.sendVerificationEmail(user.email, verificationToken);
    
    return user;
  }

  async uploadProfilePicture(userId, file) {
    if (!file) {
      throw new Error('No file uploaded');
    }
    
    const uploadResult = await fileUploadService.uploadImage(file);
    
    const user = await User.findByIdAndUpdate(
      userId,
      { profilePicture: uploadResult.secure_url },
      { new: true }
    ).select('-password');
    
    if (!user) {
      throw new Error('User not found');
    }
    
    return user.profilePicture;
  }

  async deleteAccount(userId) {
    return await this.deleteUser(userId);
  }
}

module.exports = new UserService();