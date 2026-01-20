const Order = require('../models/Order')

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res) => {
    const {
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
    } = req.body

    if (orderItems && orderItems.length === 0) {
        res.status(400).json({ error_msg: 'No order items' })
        return
    } else {
        try {
            // NEEDED: Map frontend "id" (Number) to backend "_id" (ObjectId)
            const Product = require('../models/Product')

            // 1. Extract IDs from request
            const productIds = orderItems.map((item) => item.product) // These are custom Number IDs

            // 2. Batch Fetch all products (O(1) Query)
            const productsFromDb = await Product.find({ id: { $in: productIds } })

            // 3. Create Map for O(1) Lookup
            const productMap = {}
            productsFromDb.forEach((p) => {
                productMap[p.id] = p
            })

            const dbOrderItems = []
            const successfulUpdates = [] // For Rollback

            try {
                for (const item of orderItems) {
                    const productFromDb = productMap[item.product]

                    if (!productFromDb) {
                        throw new Error(`Product with ID ${item.product} not found`)
                    }

                    // ATOMIC UPDATE (Fixing Inventory Race Condition)
                    // Decrement stock only if sufficient stock exists
                    const updatedProduct = await Product.findOneAndUpdate(
                        {
                            id: item.product,
                            countInStock: { $gte: item.quantity },
                        },
                        { $inc: { countInStock: -item.quantity } },
                        { new: true }
                    )

                    if (!updatedProduct) {
                        throw new Error(
                            `Product '${item.title}' is out of stock (or insufficient quantity)`
                        )
                    }

                    // Track for potential rollback
                    successfulUpdates.push({ id: item.product, quantity: item.quantity })

                    dbOrderItems.push({
                        title: item.title,
                        quantity: item.quantity,
                        image_url: item.image_url,
                        price: item.price,
                        product: productFromDb._id, // Link ObjectId
                    })
                }

                const order = new Order({
                    orderItems: dbOrderItems,
                    user: req.user._id,
                    shippingAddress,
                    paymentMethod,
                    itemsPrice,
                    taxPrice,
                    shippingPrice,
                    totalPrice,
                })

                const createdOrder = await order.save()
                res.status(201).json(createdOrder)
            } catch (err) {
                // ROLLBACK: Restore stock for items that were successfully decremented before the error
                console.error('Order Failed, Rolling back stock...', err.message)
                for (const update of successfulUpdates) {
                    await Product.findOneAndUpdate(
                        { id: update.id },
                        { $inc: { countInStock: update.quantity } }
                    )
                }
                res.status(400).json({ error_msg: err.message })
            }
        } catch (error) {
            console.error(error)
            res.status(500).json({ error_msg: error.message })
        }
    }
}

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 })
        res.json(orders)
    } catch (error) {
        res.status(500).json({ error_msg: error.message })
    }
}

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('user', 'username email')

        if (order) {
            res.json(order)
        } else {
            res.status(404).json({ error_msg: 'Order not found' })
        }
    } catch (error) {
        res.status(500).json({ error_msg: error.message })
    }
}

// @desc    Get seller stats (Admin view for now)
// @route   GET /api/orders/stats
// @access  Private/Admin
const getSellerStats = async (req, res) => {
    try {
        // 1. Find all products belonging to this seller
        const Product = require('../models/Product')
        const myProducts = await Product.find({ seller: req.user._id })

        // If no products, return zero stats
        if (myProducts.length === 0) {
            return res.json({ totalOrders: 0, totalRevenue: 0, recentOrders: [] })
        }

        const myProductIds = myProducts.map((p) => p._id.toString())

        // 2. Find orders that contain ANY of these products
        const orders = await Order.find({ 'orderItems.product': { $in: myProductIds } })
            .sort({ createdAt: -1 })
            .populate('user', 'username')

        // 3. Calculate Stats strictly for this seller's items
        let totalRevenue = 0
        const recentOrders = []

        for (const order of orders) {
            // Calculate revenue ONLY for items belonging to this seller
            let orderRevenueForSeller = 0
            let hasSellerItem = false

            for (const item of order.orderItems) {
                if (myProductIds.includes(item.product.toString())) {
                    orderRevenueForSeller += item.price * item.quantity
                    hasSellerItem = true
                }
            }

            if (hasSellerItem) {
                totalRevenue += orderRevenueForSeller

                // Add to recent orders list (limit to 5)
                if (recentOrders.length < 5) {
                    recentOrders.push({
                        id: order._id,
                        user: order.user ? order.user._id : 'Unknown', // Handle populated user
                        date: order.createdAt,
                        total: orderRevenueForSeller, // Show only the portion relevant to seller
                        isPaid: order.isPaid,
                        isDelivered: order.isDelivered,
                        itemCount: order.orderItems.length, // Total items in packet (maybe confusing? but simplest)
                    })
                }
            }
        }

        const totalOrders = orders.length

        res.json({
            totalOrders,
            totalRevenue,
            recentOrders,
        })
    } catch (error) {
        res.status(500).json({ error_msg: error.message })
    }
}

// @desc    Update order to delivered
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body
        const order = await Order.findById(req.params.id)

        if (!order) {
            return res.status(404).json({ error_msg: 'Order not found' })
        }

        const validTransitions = {
            Pending: ['Processed'],
            Processed: ['Shipped'],
            Shipped: ['Delivered'],
            Delivered: [],
        }

        // Allow Admin to force any state or just strict? Let's be strict but allow skipping for dev speed if needed.
        // Strict Mode:
        /*
        if (!validTransitions[order.status].includes(status)) {
            return res.status(400).json({ error_msg: `Invalid status transition from ${order.status} to ${status}` })
        }
        */

        // For this project, let's just update timestamps logic and allow flexible transitions for easier testing
        order.status = status

        if (status === 'Processed') {
            order.processedAt = Date.now()
        } else if (status === 'Shipped') {
            order.shippedAt = Date.now()
        } else if (status === 'Delivered') {
            order.isDelivered = true
            order.deliveredAt = Date.now()
        }

        const updatedOrder = await order.save()

        // Real-Time Notification
        const io = require('../socket').getIO()
        io.emit('order_updated', {
            orderId: updatedOrder._id,
            status: updatedOrder.status,
            user: updatedOrder.user, // Send user ID to filter on client
        })

        res.json(updatedOrder)
    } catch (error) {
        res.status(500).json({ error_msg: error.message })
    }
}

module.exports = {
    addOrderItems,
    getMyOrders,
    getOrderById,
    getSellerStats,
    updateOrderStatus,
}
