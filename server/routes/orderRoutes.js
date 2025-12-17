const express = require('express')
const router = express.Router()
const {
    addOrderItems,
    getMyOrders,
    getOrderById,
    getSellerStats,
    updateOrderStatus,
} = require('../controllers/orderController')
const { protect } = require('../middleware/authMiddleware')

router.route('/stats').get(protect, getSellerStats) // Add stats route BEFORE /:id to avoid conflict

router.route('/').post(protect, addOrderItems)
router.route('/myorders').get(protect, getMyOrders)
router.route('/:id/status').put(protect, updateOrderStatus) // Generic Status Update
router.route('/:id/deliver').put(protect, updateOrderStatus) // Backwards compatibility if needed, but redundant
router.route('/:id').get(protect, getOrderById)

module.exports = router
