const express = require('express');
const router = express.Router();
const multer = require('multer');
const authMiddleware = require('../middleware/authMiddleware');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed.'), false);
    }
  }
});

const {
  signup,
  login,
  logout,
  verifyEmail,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  changePassword,
  updateProfile,
  requestEmailChange,
  verifyNewEmail,
  deleteAccount,
  uploadProfilePicture
} = require('../controllers/authController');

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);
router.get('/verify/:token', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/me', authMiddleware, getCurrentUser);

// Settings routes (Protected)
router.patch('/profile', authMiddleware, updateProfile);
router.post('/profile-picture', authMiddleware, upload.single('avatar'), uploadProfilePicture);
router.post('/change-password', authMiddleware, changePassword);
router.post('/request-email-change', authMiddleware, requestEmailChange);
router.get('/verify-new-email/:token', verifyNewEmail);
router.delete('/delete-account', authMiddleware, deleteAccount);

module.exports = router;
