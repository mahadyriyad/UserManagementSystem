const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { auth, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const validate = require('../middleware/validation');

// Public routes
router.post('/create-user', validate('createUser'), userController.createUser);
router.post('/login', validate('login'), userController.loginUser);
router.post('/verify-email', userController.verifyEmail);
router.post('/resend-verification', userController.resendVerification);

// Protected routes
router.use(auth);

router.get('/read-user', userController.readUser);
router.put('/update-user', userController.updateUser);
router.delete('/delete-user', userController.deleteUser);
router.get('/all-users', authorize('admin'), userController.getAllUsers);
router.get('/user/:id', userController.getUserById);
router.post('/logout', userController.logoutUser);
router.put('/change-password', userController.changePassword);
router.put('/update-profile', userController.updateProfile);
router.put('/make-admin/:id', authorize('admin'), userController.makeAdmin);
router.put('/remove-admin/:id', authorize('admin'), userController.removeAdmin);
router.get('/search', userController.searchUsers);
router.get('/filter', userController.filterUsers);
router.patch('/block-user/:id', authorize('admin'), userController.blockUser);
router.patch('/unblock-user/:id', authorize('admin'), userController.unblockUser);
router.post('/upload-profile-picture', upload.single('profilePicture'), userController.uploadProfilePicture);
router.delete('/delete-account', userController.deleteAccount);

module.exports = router;