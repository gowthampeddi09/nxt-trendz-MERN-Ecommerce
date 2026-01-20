const express = require('express')
const router = express.Router()
const {
    getProducts,
    getProductById,
    deleteProduct,
    createProduct,
    createProductReview,
    getPrimeDeals,
    checkPurchasedStatus,
} = require('../controllers/productController')
const { protect, admin, prime } = require('../middleware/authMiddleware')

// Public routes
router.route('/').get(getProducts).post(protect, admin, createProduct) // Moved up to group common paths if needed, but keeping structure.
// Detailed Routes
router.get('/prime-deals', protect, prime, getPrimeDeals)
router.route('/:id/reviews').post(protect, createProductReview)
router.get('/:id/check-purchased', protect, checkPurchasedStatus)
router.route('/:id').get(getProductById).delete(protect, admin, deleteProduct)

module.exports = router
