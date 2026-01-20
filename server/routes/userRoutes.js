const express = require('express')
const router = express.Router()
const {
    authUser,
    registerUser,
    googleLogin,
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    getUserProfile,
    updateUserProfile,
    syncCart,
} = require('../controllers/userController')
const { protect } = require('../middleware/authMiddleware')

const validate = require('../middleware/validationMiddleware')
const { registerSchema, loginSchema } = require('../validations/authValidation')

router.get('/me', protect, getUserProfile)
router.post('/mock-upgrade', protect, require('../controllers/userController').mockUpgrade)
router.put('/profile', protect, updateUserProfile)
router.post('/login', validate(loginSchema), authUser)
router.post('/register', validate(registerSchema), registerUser)
router.post('/google-login', googleLogin)
router.post('/cart', protect, syncCart)

router.get('/wishlist', protect, getWishlist)
router.post('/wishlist/:id', protect, addToWishlist)
router.delete('/wishlist/:id', protect, removeFromWishlist)

module.exports = router
