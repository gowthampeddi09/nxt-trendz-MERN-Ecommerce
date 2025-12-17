const express = require('express')
const router = express.Router()
const { authUser, registerUser, googleLogin, getWishlist, addToWishlist, removeFromWishlist, getUserProfile, updateUserProfile } = require('../controllers/userController')
const { protect } = require('../middleware/authMiddleware')

const validate = require('../middleware/validationMiddleware')
const { registerSchema, loginSchema } = require('../validations/authValidation')

router.get('/me', protect, getUserProfile)
router.put('/profile', protect, updateUserProfile)
router.post('/login', validate(loginSchema), authUser)
router.post('/register', validate(registerSchema), registerUser)
router.post('/google-login', googleLogin)

router.get('/wishlist', protect, getWishlist)
router.post('/wishlist/:id', protect, addToWishlist)
router.delete('/wishlist/:id', protect, removeFromWishlist)

module.exports = router
